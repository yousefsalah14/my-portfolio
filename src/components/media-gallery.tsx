"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { ActionIcon } from "@/components/action-icon";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/media-gallery.module.css";

export type GalleryImage = {
  path: string;
  caption: string;
  kind?: string;
};

export function MediaGallery({ images, label, locale, eager = false }: {
  images: readonly GalleryImage[];
  label: string;
  locale: Locale;
  eager?: boolean;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const multiple = images.length > 1;
  const copy = labels[locale].media;
  const direction = locale === "ar" ? -1 : 1;

  function goTo(index: number) {
    const list = track.current;
    if (list) list.scrollTo({ left: index * list.clientWidth * direction });
  }

  return (
    <div className={styles.gallery} role="group" aria-label={label}>
      <ul
        ref={track}
        className={styles.track}
        role="list"
        aria-label={copy.images}
        tabIndex={multiple ? 0 : undefined}
        onScroll={({ currentTarget }) => {
          if (currentTarget.clientWidth) {
            const index = Math.round(currentTarget.scrollLeft * direction / currentTarget.clientWidth);
            setCurrent(Math.max(0, Math.min(images.length - 1, index)));
          }
        }}
      >
        {images.map((image, index) => (
          <li className={styles.slide} key={image.path}>
            <figure>
              <div className={styles.media}>
                <Image
                  src={image.path}
                  alt={image.caption}
                  fill
                  unoptimized
                  loading={eager && index === 0 ? "eager" : "lazy"}
                />
              </div>
              <figcaption>{image.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {multiple && (
        <div className={styles.controls}>
          <span role="status">{copy.position(current + 1, images.length)}</span>
          <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0} aria-label={copy.previous}>
            <ActionIcon name="left" />
          </button>
          <button type="button" onClick={() => goTo(current + 1)} disabled={current === images.length - 1} aria-label={copy.next}>
            <ActionIcon name="right" />
          </button>
        </div>
      )}
    </div>
  );
}

export function GalleryDialog({ title, images, locale }: { title: string; images: readonly GalleryImage[]; locale: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogId = useId();
  const titleId = useId();
  const first = images[0];
  const copy = labels[locale].media;
  if (!first) return null;

  return (
    <>
      <a
        className={styles.galleryLink}
        href={first.path}
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={(event) => {
          event.preventDefault();
          dialog.current?.showModal();
        }}
      >
        <span className={styles.galleryIcon}><ActionIcon name="image" /></span>
        <span className={styles.galleryLabel}>
          {copy.viewGallery}
          <span className={styles.galleryCount}>{copy.count(images.length)}</span>
        </span>
        <ActionIcon name="right" />
      </a>
      <dialog
        ref={dialog}
        id={dialogId}
        aria-labelledby={titleId}
        className={styles.dialog}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.dialogBody}>
          <div className={styles.dialogHeader}>
            <h2 id={titleId}>{title}</h2>
            <button type="button" aria-label={copy.closeGallery} onClick={() => dialog.current?.close()} autoFocus>
              <ActionIcon name="close" />
            </button>
          </div>
          <MediaGallery locale={locale} images={images} label={title} />
        </div>
      </dialog>
    </>
  );
}
