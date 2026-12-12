#!/usr/bin/python3
"""Publish a static export through the portfolio deployment account on the VPS."""

import fcntl
import os
from pathlib import Path
import re
import signal
import sys
import tarfile
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen
from xml.etree import ElementTree

RELEASES = Path("/opt/yousefsalah-portfolio/releases")
CURRENT = RELEASES / "current"
ORIGIN = "https://yousefsalah.com"
HEALTH_FILES = {
    "/": "index.html",
    "/ar/": "ar/index.html",
    "/robots.txt": "robots.txt",
    "/sitemap.xml": "sitemap.xml",
}


def extract_file(member, destination):
    if not (member.isfile() or member.isdir()):
        raise tarfile.FilterError("The export must contain only directories and regular files")
    return tarfile.data_filter(member, destination)


def upload_expired(signum, frame):
    print("Archive upload timed out", file=sys.stderr)
    sys.exit(os.EX_TEMPFAIL)


def receive_export(stage):
    print("Receiving portfolio archive", flush=True)
    signal.signal(signal.SIGALRM, upload_expired)
    signal.alarm(45)
    try:
        with tarfile.open(fileobj=sys.stdin.buffer, mode="r|gz") as archive:
            archive.extractall(stage, filter=extract_file)
    finally:
        signal.alarm(0)


def validate_export(release):
    for page in ("index.html", "ar/index.html"):
        if b'<meta name="robots" content="index, follow"' not in (release / page).read_bytes():
            raise ValueError(f"Indexing is disabled in {page}")

    if f"Sitemap: {ORIGIN}/sitemap.xml" not in (release / "robots.txt").read_text():
        raise ValueError("robots.txt does not advertise the production sitemap")

    sitemap = ElementTree.parse(release / "sitemap.xml")
    locations = {entry.text for entry in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    if not {f"{ORIGIN}/", f"{ORIGIN}/ar/"} <= locations:
        raise ValueError("The sitemap is missing an English or Arabic homepage")


def select_release(target, work_dir):
    link = work_dir / "current"
    link.symlink_to(target)
    link.replace(CURRENT)


def verify_live(release):
    for route, file in HEALTH_FILES.items():
        url = ORIGIN + route
        request = Request(url, headers={"Cache-Control": "no-cache"})
        with urlopen(request, timeout=10) as response:
            robots = ", ".join(response.headers.get_all("X-Robots-Tag", [])).lower()
            expected = (release / file).read_bytes()
            if response.status != 200 or response.geturl() != url or "noindex" in robots:
                raise RuntimeError(f"Invalid live response for {route}")
            if response.read(len(expected) + 1) != expected:
                raise RuntimeError(f"Live content differs from the release at {route}")


def activate_release(commit, work_dir, stage):
    release = RELEASES / commit
    with (RELEASES / ".publish.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("Another release holds the publish lock", file=sys.stderr)
            sys.exit(os.EX_TEMPFAIL)

        previous = CURRENT.readlink()
        if release.is_symlink():
            raise ValueError("Release path must be a directory")
        if release.exists():
            validate_export(release)
        else:
            stage.rename(release)

        select_release(commit, work_dir)
        try:
            verify_live(release)
        except Exception:
            select_release(previous, work_dir)
            raise


def publish(commit):
    os.umask(0o022)
    # Each upload has its own directory. A stalled client must never block other uploads.
    with TemporaryDirectory(prefix=".upload-", dir=RELEASES) as temp:
        work_dir = Path(temp)
        stage = work_dir / "site"
        stage.mkdir(mode=0o755)
        receive_export(stage)
        validate_export(stage)
        print("Archive validated. Activating release.", flush=True)
        activate_release(commit, work_dir, stage)

    print(f"Published and verified {commit} at {ORIGIN}")


if __name__ == "__main__":
    match = re.fullmatch(r"publish ([0-9a-f]{40})", os.environ.get("SSH_ORIGINAL_COMMAND", ""))
    if match is None:
        sys.exit("Expected a publish command with a full Git commit SHA")
    publish(match.group(1))
