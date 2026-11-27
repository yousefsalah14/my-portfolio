export const motionPreference = "(prefers-reduced-motion: no-preference)";

let framer: Promise<typeof import("framer-motion/dom/mini") | undefined> | undefined;
let gsapModule: Promise<typeof import("gsap") | undefined> | undefined;
let scrollModule: Promise<{
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
} | undefined> | undefined;

export function loadFramerMotion() {
  return framer ??= import("framer-motion/dom/mini").catch(() => undefined);
}

export function loadGsap() {
  return gsapModule ??= import("gsap").catch(() => undefined);
}

export function loadGsapScroll() {
  return scrollModule ??= Promise.all([loadGsap(), import("gsap/ScrollTrigger")])
    .then(([engine, { ScrollTrigger }]) => {
      if (!engine) return;
      engine.gsap.registerPlugin(ScrollTrigger);
      return { gsap: engine.gsap, ScrollTrigger };
    })
    .catch(() => undefined);
}
