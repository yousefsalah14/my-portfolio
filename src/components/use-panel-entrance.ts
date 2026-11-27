"use client";

import { useEffect, useRef, type RefObject } from "react";
import { motion } from "@/config/motion";
import { loadFramerMotion, motionPreference } from "@/lib/client-motion";

export function usePanelEntrance(scope: RefObject<HTMLElement | null>, key: string | undefined) {
  const previous = useRef(key);

  useEffect(() => {
    const changed = previous.current !== key;
    previous.current = key;
    const panel = scope.current;
    if (!changed || !panel || !Element.prototype.animate) return;

    const preference = window.matchMedia(motionPreference);
    if (!preference.matches || document.hidden) return;

    const startedAt = performance.now();
    const animations: ReturnType<typeof import("framer-motion/dom/mini").animate>[] = [];
    let disposed = false;

    function stop() {
      for (const animation of animations) animation.complete();
    }

    function stopIfHidden() {
      if (!preference.matches || document.hidden) stop();
    }

    void loadFramerMotion().then((module) => {
      if (!module || disposed || !preference.matches || document.hidden || performance.now() - startedAt > 160) return;

      const pieces = Array.from(panel.querySelectorAll<HTMLElement>("[data-panel-piece]")).filter((element) => {
        const { top, bottom, height } = element.getBoundingClientRect();
        return height > 0 && bottom > 0 && top < window.innerHeight && !element.contains(document.activeElement);
      });

      for (const [index, element] of pieces.entries()) {
        const media = element.dataset.panelPiece === "media";
        const animation = module.animate(element, {
          opacity: [media ? .38 : .22, 1],
          transform: [media ? "translateY(10px) scale(.975)" : "translateY(18px)", "none"],
        }, {
          duration: media ? .52 : .43,
          delay: Math.min(index, 4) * .055,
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
  }, [key, scope]);
}
