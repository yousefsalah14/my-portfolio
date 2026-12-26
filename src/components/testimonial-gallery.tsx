"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ActionIcon } from "@/components/action-icon";
import { useHorizontalSwipe } from "@/components/use-horizontal-swipe";
import { usePanelEntrance } from "@/components/use-panel-entrance";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import type { Testimonial, TestimonialVideo } from "@/lib/portfolio-testimonials";
import styles from "@/styles/testimonials.module.css";

function initials(name: string) {
  const parts = name.replace(/^Dr\.?\s+/i, "").split(/\s+/);
  return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ""}`;
}

function SoundWave() {
  return (
    <svg aria-hidden="true" className={styles.wave} viewBox="0 0 400 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(400) scale(-1 1)" : undefined}>
          {[2, 4, 2, 8, 16, 5, 12, 26, 14, 8, 18, 35, 24, 6, 15, 10, 14, 23, 13, 32, 45, 16, 26, 8, 12, 19, 27, 6, 12, 24, 19, 32, 15, 12].map((height, i) => (
            <path key={i} d={`M${i * 6} ${50 - height}v${height * 2}`} />
          ))}
        </g>
      ))}
    </svg>
  );
}

function VideoPreview({ video, name, locale }: { video: TestimonialVideo; name: string; locale: Locale }) {
  const [hasStarted, setHasStarted] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  const duration = `${Math.floor(video.duration_seconds / 60)}:${String(video.duration_seconds % 60).padStart(2, "0")}`;
  const copy = labels[locale].testimonials;

  function playVideo() {
    flushSync(() => setHasStarted(true));
    player.current?.focus({ preventScroll: true });
    void player.current?.play().catch(() => {
      // Leave the native play control available if the browser declines playback.
    });
  }

  return (
    <div className={styles.videoStage} data-panel-piece="media">
      <SoundWave />
      <div className={styles.videoFrame} style={{ aspectRatio: `${video.width} / ${video.height}` }}>
        {hasStarted ? (
          <video
            ref={player}
            className={styles.player}
            aria-label={copy.videoLabel(name)}
            src={video.path}
            poster={video.poster}
            width={video.width}
            height={video.height}
            controls
            playsInline
            preload="none"
            tabIndex={0}
          >
            {video.captions && (
              <track
                kind="captions"
                src={video.captions.path}
                srcLang={video.captions.language}
                label={locale === "ar" && video.captions.language === "ar" ? "العربية" : video.captions.label}
              />
            )}
            <a href={video.path}>{copy.openVideo}</a>
          </video>
        ) : (
          <button className={styles.videoTrigger} type="button" aria-label={copy.playLabel(name)} onClick={playVideo}>
            <Image src={video.poster} alt="" fill sizes="14rem" unoptimized />
            <span className={styles.play}><ActionIcon name="play" /> {copy.playVideo}</span>
            <span className={styles.duration} dir="ltr">{duration}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function TestimonialGallery({ items, locale }: { items: readonly Testimonial[]; locale: Locale }) {
  const [index, setIndex] = useState(0);
  const rail = useRef<HTMLUListElement>(null);
  const preview = useRef<HTMLElement>(null);
  const previewId = useId();
  const titleId = useId();
  const active = items[index];
  const copy = labels[locale].testimonials;
  usePanelEntrance(preview, active.id, .24);
  const swipe = useHorizontalSwipe(locale, (step) => selectTestimonial(index + step));

  function selectTestimonial(next: number) {
    if (!items[next]) return;
    setIndex(next);
    const list = rail.current;
    const item = list?.children[next];
    if (!list || !item) return;

    const bounds = list.getBoundingClientRect();
    const target = item.getBoundingClientRect();
    list.scrollBy({ left: target.left - bounds.left + (target.width - bounds.width) / 2 });
  }

  return (
    <div className={styles.gallery} data-reveal="copy">
      {items.length > 1 && (
        <div className={styles.picker} data-motion-controls>
          <div className={styles.toolbar}>
            <p className={styles.position} role="status">
              {copy.position(index + 1, items.length)}<span className="sr-only">, {active.name}</span>
            </p>
            <span className={styles.progress} aria-hidden="true">
              <span style={{ transform: `scaleX(${(index + 1) / items.length})` }} />
            </span>
            <div className={styles.arrows}>
              <button type="button" aria-label={copy.previous} aria-controls={previewId} disabled={index === 0} onClick={() => selectTestimonial(index - 1)}>
                <ActionIcon name="left" />
              </button>
              <button type="button" aria-label={copy.next} aria-controls={previewId} disabled={index === items.length - 1} onClick={() => selectTestimonial(index + 1)}>
                <ActionIcon name="right" />
              </button>
            </div>
          </div>
          <ul className={styles.rail} ref={rail} aria-label={copy.authors} role="list">
            {items.map(({ id, name, video }, position) => (
              <li key={id}>
                <button
                  type="button"
                  className={styles.choice}
                  aria-pressed={position === index}
                  aria-controls={previewId}
                  onClick={() => selectTestimonial(position)}
                >
                  <span className={styles.thumbnail} aria-hidden="true">
                    {video ? (
                      <Image src={video.poster} alt="" fill sizes="3rem" unoptimized />
                    ) : initials(name)}
                  </span>
                  <span className={styles.choiceName}>
                    <bdi>{name}</bdi>{video && <span className="sr-only">, {copy.video}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <article {...swipe} ref={preview} className={styles.spotlight} id={previewId} aria-labelledby={titleId} data-kind={active.video ? "video" : "quote"}>
        {active.video ? (
          <VideoPreview key={active.id} locale={locale} video={active.video} name={active.name} />
        ) : (
          <div className={styles.quoteCover} aria-hidden="true" data-panel-piece="media">
            <svg viewBox="0 0 86 58" fill="currentColor" shapeRendering="crispEdges">
              <path id="quote-mark" d="M0 20h5v-8h7V6h9V1h15v10h-9v4h-6v6h-4v6h16v4h4v22h-4v4H4v-4H0z" />
              <use href="#quote-mark" x="48" />
            </svg>
          </div>
        )}
        <div className={styles.spotlightBody} data-panel-piece>
          {active.company && <p className={styles.company}><bdi>{active.company}</bdi></p>}
          <h3 id={titleId}><bdi>{active.name}</bdi></h3>
          {active.role && <p className={styles.role}><bdi>{active.role}</bdi></p>}
          {active.quote && (
            <>
              <blockquote className={styles.quote}>
                {active.quote.split("\n\n").map((paragraph, position) => <p key={`${active.id}-${position}`}>{paragraph}</p>)}
              </blockquote>
              {active.originalLanguage !== locale && <p className={styles.translation}>{copy.translated}</p>}
            </>
          )}
        </div>
      </article>
    </div>
  );
}
