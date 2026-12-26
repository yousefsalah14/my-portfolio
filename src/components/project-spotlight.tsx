import Image from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ActionIcon } from "@/components/action-icon";
import { NewTabLink } from "@/components/new-tab-link";
import { motionPreference } from "@/lib/client-motion";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import type { ProjectPreview } from "@/lib/portfolio-work";
import styles from "@/styles/project-spotlight.module.css";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

// Default to normal document flow so every link works before hydration, on short
// screens and when the visitor prefers reduced motion.
export function ProjectSpotlight({ projects, locale, hasMore }: {
  projects: readonly ProjectPreview[];
  locale: Locale;
  hasMore: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const count = projects.length;
  const copy = labels[locale].projects;

  useLayoutEffect(() => {
    if (count < 2) return;
    const query = matchMedia(`${motionPreference} and (min-height: 38rem)`);
    const sync = () => setActive(query.matches ? 0 : null);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, [count]);

  const enabled = active !== null;
  useLayoutEffect(() => {
    const root = track.current;
    const panel = stage.current;
    if (!enabled || !root || !panel) return;

    const fills = panel.querySelectorAll<HTMLElement>("[data-progress]");
    const scenes = panel.querySelectorAll<HTMLElement>("[data-chapter]");
    let frame = 0;
    let last = -1;
    let inset = 0;
    let distance = 0;

    const update = () => {
      frame = 0;
      if (document.hidden || distance <= 0) return;
      const offset = inset - root.getBoundingClientRect().top;
      const position = clamp(offset / distance) * count;
      const index = Math.min(count - 1, Math.floor(position));
      const progress = position - index;
      if (index !== last) {
        last = index;
        setActive(index);
      }
      fills.forEach((fill, i) => {
        fill.style.transform = `scaleX(${clamp(position - i)})`;
      });
      // A slight counter-motion keeps the lens and the background on different planes.
      scenes[index].style.setProperty("--travel", String(progress - .5));
    };

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const measure = () => {
      inset = parseFloat(getComputedStyle(panel).top);
      distance = root.offsetHeight - panel.offsetHeight;
      schedule();
    };

    const size = new ResizeObserver(measure);
    size.observe(root);
    size.observe(panel);
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", schedule, { passive: true });
        measure();
      } else {
        window.removeEventListener("scroll", schedule);
      }
    });
    visibility.observe(root);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [count, enabled]);

  function jump(index: number) {
    const root = track.current;
    const panel = stage.current;
    if (!root || !panel || index < 0 || index >= count) return;
    const start = root.getBoundingClientRect().top - parseFloat(getComputedStyle(panel).top);
    const step = (root.offsetHeight - panel.offsetHeight) / count;
    window.scrollBy({ top: start + (index + .35) * step, behavior: "instant" });
  }

  return (
    <div className={styles.track} ref={track} data-sticky={enabled || undefined} style={{ "--count": count } as CSSProperties}>
      <div className={styles.stage} ref={stage}>
        {projects.map((project, i) => {
          const { id, name, category, description, artwork, foreground, href, productionUrl } = project;
          const current = !enabled || active === i;
          return (
            <article
              key={id}
              className={styles.scene}
              data-chapter={id}
              inert={!current}
              aria-labelledby={`chapter-${id}`}
            >
              {artwork && (
                <div className={styles.backdrop} aria-hidden="true">
                  <Image src={artwork} alt="" fill unoptimized />
                </div>
              )}
              <div className={styles.copy} data-panel-piece>
                <p className={styles.category}>
                  <span dir="ltr">{String(i + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
                  {category}
                </p>
                <h3 id={`chapter-${id}`}><bdi dir="ltr">{name}</bdi></h3>
                <p className={styles.description}>{description}</p>
              </div>
              {artwork && (
                <NewTabLink locale={locale} className={styles.lens} href={href} tabIndex={-1} aria-label={copy.caseStudyLabel(name)}>
                  <span className={styles.glass}>
                    <Image src={artwork} alt="" fill unoptimized />
                  </span>
                  {foreground && <Image className={styles.foreground} src={foreground} alt="" width={900} height={300} unoptimized />}
                  <span className={styles.open}><ActionIcon name="external" size={32} /></span>
                </NewTabLink>
              )}
              <div className={styles.actions}>
                <NewTabLink locale={locale} className={styles.case} href={href} aria-label={copy.caseStudyLabel(name)}>
                  {copy.caseStudy} <ActionIcon name="right" size={20} />
                </NewTabLink>
                {productionUrl && (
                  <NewTabLink locale={locale} href={productionUrl} aria-label={copy.liveSiteLabel(name)}>
                    {labels[locale].liveSite} <ActionIcon name="external" />
                  </NewTabLink>
                )}
              </div>
            </article>
          );
        })}
        {enabled && (
          <nav className={styles.chapters} aria-label={copy.previews}>
            <button type="button" className={styles.arrow} aria-disabled={active === 0} aria-label={copy.previous} onClick={() => jump(active - 1)}>
              <ActionIcon name="left" />
            </button>
            {projects.map(({ id, name }, i) => (
              <button key={id} type="button" aria-label={name} aria-current={i === active ? "step" : undefined} onClick={() => jump(i)}>
                <span className={styles.meter}><span data-progress /></span>
                <bdi>{name}</bdi>
                <span className={styles.number}>{String(i + 1).padStart(2, "0")}</span>
              </button>
            ))}
            <button type="button" className={styles.arrow} aria-disabled={active === count - 1} aria-label={copy.next} onClick={() => jump(active + 1)}>
              <ActionIcon name="right" />
            </button>
            <a href={hasMore ? "#project-grid" : "#skills"} aria-label={hasMore ? copy.more : copy.continueToSkills}>
              <span>{hasMore ? copy.more : labels[locale].nav.skills}</span> <ActionIcon name="down" />
            </a>
          </nav>
        )}
      </div>
    </div>
  );
}
