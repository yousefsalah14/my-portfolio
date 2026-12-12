"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { usePanelEntrance } from "@/components/use-panel-entrance";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/about-work.module.css";

type Tab = { id: string; label: string; shortLabel?: string; content: ReactNode };

export function AboutTabs({ tabs, locale }: { tabs: Tab[]; locale: Locale }) {
  const defaultTab = tabs[0].id;
  const [activeTab, setActiveTab] = useState(defaultTab);
  const activePanel = useRef<HTMLDivElement>(null);
  const underline = useRef<HTMLSpanElement>(null);
  usePanelEntrance(activePanel, activeTab, .22, underline);

  useEffect(() => {
    function openExperience() {
      if (["#work", "#experience"].includes(window.location.hash)) {
        setActiveTab(defaultTab);
      }
    }

    window.addEventListener("hashchange", openExperience);
    return () => window.removeEventListener("hashchange", openExperience);
  }, [defaultTab]);

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    const step = locale === "ar" ? -1 : 1;

    switch (event.key) {
      case "ArrowLeft": next = (index - step + tabs.length) % tabs.length; break;
      case "ArrowRight": next = (index + step + tabs.length) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }

    event.preventDefault();
    setActiveTab(tabs[next].id);
    document.getElementById(`about-tab-${tabs[next].id}`)?.focus();
  }

  return (
    <>
      <div className={styles.tabList} role="tablist" aria-label={labels[locale].about.tabList} data-reveal="copy" data-motion-controls>
        {tabs.map(({ id, label, shortLabel }, index) => (
          <button
            key={id}
            id={`about-tab-${id}`}
            type="button"
            className={styles.tab}
            role="tab"
            aria-label={label}
            aria-selected={id === activeTab}
            aria-controls={`about-panel-${id}`}
            tabIndex={id === activeTab ? 0 : -1}
            onClick={() => setActiveTab(id)}
            onKeyDown={(event) => moveFocus(event, index)}
          >
            {shortLabel ? (
              <>
                <span className={styles.fullLabel}>{label}</span>
                <span className={styles.shortLabel} aria-hidden="true">{shortLabel}</span>
              </>
            ) : label}
            <span className={styles.tabMarker} ref={id === activeTab ? underline : undefined} aria-hidden="true" />
          </button>
        ))}
      </div>
      {tabs.map(({ id, content }) => (
        <div
          key={id}
          ref={id === activeTab ? activePanel : undefined}
          id={`about-panel-${id}`}
          className={styles.panel}
          role="tabpanel"
          aria-labelledby={`about-tab-${id}`}
          tabIndex={0}
          hidden={id !== activeTab}
        >
          {content}
        </div>
      ))}
    </>
  );
}
