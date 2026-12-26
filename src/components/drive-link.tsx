"use client";

import { useRef, type MouseEvent } from "react";
import { motionPreference } from "@/lib/client-motion";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import styles from "@/styles/portfolio.module.css";

export function DriveLink({ locale, variant }: { locale: Locale; variant: "hero" | "shortcut" }) {
  const copy = labels[locale].home;
  const hero = variant === "hero";
  const label = useRef<HTMLSpanElement>(null);
  const car = useRef<HTMLSpanElement>(null);
  const navigating = useRef(false);

  function drive(link: HTMLAnchorElement, duration = 740) {
    const icon = car.current;
    if (!icon?.animate || !matchMedia(motionPreference).matches || navigating.current) return;

    // Use physical edges so the car drives left to right in both languages.
    const start = -icon.offsetLeft - icon.offsetWidth;
    const finish = link.clientWidth - icon.offsetLeft;
    const lane = hero ? ".8rem" : "0px";
    const text = label.current;
    if (text) {
      const center = (link.clientWidth - text.offsetWidth) / 2 - text.offsetLeft;
      const raised = `translate(${center}px, -.5rem)`;
      text.getAnimations().forEach((animation) => animation.cancel());
      text.animate([
        { transform: "none" },
        { transform: raised, offset: .15 },
        { transform: raised, offset: .8 },
        { transform: "none" },
      ], duration);
    }

    icon.getAnimations().forEach((animation) => animation.cancel());
    return icon.animate([
      { transform: `translate(${start}px, ${lane})` },
      { transform: `translate(${finish}px, ${lane})`, opacity: 1, offset: .85 },
      { transform: "none", opacity: 0, offset: .85 },
      { transform: "none", opacity: 1 },
    ], duration);
  }

  function openDrive(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (navigating.current) {
      event.preventDefault();
      return;
    }
    const link = event.currentTarget;
    const animation = drive(link, 300);
    if (!animation) return;
    event.preventDefault();
    navigating.current = true;
    const navigate = () => {
      navigating.current = false;
      window.location.assign(link.href);
    };
    animation.onfinish = animation.oncancel = navigate;
  }

  return (
    <a
      className={hero ? styles.driveAction : styles.driveLink}
      href={`${portfolioPath(locale)}drive/`}
      aria-label={hero ? copy.drive : `${copy.drive} · ${copy.interactive}`}
      title={hero ? undefined : copy.drive}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") drive(event.currentTarget);
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) drive(event.currentTarget);
      }}
      onClick={openDrive}
    >
      {hero && (
        <span ref={label}>
          <span className={styles.fullDrive}>{copy.drive}</span>
          <span className={styles.shortDrive}>{copy.shortDrive}</span>
        </span>
      )}
      <span className={styles.driveCar} ref={car} aria-hidden="true">
        <svg viewBox="0 0 42 22" width="42" height="22" shapeRendering="crispEdges">
          <path fill="currentColor" d="M0 2h10v5H7v3h5V5h5v2h3v3h8v2h7v2h6v4H4V6H0z" />
          <path fill="#ffc173" d="M21 5h2V3h4v2h2v4h-8z" />
          <path fill="#101b25" d="M25 5h5v2h-5zM15 14h12v2H15z" />
          <path fill="#101b25" stroke="currentColor" d="M3 12h2v-2h7v2h2v7h-2v2H5v-2H3zm25 1h2v-2h6v2h2v6h-2v2h-6v-2h-2z" />
          <path fill="#f5f5f2" d="M6 13h5v5H6zm25 1h4v4h-4zM1 2h8v1H1z" />
        </svg>
      </span>
    </a>
  );
}
