"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ActionIcon } from "@/components/action-icon";
import styles from "@/styles/portfolio.module.css";

export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const themeColor = document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute("content", getComputedStyle(document.documentElement).backgroundColor);
  }, [resolvedTheme]);

  return (
    <button
      type="button"
      className={`${styles.headerControl} ${styles.themeToggle}`}
      aria-label={label}
      aria-pressed={mounted && resolvedTheme === "light"}
      title={label}
      onClick={() => setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light")}
    >
      <span className={styles.sun}><ActionIcon name="sun" /></span>
      <span className={styles.moon}><ActionIcon name="moon" /></span>
    </button>
  );
}
