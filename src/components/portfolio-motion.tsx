"use client";

import { useEffect } from "react";
import { loadFramerMotion, loadGsap, loadGsapScroll, motionPreference } from "@/lib/client-motion";

type Gsap = typeof import("gsap").gsap;
type ScrollTrigger = typeof import("gsap/ScrollTrigger").ScrollTrigger;

const wideQuery = "(min-width: 56rem)";
const clearStyles = "transform,opacity";
const revealSelector = '[data-reveal]:not([data-reveal="heading"]), [data-scroll-media], [data-count-group], [data-hero-wordmark]';

function revealWordmark(gsap: Gsap, element: HTMLElement, wide: boolean) {
  const opening = document.querySelector<HTMLElement>("[data-page-opening]");
  const animation = opening?.getAnimations()[0];
  const end = Number(animation?.effect?.getComputedTiming().endTime ?? 0);
  const time = Number(animation?.currentTime ?? end);
  const openingVisible = opening && Number(getComputedStyle(opening).opacity) > .1;

  return gsap.fromTo(element.querySelectorAll(":scope > span"), { yPercent: 105, opacity: .12 }, {
    yPercent: 0,
    opacity: 1,
    delay: openingVisible ? Math.max(0, end - time - 205) / 1000 : 0,
    duration: wide ? .74 : .63,
    stagger: .09,
    ease: "power3.out",
    clearProps: clearStyles,
  });
}

function countStats(gsap: Gsap, group: HTMLElement, wide: boolean) {
  const timeline = gsap.timeline({ defaults: { duration: wide ? .95 : .78, ease: "power2.out" } });

  for (const [index, number] of Array.from(group.querySelectorAll("[data-count-to]")).entries()) {
    const text = number.firstChild as Text;
    const finalValue = Number(number.getAttribute("data-count-to"));
    const counter = { value: 0 };
    text.data = "0";
    timeline.to(counter, {
      value: finalValue,
      onUpdate() {
        const rounded = String(Math.round(counter.value));
        if (text.data !== rounded) text.data = rounded;
      },
    }, index * .085);
  }

  return timeline;
}

function revealContent(gsap: Gsap, element: HTMLElement, wide: boolean) {
  if (element.hasAttribute("data-scroll-media")) {
    const image = element.querySelector("img");
    if (!image) return;

    return gsap.fromTo(image, {
      y: wide ? 14 : 8,
      scale: wide ? 1.06 : 1.025,
      opacity: .62,
    }, {
      y: 0,
      scale: 1,
      opacity: 1,
      duration: wide ? .62 : .44,
      ease: "power2.out",
      clearProps: clearStyles,
    });
  }

  const kind = element.dataset.reveal;
  const order = Number(element.dataset.revealOrder ?? 0);
  const card = kind === "card";
  const tile = kind === "tile";
  const distance = wide ? 16 : 9;

  return gsap.fromTo(element, {
    y: card ? distance * 1.5 : distance,
    scale: tile ? .97 : 1,
    opacity: wide ? .52 : .66,
  }, {
    y: 0,
    scale: 1,
    opacity: 1,
    delay: (order % 3) * (wide ? .065 : .035),
    duration: wide ? .58 : .42,
    ease: "power2.out",
    clearProps: clearStyles,
  });
}

function registerSectionReveals(gsap: Gsap, ScrollTrigger: ScrollTrigger, sections: HTMLElement[], wide: boolean) {
  return gsap.context(() => {
    for (const section of sections) {
      const heading = section.querySelector<HTMLElement>("[data-scroll-heading]");
      const titles = section.querySelectorAll('[data-reveal="heading"]');
      const rule = section.querySelector("[data-section-rule]");
      if (!heading || !rule) continue;

      const entrance = gsap.timeline({
        scrollTrigger: {
          trigger: heading,
          start: "clamp(top 98%)",
          end: wide ? "clamp(top 74%)" : "clamp(top 80%)",
          scrub: wide ? .14 : true,
        },
      });

      entrance
        .fromTo(rule, { scaleX: .2, opacity: .32 }, {
          scaleX: 1, opacity: 1, duration: .64, ease: "power2.out",
        }, 0)
        .fromTo(titles, { yPercent: wide ? 34 : 22, opacity: .56 }, {
          yPercent: 0,
          opacity: 1,
          duration: .76,
          ease: "power2.out",
          stagger: .04,
        }, .06);
    }
    ScrollTrigger.refresh();
  });
}

