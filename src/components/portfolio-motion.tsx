"use client";

import { useEffect } from "react";
import { motion } from "@/config/motion";
import { loadFramerMotion, loadGsap, motionPreference, pageOpeningFinished } from "@/lib/client-motion";

type Gsap = typeof import("gsap").gsap;

const wideQuery = "(min-width: 56rem)";
const clearStyles = "transform,opacity";
const revealSelector = '[data-reveal]:not([data-reveal="heading"]), [data-scroll-media], [data-count-group], [data-hero-wordmark], [data-scroll-heading], [data-section-rule]';

function revealWordmark(gsap: Gsap, element: HTMLElement, wide: boolean) {
  return gsap.fromTo(element.querySelectorAll(":scope > span"), { y: wide ? 22 : 9, opacity: .6 }, {
    y: 0,
    opacity: 1,
    duration: .46,
    stagger: .055,
    ease: "power3.out",
    clearProps: clearStyles,
  });
}

function countStats(gsap: Gsap, group: HTMLElement, wide: boolean) {
  const stagger = wide ? .075 : .045;
  const timeline = gsap.timeline();
  timeline.fromTo(group.children, { y: wide ? 14 : 7, opacity: .64 }, {
    y: 0, opacity: 1, duration: wide ? .42 : .3, stagger, ease: "power3.out", clearProps: clearStyles,
  });

  for (const [index, number] of Array.from(group.querySelectorAll("[data-count-to]")).entries()) {
    const text = number.firstChild as Text;
    const finalValue = Number(number.getAttribute("data-count-to"));
    const counter = { value: 0 };
    text.data = "0";
    timeline.to(counter, {
      value: finalValue,
      duration: wide ? .68 : .5,
      ease: "power1.out",
      onUpdate() {
        const rounded = String(Math.round(counter.value));
        if (text.data !== rounded) text.data = rounded;
      },
    }, index * stagger);
  }

  return timeline;
}

function revealContent(gsap: Gsap, element: HTMLElement, wide: boolean) {
  if (element.hasAttribute("data-section-rule")) {
    return gsap.fromTo(element, { scaleX: .12, opacity: .55 }, {
      scaleX: 1, opacity: 1, duration: .26, ease: "power2.out", clearProps: clearStyles,
    });
  }

  if (element.hasAttribute("data-scroll-heading")) {
    const words = element.querySelectorAll('[data-reveal="heading"]');
    return gsap.fromTo(words, { yPercent: wide ? 42 : 30, opacity: .62 }, {
      yPercent: 0, opacity: 1, duration: wide ? .48 : .36, stagger: wide ? .04 : .03,
      ease: "power3.out", clearProps: clearStyles,
    });
  }

  if (element.hasAttribute("data-scroll-media")) {
    const image = element.querySelector("img");
    if (!image) return;

    return gsap.fromTo(image, {
      y: wide ? 10 : 5,
      scale: wide ? 1.035 : 1,
      opacity: .62,
    }, {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: wide ? .48 : .32,
      ease: "power2.out",
      clearProps: clearStyles,
    });
  }

  const kind = element.dataset.reveal;
  const order = Number(element.dataset.revealOrder ?? 0);
  if (kind === "flight") {
    return gsap.fromTo(element, { x: -58, y: 72, opacity: .1 }, {
      x: 0, y: 0, opacity: 1, duration: .72, ease: "power3.out", clearProps: clearStyles,
    });
  }
  if (kind === "project") {
    // Keep GSAP transforms off the outer screens so pointer and focus transitions
    // can run even if the card is already under the pointer on first reveal.
    const screens = element.querySelectorAll("[data-frame]");
    const features = element.closest("article")?.querySelectorAll("[data-feature]");
    const reveal = gsap.timeline({ defaults: { ease: "power3.out" } });
    // Start when the screens enter view, including on tall, single-column cards.
    reveal.from(screens, {
      y: wide ? 56 : 22, scale: .9, opacity: .35, duration: wide ? .45 : .32,
      stagger: { each: .12, from: "end" }, clearProps: clearStyles,
    });
    if (!features?.[0]?.getClientRects().length) return reveal;
    features.forEach((dot, i) => {
      const at = i * .48;
      reveal.fromTo(dot, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .3 }, at);
      reveal.to(dot, { opacity: 0, duration: .25, clearProps: clearStyles }, at + .4);
      if (i > 0 && screens.length > 1) {
        reveal.to(screens[i % screens.length], {
          y: wide ? -12 : -6, scale: 1.025, yoyo: true, repeat: 1, duration: .24, ease: "sine.inOut", clearProps: clearStyles,
        }, at);
      }
    });
    return reveal;
  }
  const card = kind === "card";
  const distance = wide ? 10 : 5;

  return gsap.fromTo(element, {
    y: card ? distance * 1.5 : distance,
    opacity: wide ? .68 : .78,
  }, {
    y: 0,
    opacity: 1,
    delay: (order % 3) * (wide ? .045 : .025),
    duration: wide ? .38 : .26,
    ease: "power2.out",
    clearProps: clearStyles,
  });
}

// A shallow band under the header tracks the current section without a scroll listener.
function trackNavigation() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('header nav a[href*="#"]'));
  const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll-section]"));
  let tracker: IntersectionObserver;
  function observe() {
    tracker?.disconnect();
    const visible = new Set<Element>();
    const bottom = Math.max(0, window.innerHeight * .65);
    tracker = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      let current = "";
      for (const section of sections) {
        if (visible.has(section)) current = "#" + section.id;
      }
      links.forEach((link) => {
        if (link.hash === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: `-76px 0px -${bottom}px` });
    for (const section of sections) tracker.observe(section);
  }
  observe();
  window.addEventListener("resize", observe);
  return () => {
    tracker.disconnect();
    window.removeEventListener("resize", observe);
  };
}

