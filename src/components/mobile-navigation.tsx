"use client";

import { useEffect, useRef } from "react";
import { ActionIcon } from "@/components/action-icon";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import styles from "@/styles/portfolio.module.css";

type NavigationLink = { id: string; label: string; href: string };

export function MobileNavigation({ locale, links, cvHref }: { locale: Locale; links: NavigationLink[]; cvHref: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);
  const copy = labels[locale];

  useEffect(() => {
    function dismiss(event: Event) {
      if (menu.current?.open && event.target instanceof Node && !menu.current.contains(event.target)) {
        menu.current.open = false;
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);

  return (
    <details
      ref={menu}
      className={styles.mobileMenu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          menu.current.open = false;
          toggle.current?.focus();
        }
      }}
    >
      <summary ref={toggle} className={`${styles.headerControl} ${styles.menuToggle}`} aria-label={copy.chrome.menu}>
        <ActionIcon name="menu" />
      </summary>
      <nav className={styles.mobileNavigation} aria-label={copy.chrome.mainNav}>
        {links.map(({ id, label, href }) => (
          <a
            className={styles.navLink}
            key={id}
            href={href}
            onClick={() => {
              if (menu.current) menu.current.open = false;
            }}
          >
            {label}
          </a>
        ))}
        <a className={styles.navLink} href={`${portfolioPath(locale)}drive/`}>{copy.home.interactive} <ActionIcon name="right" /></a>
        <a className={styles.navLink} href={cvHref} download>{copy.downloadCv} <ActionIcon name="download" /></a>
      </nav>
    </details>
  );
}
