"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { ActionIcon } from "@/components/action-icon";
import { SkillList } from "@/components/skill-list";
import { loadGsap, motionPreference } from "@/lib/client-motion";
import { labels } from "@/lib/labels";
import { NewTabLink } from "@/components/new-tab-link";
import type { Locale } from "@/lib/locale";
import type { ProjectPreview } from "@/lib/portfolio-work";
import styles from "@/styles/work-showcase.module.css";

type Category = { id: string; label: string };
type View = "grid" | "gallery";

function ProjectCover({ project, locale, detail = false, thumbnail = false, decorative = false, poster = false }: {
  project: ProjectPreview;
  locale: Locale;
  detail?: boolean;
  thumbnail?: boolean;
  decorative?: boolean;
  poster?: boolean;
}) {
  if (!project.cover) return null;

  const { path, preview, caption, local } = project.cover;
  const image = (
    <Image
      src={detail ? path : preview}
      alt={thumbnail || decorative ? "" : caption}
      sizes={thumbnail ? "11rem" : "(min-width: 75rem) 55vw, (min-width: 56rem) 52vw, 90vw"}
      fill
      unoptimized
    />
  );

  return (
    <span
      className={styles.cover}
      style={poster && preview !== path ? { backgroundImage: `url("${preview}")` } : undefined}
    >
      {detail && preview !== path ? (
        <picture>
          <source media="(width < 43rem)" srcSet={preview} />
          {image}
        </picture>
      ) : image}
      {local && !thumbnail && !decorative && <span className={styles.previewLabel}>{labels[locale].projects.localPreview}</span>}
    </span>
  );
}

function ProjectActions({ project, locale, inCard = false }: { project: ProjectPreview; locale: Locale; inCard?: boolean }) {
  const copy = labels[locale];
  return (
    <div className={styles.projectActions}>
      <NewTabLink
        locale={locale}
        className={inCard ? `${styles.projectCaseLink} ${styles.cardLink}` : styles.projectCaseLink}
        href={project.href}
        aria-label={copy.projects.caseStudyLabel(project.name)}
      >
        {copy.projects.caseStudy} <ActionIcon name="external" />
      </NewTabLink>
      {project.productionUrl && (
        <NewTabLink
          locale={locale}
          className={styles.projectSiteLink}
          href={project.productionUrl}
          aria-label={copy.projects.liveSiteLabel(project.name)}
        >
          {copy.liveSite} <ActionIcon name="external" />
        </NewTabLink>
      )}
      {!inCard && project.skills.length > 0 && (
        <details className={styles.galleryStack}>
          <summary>{copy.projects.stack} <ActionIcon name="chevron" /></summary>
          <div className={styles.galleryStackPanel}>
            <SkillList locale={locale} skills={project.skills} />
          </div>
        </details>
      )}
    </div>
  );
}

function ProjectContribution({ contribution, locale }: { contribution: ProjectPreview["contribution"]; locale: Locale }) {
  if (!contribution) return null;

  return (
    <dl className={styles.projectFacts} data-gallery-text>
      <dt>{labels[locale].contribution}</dt>
      <dd>{contribution}</dd>
    </dl>
  );
}

