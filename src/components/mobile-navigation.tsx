"use client";

import { useRef } from "react";
import { ActionIcon } from "@/components/action-icon";
import styles from "@/styles/portfolio.module.css";

type NavigationLink = { id: string; label: string };

export function MobileNavigation({ links }: { links: NavigationLink[] }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);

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
      <summary ref={toggle} className={styles.menuToggle}>
        Menu <ActionIcon name="chevron" />
      </summary>
      <nav className={styles.mobileNavigation} aria-label="Main navigation">
        {links.map(({ id, label }) => (
          <a
            className={styles.navLink}
            key={id}
            href={`/#${id}`}
            onClick={() => {
              if (menu.current) menu.current.open = false;
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </details>
  );
}
