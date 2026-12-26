"use client";

import { useRef, type TouchEvent } from "react";
import type { Locale } from "@/lib/locale";

// Only deliberate horizontal gestures turn a page. Leave vertical scroll and zoom to the browser.
export function useHorizontalSwipe(locale: Locale, move: (step: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart({ touches, target }: TouchEvent) {
      const player = target instanceof Element && target.closest("video");
      start.current = !player && touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd({ touches, changedTouches }: TouchEvent) {
      const origin = start.current;
      start.current = null;
      if (!origin || touches.length) return;
      const { clientX, clientY } = changedTouches[0];
      const dx = origin.x - clientX;
      if (Math.abs(dx) > Math.max(48, Math.abs(origin.y - clientY) * 1.5)) {
        move((locale === "ar" ? -1 : 1) * Math.sign(dx));
      }
    },
  };
}
