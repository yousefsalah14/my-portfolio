"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ActionIcon } from "@/components/action-icon";
import { usePanelEntrance } from "@/components/use-panel-entrance";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import type { Testimonial, TestimonialVideo } from "@/lib/portfolio-testimonials";
import styles from "@/styles/testimonials.module.css";

function initials(name: string) {
  const parts = name.replace(/^Dr\.?\s+/i, "").split(/\s+/);
  return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ""}`;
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
      <Image className={styles.videoBackdrop} src={video.poster} alt="" fill sizes="(min-width: 56rem) 50vw, 90vw" unoptimized />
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
  usePanelEntrance(preview, active.id);

  function selectTestimonial(next: number) {
    setIndex(next);
    const list = rail.current;
    const item = list?.children[next];
    if (!list || !item) return;

    const bounds = list.getBoundingClientRect();
    const target = item.getBoundingClientRect();
    if (target.left < bounds.left) list.scrollBy({ left: target.left - bounds.left });
    else if (target.right > bounds.right) list.scrollBy({ left: target.right - bounds.right });
  }

  return (
    <div className={styles.gallery} data-reveal="copy">
      {items.length > 1 && (
        <div className={styles.picker}>
          <div className={styles.toolbar}>
            <p className={styles.position} role="status">
              {copy.position(index + 1, items.length)}<span className="sr-only">, {active.name}</span>
            </p>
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
                  <span className={styles.thumbnail} data-video={Boolean(video)} aria-hidden="true">
                    {video ? (
                      <>
                        <Image src={video.poster} alt="" fill sizes="14rem" unoptimized />
                        <span className={styles.thumbnailPlay}><ActionIcon name="play" /></span>
                      </>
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

      <article ref={preview} className={styles.spotlight} id={previewId} aria-labelledby={titleId} data-kind={active.video ? "video" : "quote"}>
        {active.video ? (
          <VideoPreview key={active.id} locale={locale} video={active.video} name={active.name} />
        ) : (
          <div className={styles.quoteCover} aria-hidden="true" data-panel-piece="media">
            <span>“</span>
          </div>
        )}
        <div className={styles.spotlightBody}>
          {active.company && <p className={styles.company} data-panel-piece><bdi>{active.company}</bdi></p>}
          <h3 id={titleId} data-panel-piece><bdi>{active.name}</bdi></h3>
          {active.role && <p className={styles.role} data-panel-piece><bdi>{active.role}</bdi></p>}
          {active.quote && (
            <>
              <blockquote className={styles.quote} data-panel-piece>
                {active.quote.split("\n\n").map((paragraph, position) => <p key={`${active.id}-${position}`}>{paragraph}</p>)}
              </blockquote>
              {active.originalLanguage !== locale && <p className={styles.translation} data-panel-piece>{copy.translated}</p>}
            </>
          )}
        </div>
      </article>
    </div>
  );
}
