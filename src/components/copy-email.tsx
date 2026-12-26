"use client";

import { useEffect, useState } from "react";
import { ActionIcon } from "@/components/action-icon";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/contact.module.css";

export function CopyEmail({ email, locale }: { email: string; locale: Locale }) {
  const copy = labels[locale].contact;
  const [result, setResult] = useState<"copied" | "manual" | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(null), result === "manual" ? 8000 : 2600);
    return () => window.clearTimeout(timer);
  }, [result]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(email);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }

  return (
    <>
      <button type="button" className={`${styles.moreLink} ${styles.copy}`} data-copied={result === "copied"}
        onClick={copyAddress}>
        <ActionIcon name={result === "copied" ? "validate" : "copy"} />
        <span role="status">{result === "copied" ? copy.copied : copy.copy}</span>
      </button>
      {result === "manual" && (
        <div className={styles.manual} role="status">
          {copy.manual}
          <bdi dir="ltr">{email}</bdi>
        </div>
      )}
    </>
  );
}
