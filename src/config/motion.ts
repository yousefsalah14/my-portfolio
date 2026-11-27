/** Foundation tokens, not running animations. Apply only to transform/opacity. */
export const motion = {
  duration: { fast: 0.16, base: 0.28, reveal: 0.6 },
  ease: [0.22, 1, 0.36, 1] as const,
  reveal: { distancePx: 16, once: true },
  policy: { mobileFirst: true, respectReducedMotion: true, pauseOffscreen: true, hoverOnlyOnFinePointer: true, autoplayAudio: false, scrollHijacking: false },
} as const;
