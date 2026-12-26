"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { motion } from "@/config/motion";
import { loadFramerMotion, motionPreference } from "@/lib/client-motion";

type ElementRef = RefObject<HTMLElement | null>;

// Measure both markers in the current layout, including after a resize or a change in reading direction.
function moveMarker(origin: HTMLElement, destination: HTMLElement) {
  const from = origin.getBoundingClientRect();
  const to = destination.getBoundingClientRect();
  if (!from.width || !to.width) return;

  const dx = from.left - to.left + (from.width - to.width) / 2;
  const dy = from.top - to.top;
  const vertical = Math.abs(dy) > Math.abs(dx);
  // A long diagonal jump between wrapped rows would cross unrelated labels.
  const animation = destination.animate(Math.abs(dy) > 8 && Math.abs(dx) > 8 ? [
    { opacity: .25, transform: "scale(.9)" }, { opacity: 1, transform: "none" },
  ] : [
    { transform: `translate(${dx}px, ${dy}px) scaleX(${from.width / to.width})` },
    { transform: "none" },
  ], { duration: motion.duration.base * 1000, easing: `cubic-bezier(${motion.ease})` });

  return {
    animation,
    entrance: vertical ? `translateY(${-Math.sign(dy) * 9}px)` : `translateX(${-Math.sign(dx) * 9}px)`,
  };
}

export function usePanelEntrance(scope: ElementRef, key: string | undefined, duration = .18, marker?: ElementRef) {
  const previous = useRef(key);
  const previousMarker = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const changed = previous.current !== key;
    previous.current = key;
    const origin = previousMarker.current;
    const destination = marker?.current ?? null;
    previousMarker.current = destination;
    const panel = scope.current;
    if (!changed || !panel || !Element.prototype.animate) return;

    const preference = window.matchMedia(motionPreference);
    if (!preference.matches || document.hidden) return;

    const startedAt = performance.now();
    const animations: ReturnType<typeof import("framer-motion/dom/mini").animate>[] = [];
    let disposed = false;
    const slide = origin && destination ? moveMarker(origin, destination) : undefined;

    function stop() {
      slide?.animation.cancel();
      for (const animation of animations) animation.cancel();
    }

    function stopIfHidden() {
      if (!preference.matches || document.hidden) stop();
    }

    void loadFramerMotion().then((module) => {
      if (!module || disposed || !preference.matches || document.hidden || performance.now() - startedAt > 80) return;

      const pieces = Array.from(panel.querySelectorAll<HTMLElement>("[data-panel-piece]")).filter((element) => {
        const { top, bottom, height } = element.getBoundingClientRect();
        return height > 0 && bottom > 0 && top < window.innerHeight && !element.contains(document.activeElement);
      });

      for (const [index, element] of pieces.entries()) {
        const animation = module.animate(element, {
          opacity: [.52, 1],
          transform: [slide?.entrance ?? "translateY(4px)", "none"],
        }, {
          duration,
          delay: marker ? Math.min(index, 3) * .022 : 0,
          ease: [...motion.ease],
        });
        animations.push(animation);
        void animation.finished.then(() => {
          element.style.removeProperty("transform");
          element.style.removeProperty("opacity");
        });
      }
    });

    preference.addEventListener("change", stopIfHidden);
    document.addEventListener("visibilitychange", stopIfHidden);
    return () => {
      disposed = true;
      preference.removeEventListener("change", stopIfHidden);
      document.removeEventListener("visibilitychange", stopIfHidden);
      stop();
    };
  }, [key, scope, duration, marker]);
}