export function PortfolioMotion() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>("[data-portfolio-home]");
    if (!home || !("IntersectionObserver" in window)) return;

    const preference = window.matchMedia(motionPreference);
    const wide = window.matchMedia(wideQuery);
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll-section]"));
    const controls = document.querySelectorAll("[data-motion-controls]");
    const projects = home.querySelector("#project-results");
    const wordmark = home.querySelector<HTMLElement>("[data-hero-wordmark]");
    const stats = home.querySelector<HTMLElement>("[data-count-group]");
    const seen = new WeakSet<HTMLElement>();
    let dispose: (() => void) | undefined;

    function observePage() {
      const active = new Map<HTMLElement, gsap.core.Animation>();
      const entering = new WeakSet<HTMLElement>();
      const headerHeight = document.querySelector("header")?.offsetHeight ?? 0;
      const revealMargin = wide.matches ? 40 : 24;
      let stopped = false;
      let sectionMotionStarted = false;
      let sectionContext: gsap.Context | undefined;
      let resize: ResizeObserver | undefined;

      async function setupSections() {
        const engine = await loadGsapScroll();
        if (!engine || stopped) return;

        const { gsap, ScrollTrigger } = engine;
        sectionContext = registerSectionReveals(gsap, ScrollTrigger, sections, wide.matches);
        if ("ResizeObserver" in window) {
          resize = new ResizeObserver(() => ScrollTrigger.refresh(true));
          resize.observe(home!);
        }
      }

      async function enter(element: HTMLElement) {
        const requestedAt = performance.now();
        const engine = await loadGsap();
        entering.delete(element);
        if (!engine || stopped || !element.isConnected || !element.matches(revealSelector)) return;

        const { top, bottom, height } = element.getBoundingClientRect();
        if (!height || bottom <= headerHeight || top > window.innerHeight + revealMargin) return;

        seen.add(element);
        // Keep already-visible content steady if the animation module was slow to load.
        const late = performance.now() - requestedAt > 160 && top < window.innerHeight * .72;
        if (element.contains(document.activeElement) || (late && element !== wordmark)) {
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
            active.get(element)?.progress(1);
            continue;
          }
          const threshold = element === stats ? .35 : 0;
          if (entry.intersectionRatio < threshold || seen.has(element) || entering.has(element)) continue;

          entering.add(element);
          void enter(element);
        }
      }, { rootMargin: `-${headerHeight}px 0px ${revealMargin}px`, threshold: [0, .35] });

      const warmup = new IntersectionObserver((entries, observer) => {
        if (stopped) return;
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (target.hasAttribute("data-motion-controls")) {
            void loadFramerMotion();
          } else if (target.hasAttribute("data-scroll-section")) {
            if (sectionMotionStarted) continue;
            sectionMotionStarted = true;
            for (const section of sections) observer.unobserve(section);
            void setupSections();
          } else {
            void loadGsap();
          }
        }
      }, { rootMargin: "170px 0px" });

      for (const target of document.querySelectorAll<HTMLElement>(revealSelector)) {
        if (seen.has(target)) continue;
        const rect = target.getBoundingClientRect();
        if (target !== stats && target !== wordmark && rect.height > 0 && rect.top < window.innerHeight * .72) {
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

      for (const section of sections) warmup.observe(section);
      for (const control of controls) warmup.observe(control);
      if (wordmark && !seen.has(wordmark)) warmup.observe(wordmark);

      return () => {
        stopped = true;
        viewport.disconnect();
        warmup.disconnect();
        projectChanges?.disconnect();
        resize?.disconnect();
        sectionContext?.revert();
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
      preference.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      dispose?.();
    };
  }, []);

  return null;
}