export function PortfolioMotion() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>("[data-portfolio-home]");
    if (!home || !("IntersectionObserver" in window)) return;

    const preference = window.matchMedia(motionPreference);
    const wide = window.matchMedia(wideQuery);
    const stopNavigation = trackNavigation();
    const controls = document.querySelectorAll("[data-motion-controls]");
    const projects = home.querySelector("#project-results");
    const wordmark = home.querySelector<HTMLElement>("[data-hero-wordmark]");
    const stats = home.querySelector<HTMLElement>("[data-count-group]");
    const seen = new WeakSet<HTMLElement>();
    // On slow connections the title is already visible when hydration finishes.
    // Skip its late entrance before it can request GSAP or schedule a warmup.
    if (wordmark && window.scrollY === 0 && performance.now() > 700 &&
      wordmark.getBoundingClientRect().top < window.innerHeight && !pageOpeningFinished()) {
      seen.add(wordmark);
    }
    let dispose: (() => void) | undefined;

    function observePage() {
      const active = new Map<HTMLElement, gsap.core.Animation>();
      const entering = new WeakSet<HTMLElement>();
      const headerHeight = document.querySelector("header")?.offsetHeight ?? 0;
      let stopped = false;

      async function enter(element: HTMLElement) {
        const engineReady = loadGsap();
        const opening = element === wordmark && pageOpeningFinished();
        if (opening) await opening;
        const requestedAt = performance.now();
        const engine = await engineReady;
        entering.delete(element);
        if (!engine || stopped || !element.isConnected || !element.matches(revealSelector)) return;

        const { top, bottom, height } = element.getBoundingClientRect();
        if (!height || bottom <= headerHeight || top > window.innerHeight) return;

        seen.add(element);
        // Keep already-visible content steady if the animation module was slow to load.
        const late = top < window.innerHeight && (
          performance.now() - requestedAt > 160 ||
          (element === wordmark && !opening && window.scrollY === 0 && performance.now() > 700)
        );
        if (element.contains(document.activeElement) || late) {
          viewport.unobserve(element);
          return;
        }

        const tween = element === wordmark
          ? revealWordmark(engine.gsap, element, wide.matches)
          : element === stats
            ? countStats(engine.gsap, element, wide.matches)
            : revealContent(engine.gsap, element, wide.matches);

        if (!tween) {
          viewport.unobserve(element);
          return;
        }

        active.set(element, tween);
        tween.eventCallback("onComplete", () => {
          active.delete(element);
          viewport.unobserve(element);
        });
      }

      const viewport = new IntersectionObserver((entries) => {
        if (stopped) return;
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          if (!entry.isIntersecting) {
            // A small initial translation can put a just-entered card back below the fold.
            if (entry.boundingClientRect.bottom <= headerHeight || entry.boundingClientRect.top > window.innerHeight + motion.reveal.distancePx) {
              active.get(element)?.progress(1);
            }
            continue;
          }
          const threshold = element === stats ? .1 : 0;
          if (entry.intersectionRatio < threshold || seen.has(element) || entering.has(element)) continue;

          entering.add(element);
          void enter(element);
        }
      }, { rootMargin: `-${headerHeight}px 0px 0px`, threshold: [0, .1] });

      const warmup = new IntersectionObserver((entries, observer) => {
        if (stopped) return;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (target.hasAttribute("data-motion-controls")) {
            void loadFramerMotion();
          } else {
            void loadGsap();
          }
        }
      }, { rootMargin: "170px 0px" });

      for (const target of document.querySelectorAll<HTMLElement>(revealSelector)) {
        if (seen.has(target)) continue;
        const rect = target.getBoundingClientRect();
        if (target !== stats && target !== wordmark && rect.height > 0 && rect.top < window.innerHeight) {
          seen.add(target);
        } else {
          viewport.observe(target);
        }
      }

      let projectTargets = new Set(projects?.querySelectorAll<HTMLElement>(revealSelector));
      const projectChanges = projects && new MutationObserver(() => {
        const nextTargets = new Set(projects.querySelectorAll<HTMLElement>(revealSelector));
        for (const target of projectTargets) {
          if (nextTargets.has(target)) continue;
          active.get(target)?.progress(1);
          viewport.unobserve(target);
        }
        for (const target of nextTargets) {
          if (!projectTargets.has(target) && !seen.has(target)) viewport.observe(target);
        }
        projectTargets = nextTargets;
      });
      if (projects && projectChanges) {
        projectChanges.observe(projects, {
          childList: true,
          subtree: true,
          attributeFilter: ["data-reveal"],
        });
      }

      for (const control of controls) warmup.observe(control);
      if (wordmark && !seen.has(wordmark)) warmup.observe(wordmark);

      return () => {
        stopped = true;
        viewport.disconnect();
        warmup.disconnect();
        projectChanges?.disconnect();
        for (const tween of active.values()) tween.progress(1).kill();
      };
    }

    function update() {
      dispose?.();
      dispose = preference.matches && !document.hidden ? observePage() : undefined;
    }

    update();
    preference.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      stopNavigation();
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      dispose?.();
    };
  }, []);

  return null;
}
