export const motionPreference = "(prefers-reduced-motion: no-preference)";

// Only the decorative hero entrances wait for the CSS opening. It can be skipped or cancelled.
export function pageOpeningFinished() {
  const screen = document.querySelector("[data-page-opening]");
  if (!screen || getComputedStyle(screen).opacity === "0") return;
  return screen.getAnimations?.()[0]?.finished.catch(() => {});
}

let framer: Promise<typeof import("framer-motion/dom/mini") | undefined> | undefined;
let gsapModule: Promise<typeof import("gsap") | undefined> | undefined;

export function loadFramerMotion() {
  return framer ??= import("framer-motion/dom/mini").catch(() => undefined);
}

export function loadGsap() {
  return gsapModule ??= import("gsap").catch(() => undefined);
}