function ProjectCards({ projects, locale }: { projects: readonly ProjectPreview[]; locale: Locale }) {
  return (
    <div className={styles.projectCards} data-view="grid">
      <ul className={styles.projectGrid} role="list">
        {projects.map((project, position) => (
          <li key={project.id} className={styles.projectCard} data-reveal="card" data-reveal-order={position}>
            <article className={styles.cardArticle}>
              <ProjectCover project={project} locale={locale} />
              <div className={styles.projectCardBody}>
                <p className={styles.projectType}>{project.category}</p>
                <h3><bdi>{project.name}</bdi></h3>
                {(project.company || project.client || project.skills.length > 0) && (
                  <div className={styles.projectMeta}>
                    {(project.company || project.client) && (
                      <p className={styles.affiliation}><bdi>{project.company ?? project.client}</bdi></p>
                    )}
                    <SkillList locale={locale} skills={project.skills} variant="icons" />
                  </div>
                )}
                <p className={styles.projectDescription}>{project.description}</p>
                <ProjectContribution locale={locale} contribution={project.contribution} />
                <ProjectActions locale={locale} project={project} inCard />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Gallery({ projects, locale }: { projects: readonly ProjectPreview[]; locale: Locale }) {
  const [{ index, previous }, setSelection] = useState<{ index: number; previous: number | null }>({ index: 0, previous: null });
  const [announcement, setAnnouncement] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const swipe = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const active = projects[index];
  const outgoing = previous === null ? undefined : projects[previous];
  const hasCovers = projects.some(({ cover }) => cover);
  const copy = labels[locale];
  const readingDirection = locale === "ar" ? -1 : 1;

  useEffect(() => {
    const list = rail.current;
    const item = list?.children[index];
    if (!list?.clientWidth || !item) return;

    const bounds = list.getBoundingClientRect();
    const target = item.getBoundingClientRect();
    if (target.left < bounds.left) list.scrollBy({ left: target.left - bounds.left });
    else if (target.right > bounds.right) list.scrollBy({ left: target.right - bounds.right });
  }, [index]);

  useLayoutEffect(() => {
    const gallery = stage.current;
    const preference = window.matchMedia(motionPreference);
    if (previous === null || !gallery || !preference.matches || document.hidden) return;

    let stopped = false;
    let context: gsap.Context | undefined;
    const startedAt = performance.now();
    const direction = (index > previous ? 1 : -1) * readingDirection;

    function stopWhenHidden() {
      if (document.hidden || !preference.matches) context?.revert();
    }

    void loadGsap().then((engine) => {
      if (!engine || stopped || !preference.matches || document.hidden || performance.now() - startedAt > 160) return;
      const bounds = gallery.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;

      context = engine.gsap.context(() => {
        const incoming = gallery.querySelector("[data-gallery-incoming]");
        const oldCover = gallery.querySelector("[data-gallery-outgoing]");
        const caption = gallery.querySelector("[data-gallery-active]");
        const pieces = caption?.querySelectorAll("[data-gallery-text]");

        const slide = window.matchMedia("(min-width: 43rem)").matches ? direction * 6 : 0;
        const transition = engine.gsap.timeline({ defaults: { ease: "power2.out" } });
        if (incoming) {
          transition.fromTo(incoming, {
            x: slide,
            opacity: oldCover ? 0 : .64,
          }, { x: 0, opacity: 1, duration: .28, clearProps: "transform,opacity" }, 0);
        }
        if (oldCover) {
          transition.fromTo(oldCover, { opacity: 1 }, { opacity: 0, duration: .12, clearProps: "opacity" }, .16);
        }
        if (pieces?.length) {
          transition.fromTo(pieces, { y: 4, opacity: .48 }, {
            y: 0, opacity: 1, duration: .19, clearProps: "transform,opacity",
          }, .06);
        }
      }, gallery);
    });

    preference.addEventListener("change", stopWhenHidden);
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => {
      stopped = true;
      context?.revert();
      preference.removeEventListener("change", stopWhenHidden);
      document.removeEventListener("visibilitychange", stopWhenHidden);
    };
  }, [index, previous, readingDirection]);

  if (!active) return null;

  function selectProject(next: number) {
    const project = projects[next];
    if (!project || next === index) return;
    setSelection({ index: next, previous: index });
    setAnnouncement(`${copy.projects.position(next + 1, projects.length)}. ${project.name}`);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    if (!start || start.pointerId !== event.pointerId) return;
    swipe.current = null;

    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) < 45 || Math.abs(x) <= Math.abs(y)) return;
    selectProject(index + (x < 0 ? 1 : -1) * readingDirection);
  }

  return (
    <div ref={stage} className={styles.gallery} data-view="gallery" data-reveal="card">
      <div className={styles.spotlight}>
        {projects.length > 1 && (
          <div className={styles.galleryRail}>
            <div className={styles.railHeading}>
              <div className={styles.galleryPosition}>
                <p>{copy.projects.position(index + 1, projects.length)}</p>
                <div className={styles.sliderProgress} aria-hidden="true">
                  <span style={{ transform: `scaleX(${(index + 1) / projects.length})` }} />
                </div>
                <span className="sr-only" aria-live="polite">{announcement}</span>
              </div>
              <a className={styles.gallerySkip} href="#skills" aria-label={copy.projects.continueToSkills}>{copy.nav.skills} <ActionIcon name="chevron" /></a>
              <div className={styles.sliderButtons}>
                <button type="button" onClick={() => selectProject(index - 1)} disabled={index === 0} aria-label={copy.projects.previous} aria-controls="project-preview">
                  <ActionIcon name="left" />
                </button>
                <button type="button" onClick={() => selectProject(index + 1)} disabled={index === projects.length - 1} aria-label={copy.projects.next} aria-controls="project-preview">
                  <ActionIcon name="right" />
                </button>
              </div>
            </div>
            <ul className={styles.projectRail} ref={rail} aria-label={copy.projects.previews} role="list">
              {projects.map((project, position) => (
                <li key={project.id}>
                  <button
                    type="button"
                    aria-label={project.name}
                    className={styles.railChoice}
                    aria-pressed={position === index}
                    aria-controls="project-preview"
                    onClick={() => selectProject(position)}
                  >
                    <ProjectCover locale={locale} project={project} thumbnail />
                    <span className={styles.railName}><bdi>{project.name}</bdi></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {hasCovers && (
          <div
            className={styles.spotlightImage}
            onPointerDown={(event) => {
              if (event.pointerType === "touch" && event.isPrimary) {
                swipe.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
              }
            }}
            onPointerUp={finishSwipe}
            onPointerCancel={() => { swipe.current = null; }}
          >
            <div className={styles.galleryImage}>
              {outgoing?.cover && (
                <div key={outgoing.id} className={styles.galleryLayer} data-gallery-outgoing aria-hidden="true">
                  <ProjectCover locale={locale} project={outgoing} detail decorative />
                </div>
              )}
              <div key={active.id} className={styles.galleryLayer} data-gallery-incoming>
                {active.cover ? <ProjectCover locale={locale} project={active} detail poster={previous !== null} /> : <p className={styles.missingCover}>{copy.projects.previewUnavailable}</p>}
              </div>
            </div>
          </div>
        )}
        <article className={styles.captionStack} id="project-preview" aria-labelledby="project-preview-title">
          {projects.map((project, position) => {
            const current = index === position;

            return (
              <div
                key={project.id}
                className={styles.spotlightBody}
                data-gallery-active={current || undefined}
                aria-hidden={current ? undefined : true}
                inert={!current}
              >
                <p className={styles.projectType} data-gallery-text>{project.category}</p>
                <h3 id={current ? "project-preview-title" : undefined} data-gallery-text><bdi>{project.name}</bdi></h3>
                <ProjectActions key={current ? "active" : "inactive"} locale={locale} project={project} />
                {(project.company ?? project.client) && (project.company ?? project.client) !== project.name && (
                  <p className={styles.affiliation} data-gallery-text><bdi>{project.company ?? project.client}</bdi></p>
                )}
                <p className={styles.projectDescription} data-gallery-text>{project.description}</p>
                <ProjectContribution locale={locale} contribution={project.contribution} />
              </div>
            );
          })}
        </article>
      </div>
    </div>
  );
}

export function ProjectBrowser({ projects, categories, locale }: {
  projects: readonly ProjectPreview[];
  categories: readonly Category[];
  locale: Locale;
}) {
  const [category, setCategory] = useState("all");
  const [view, setView] = useState<View>("gallery");
  const visibleProjects = category === "all" ? projects : projects.filter((project) => project.categoryId === category);
  const hasGalleryNavigation = view === "gallery" && visibleProjects.length > 1;
  const copy = labels[locale].projects;
  const projectViews = [
    {
      value: "grid" as const,
      label: <>
        <span className={styles.listLabel}><ActionIcon name="indexing" /> {copy.list}</span>
        <span className={styles.gridLabel}><ActionIcon name="grid" /> {copy.grid}</span>
      </>,
    },
    { value: "gallery" as const, label: <span className={styles.viewLabel}><ActionIcon name="gallery" /> {copy.gallery}</span> },
  ];

  return (
    <>
      <div
        className={styles.projectToolbar}
        data-filtered={category !== "all" || undefined}
        data-gallery-navigation={hasGalleryNavigation || undefined}
      >
        <div className={styles.filter}>
          <select aria-label={copy.categories} value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">{copy.allCategories}</option>
            {categories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
          <ActionIcon name="chevron" className={styles.categoryArrow} />
        </div>
        <p className={styles.projectCount} role="status">{copy.count(visibleProjects.length)}</p>
        <div role="group" className={styles.viewSwitch} aria-label={copy.view}>
          {projectViews.map(({ label, value }) => (
            <button
              type="button"
              key={value}
              className={styles.viewOption}
              aria-pressed={view === value}
              aria-controls="project-results"
              onClick={() => setView(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.projectResults} id="project-results">
        {view === "gallery"
          ? <Gallery locale={locale} projects={visibleProjects} key={category} />
          : <ProjectCards locale={locale} projects={visibleProjects} key={category} />}
      </div>
    </>
  );
}
