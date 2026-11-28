"use client";

import type { MouseEvent, ReactNode } from "react";
import { ActionIcon } from "@/components/action-icon";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/skills.module.css";

export function SkillsDisclosure({ children, locale }: { children: ReactNode; locale: Locale }) {
  const copy = labels[locale].skills;

  function collapseInPlace(event: MouseEvent<HTMLElement>) {
    const summary = event.currentTarget;
    const details = summary.closest("details");
    if (!details?.open) return;

    event.preventDefault();
    // The summary moves from the bottom of the expanded list to its top.
    const previousTop = summary.getBoundingClientRect().top;
    details.open = false;
    window.scrollBy({ top: summary.getBoundingClientRect().top - previousTop, behavior: "instant" });
  }

  return (
    <details className={styles.more}>
      <summary onClick={collapseInPlace}>
        <span className={styles.moreLabel}>{copy.showMore}</span>
        <span className={styles.lessLabel}>{copy.showLess}</span>
        <ActionIcon name="chevron" />
      </summary>
      {children}
    </details>
  );
}
