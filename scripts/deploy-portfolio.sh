#!/usr/bin/env bash
# Run on the Ubuntu Actions runner after the production export has passed its checks.
set -euo pipefail
umask 077
deploy_dir=$(mktemp -d "${RUNNER_TEMP:?}/portfolio-deploy.XXXXXX")
trap 'rm -rf "$deploy_dir"' EXIT
printf '%s\n' "${PORTFOLIO_DEPLOY_KEY:?}" > "$deploy_dir/key"
unset PORTFOLIO_DEPLOY_KEY
archive="$deploy_dir/site.tar.gz"
tar -czf "$archive" -C out .
echo "Packaged $GITHUB_SHA ($(wc -c < "$archive") bytes)."

# On slow uploads, distinguish packets lost in transit from a publisher that
# stopped reading. Log only counters for this VPS, never SSH debug output.
host=187.124.32.6
report_slow_upload() {
  sleep 15
  if command -v ss >/dev/null; then
    ss -tin dst "$host:22" | grep -oE '(bytes_sent|bytes_acked|bytes_retrans|bytes_received):[0-9]+' |
      xargs -r echo 'SSH transfer after 15s:'
  fi
}

# ConnectTimeout covers the handshake only. Bound the entire upload and remote
# verification, retrying transport failures but never a rejected release.
for attempt in 1 2 3; do
  echo "Attempt $attempt of 3: checking the tip of main."
  latest_commit=$(timeout 20s git ls-remote --exit-code origin refs/heads/main | cut -f 1)
  if [[ "$latest_commit" != "$GITHUB_SHA" ]]; then
    echo "A newer commit is on main. Skipping this release."
    exit 0
  fi

  echo "Connecting to the portfolio publisher."
  report_slow_upload &
  reporter=$!
  status=0
  dd if="$archive" bs=128K status=progress | timeout --kill-after=5s 100s \
    ssh -T -i "$deploy_dir/key" -o IdentitiesOnly=yes -o BatchMode=yes \
      -o StrictHostKeyChecking=yes -o UserKnownHostsFile=.github/portfolio-vps-known-hosts \
      -o ConnectTimeout=15 -o ServerAliveInterval=10 -o ServerAliveCountMax=3 \
      -o IPQoS=none -o PermitLocalCommand=yes -o 'LocalCommand=echo SSH connected. Uploading release.' \
      "portfolio-deploy@$host" "publish $GITHUB_SHA" || status=$?
  kill "$reporter" 2>/dev/null || true

  case "$status" in
    0) exit 0 ;;
    75) echo "::warning::The publisher reported a temporary failure." ;;
    124|137) echo "::warning::Upload or remote verification exceeded 100 seconds." ;;
    255) echo "::warning::The SSH connection failed." ;;
    *) echo "::error::Publisher exited with status $status."; exit "$status" ;;
  esac
  if [[ "$attempt" == 3 ]]; then
    echo "::error::Could not publish $GITHUB_SHA after three attempts."
    exit "$status"
  fi
  sleep $((attempt * 5))
done
