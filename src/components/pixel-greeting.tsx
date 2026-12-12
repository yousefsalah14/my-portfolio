"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ActionIcon } from "@/components/action-icon";
import { pageOpeningFinished } from "@/lib/client-motion";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/portfolio.module.css";

const columns = 4;
const standing = 8;
const liftingHand = 9;
const handIn = 10;
const handOut = 11;

type Pose = readonly [time: number, frame: number, x: number];

const approach: readonly Pose[] = [
  [0, standing, 14], [65, 0, 13], [130, 1, 11], [195, 2, 9],
  [260, 3, 7], [325, 4, 5], [390, 5, 3], [455, 6, 2],
  [520, 7, 1], [585, standing, 0], [660, liftingHand, 0], [730, handIn, 0],
];

const raiseHand: readonly Pose[] = [[0, standing, 0], [75, liftingHand, 0], [155, handIn, 0]];
const wave: readonly Pose[] = [
  [0, handIn, 0], [110, handOut, 0], [225, handIn, 0], [340, handOut, 0], [470, handIn, 0],
];

type Greeting = {
  image: string;
  compactImage: string;
  message: string;
  spriteSheet: string;
  waveSheet: string;
  projectHref: string;
  cvHref: string;
  locale: Locale;
};

export function PixelGreeting({ image, compactImage, message, spriteSheet, waveSheet, projectHref, cvHref, locale }: Greeting) {
  const copy = labels[locale];
  const character = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const texture = useRef<HTMLSpanElement>(null);
  const [replays, setReplays] = useState(0);

  useEffect(() => {
    if (!character.current || !figure.current || !texture.current) return;
    const region = character.current;
    const sprite = figure.current;
    const atlas = texture.current;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canAnimate = typeof sprite.animate === "function" && typeof HTMLImageElement.prototype.decode === "function";
    // The last row alone contains every pose needed for the phone greeting.
    const compact = window.matchMedia("(width < 43rem)").matches;
    const sheetUrl = compact ? waveSheet : spriteSheet;
    const rows = compact ? 1 : 3;
    atlas.style.height = `${rows * 100}%`;
    let inView = !("IntersectionObserver" in window);
    let playing = false;
    let disposed = false;
    let animations: Animation[] = [];

    function prepareTexture() {
      const cached = atlas.firstElementChild as HTMLImageElement | null;
      if (cached?.getAttribute("src") === sheetUrl) return Promise.resolve(true);

      const sheet = new window.Image();
      sheet.alt = "";
      sheet.fetchPriority = "low";
      sheet.src = sheetUrl;
      return sheet.decode().then(() => {
        if (disposed || preference.matches) return false;
        // Reuse the decoded resource, including on replay and with caching disabled.
        atlas.replaceChildren(sheet);
        return true;
      }, () => false);
    }

    function clearMotion() {
      for (const animation of animations) animation.cancel();
      animations = [];
      delete region.dataset.animated;
    }

    function revealGreeting() {
      const bubble = region.querySelector("summary");
      if (!bubble || disposed || preference.matches || document.hidden || !inView || bubble.matches(":focus")) return;
      animations.push(bubble.animate(
        [{ opacity: .55, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }],
        { duration: 170, easing: "ease-out" },
      ));
    }

    function setPaused() {
      const hidden = !inView || document.hidden;
      for (const animation of animations) {
        if (hidden) animation.pause();
        else if (animation.playState === "paused") animation.play();
      }
    }

    async function playPoses(poses: readonly Pose[]) {
      for (const animation of animations) animation.cancel();

      const duration = poses[poses.length - 1][0];
      const options = { duration, fill: "both" } as const;
      const positions = poses.map(([time, , x]) => ({
        offset: time / duration,
        transform: `translateX(${x}%)`,
      }));
      const frames = poses.map(([time, frame]) => ({
        offset: time / duration,
        transform: `translate(${-(frame % columns) * 100 / columns}%, ${compact ? 0 : -Math.floor(frame / columns) * 100 / rows}%)`,
        easing: "steps(1, end)",
      }));

      animations = [sprite.animate(positions, options), atlas.animate(frames, options)];
      region.dataset.animated = "true";
      setPaused();
      await Promise.all(animations.map((animation) => animation.finished));
    }

    async function play() {
      if (!canAnimate || preference.matches) return;
      const ready = await prepareTexture();
      if (replays === 0) await pageOpeningFinished();
      if (disposed || preference.matches) return;
      if (!ready) return;

      try {
        await playPoses(compact ? raiseHand : approach);
        if (disposed || preference.matches) return;
        const waving = playPoses(wave);
        revealGreeting();
        await waving;
        if (!disposed) clearMotion();
      } catch {
        if (disposed || preference.matches) return;
        clearMotion();
      }
    }

    function update() {
      if (disposed) return;
      setPaused();
      if (!inView || document.hidden || playing) return;

      playing = true;
      void play();
    }

    function motionChanged() {
      if (!preference.matches) return;
      clearMotion();
      playing = true;
    }

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          inView = entry.intersectionRatio >= .3;
          update();
        }, { threshold: .3 })
      : undefined;

    observer?.observe(region);
    preference.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", update);
    update();

    return () => {
      disposed = true;
      clearMotion();
      observer?.disconnect();
      preference.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", update);
    };
  }, [replays, spriteSheet, waveSheet]);

  return (
    <div ref={character} className={styles.greeting} data-greeting data-greeted={replays > 0}>
      <details
        className={styles.greetingGuide}
        onKeyDown={(event) => {
          const guide = event.currentTarget;
          if (event.key !== "Escape" || !guide.open) return;
          guide.open = false;
          guide.querySelector("summary")?.focus();
        }}
      >
        <summary className={styles.bubble}>
          <span>{message}</span>
          <span className={styles.bubblePrompt}>{copy.home.explore} <ActionIcon name="chevron" size={16} /></span>
        </summary>
        <ul className={styles.guideChoices} aria-label={copy.home.shortcuts} role="list">
          <li><Link href={projectHref} prefetch={false}><ActionIcon name="right" /> {copy.home.showProject}</Link></li>
          <li><a href={cvHref} download><ActionIcon name="download" /> {copy.downloadCv}</a></li>
          <li>
            <a href="#contact" onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}>
              <ActionIcon name="email" /> {copy.home.getInTouch}
            </a>
          </li>
        </ul>
      </details>
      <button
        type="button"
        className={styles.characterButton}
        aria-label={copy.home.sayHelloLabel}
        onClick={() => setReplays((count) => count + 1)}
      >
        <span className={styles.sprite} aria-hidden="true">
          <picture>
            <source media="(width < 43rem)" srcSet={compactImage} />
            <Image
              className={styles.restSprite}
              src={image}
              alt=""
              width={768}
              height={1152}
              loading="eager"
              fetchPriority="high"
              unoptimized
            />
          </picture>
          <span ref={figure} className={styles.animatedSprite}>
            {/* The sheet is requested when the character enters the viewport. */}
            <span
              ref={texture}
              className={styles.spriteTexture}
              style={{ width: `${columns * 100}%` }}
            />
          </span>
        </span>
        <span className={styles.greetLabel}>{copy.home.sayHello} <ActionIcon name="replay" /></span>
      </button>
    </div>
  );
}
