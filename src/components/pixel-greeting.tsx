"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { ActionIcon } from "@/components/action-icon";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/portfolio.module.css";

const wordDelayMs = 145;
const greetingDurationMs = 5000;
const columns = 4;
const rows = 3;
const standing = 8;
const liftingHand = 9;
const handIn = 10;
const handOut = 11;

type Pose = readonly [time: number, frame: number, x: number];

const approach: readonly Pose[] = [
  [0, standing, 27],
  [105, 0, 24],
  [210, 1, 18],
  [325, 2, 16],
  [430, 3, 13],
  [520, 4, 11],
  [635, 5, 6],
  [750, 6, 3],
  [840, 7, 1],
  [950, standing, 0],
  [1100, liftingHand, 0],
  [1200, handIn, 0],
];

const wave: readonly Pose[] = [
  [0, handIn, 0],
  [110, handOut, 0],
  [225, handIn, 0],
  [340, handOut, 0],
  [480, handIn, 0],
  [610, handOut, 0],
  [760, handIn, 0],
];

function framePosition(frame: number) {
  return `translate(${-(frame % columns) * 100 / columns}%, ${-Math.floor(frame / columns) * 100 / rows}%)`;
}

type Greeting = {
  image: string;
  message: string;
  spriteSheet: string;
  projectHref: string;
  cvHref: string;
  locale: Locale;
};

export function PixelGreeting({ image, message, spriteSheet, projectHref, cvHref, locale }: Greeting) {
  const copy = labels[locale];
  const character = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const texture = useRef<HTMLSpanElement>(null);
  const [replays, setReplays] = useState(0);
  const [greetingVisible, setGreetingVisible] = useState(false);
  const words = locale === "ar"
    ? message.match(/[A-Za-z]+(?: +[A-Za-z]+)*[.!?]?|\S+/g) ?? []
    : message.trim().split(/\s+/);

  useEffect(() => {
    if (!character.current || !figure.current || !texture.current) return;
    const region = character.current;
    const sprite = figure.current;
    const atlas = texture.current;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canAnimate = typeof sprite.animate === "function" && typeof HTMLImageElement.prototype.decode === "function";
    const opening = replays === 0 && !preference.matches
      ? document.querySelector("[data-page-opening]")?.getAnimations?.()[0]
      : undefined;
    let openingDone = !opening;
    let inView = !("IntersectionObserver" in window);
    let playing = false;
    let disposed = false;
    let dismissTimer = 0;
    let animations: Animation[] = [];
    let textureReady: Promise<boolean> | undefined;

    function prepareTexture() {
      if (textureReady) return textureReady;

      const backgroundImage = `url("${spriteSheet}")`;
      if (atlas.style.backgroundImage === backgroundImage) return Promise.resolve(true);

      const sheet = new window.Image();
      sheet.fetchPriority = "low";
      sheet.src = spriteSheet;
      textureReady = sheet.decode().then(() => {
        if (disposed) return false;
        atlas.style.backgroundImage = backgroundImage;
        return true;
      }, () => false);
      return textureReady;
    }

    function clearMotion() {
      for (const animation of animations) animation.cancel();
      animations = [];
      delete region.dataset.animated;
      delete region.dataset.entering;
    }

    function revealGreeting() {
      if (disposed) return;
      window.clearTimeout(dismissTimer);
      setGreetingVisible(true);
      dismissTimer = window.setTimeout(() => setGreetingVisible(false), greetingDurationMs);
    }

    function setPaused() {
      const hidden = !inView || document.hidden;
      region.dataset.paused = String(hidden);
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
        transform: framePosition(frame),
        easing: "steps(1, end)",
      }));

      animations = [sprite.animate(positions, options), atlas.animate(frames, options)];
      region.dataset.animated = "true";
      delete region.dataset.entering;
      setPaused();
      await Promise.all(animations.map((animation) => animation.finished));
    }

    async function play() {
      if (!canAnimate || preference.matches) return revealGreeting();
      const ready = await prepareTexture();
      if (disposed || preference.matches) return;
      if (!ready) return revealGreeting();

      try {
        await playPoses(approach);
        if (disposed || preference.matches) return;
        revealGreeting();
        await playPoses(wave);
        if (!disposed) clearMotion();
      } catch {
        if (disposed || preference.matches) return;
        clearMotion();
        revealGreeting();
      }
    }

    function update() {
      if (disposed) return;
      setPaused();
      if (!inView || document.hidden || playing) return;

      if (!openingDone) {
        if (canAnimate && !preference.matches) {
          void prepareTexture().then((ready) => {
            if (ready && !disposed && !openingDone && !preference.matches) {
              region.dataset.entering = "true";
            }
          });
        }
        return;
      }

      playing = true;
      void play();
    }

    function motionChanged() {
      if (!preference.matches) return;
      clearMotion();
      if (playing) revealGreeting();
      else update();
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

    if (opening) {
      const finishOpening = () => {
        openingDone = true;
        update();
      };
      void opening.finished.then(finishOpening, finishOpening);
    }

    return () => {
      disposed = true;
      clearMotion();
      observer?.disconnect();
      preference.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", update);
      window.clearTimeout(dismissTimer);
    };
  }, [replays, spriteSheet]);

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
          <span key={replays} className={styles.bubbleMessage} data-visible={greetingVisible} aria-hidden="true">
            {greetingVisible ? words.map((word, index) => (
              <Fragment key={index}>
                <bdi className={styles.greetingWord} style={{ animationDelay: `${index * wordDelayMs}ms` }}>
                  {word}
                </bdi>{" "}
              </Fragment>
            )) : copy.home.hello}
          </span>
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
        onClick={() => {
          setGreetingVisible(false);
          setReplays((count) => count + 1);
        }}
      >
        <span className={styles.sprite} aria-hidden="true">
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
          <span ref={figure} className={styles.animatedSprite}>
            {/* The sheet is requested when the character enters the viewport. */}
            <span
              ref={texture}
              className={styles.spriteTexture}
              style={{ width: `${columns * 100}%`, height: `${rows * 100}%`, transform: framePosition(standing) }}
            />
          </span>
        </span>
        <span className={styles.greetLabel}>{copy.home.sayHello} <ActionIcon name="replay" /></span>
      </button>
      <span className="sr-only" role="status">
        {greetingVisible && message}
      </span>
    </div>
  );
}
