"use client";

import { Button, Card, ConfigProvider, Segmented, Select, theme, type ThemeConfig } from "antd";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { ActionIcon } from "@/components/action-icon";
import { SkillList } from "@/components/skill-list";
import { loadGsap, motionPreference } from "@/lib/client-motion";
import type { ProjectPreview } from "@/lib/portfolio-work";
import styles from "@/styles/work-showcase.module.css";

type Category = { id: string; label: string };
type View = "grid" | "gallery";

const projectTheme: ThemeConfig = {
  algorithm: (seed) => ({
    ...theme.defaultAlgorithm(seed),
    colorPrimary: "var(--color-accent)",
    colorLink: "var(--color-accent-hover)",
  }),
  token: {
    colorPrimaryHover: "var(--color-accent-hover)",
    colorPrimaryActive: "var(--color-accent)",
    colorLinkHover: "var(--color-text)",
    colorLinkActive: "var(--color-accent-hover)",
    colorText: "var(--color-text)",
    colorTextTertiary: "var(--color-muted)",
    colorTextQuaternary: "var(--color-muted)",
    colorBgContainer: "var(--color-surface)",
    colorBgElevated: "var(--color-surface-raised)",
    colorBorder: "var(--color-border)",
    controlHeight: 44,
    controlHeightLG: 48,
    controlOutline: "var(--color-accent)",
    fontFamily: "var(--font-sans)",
    fontSize: 16,
    borderRadius: 10,
  },
  components: {
    Button: {
      defaultShadow: "none",
      primaryShadow: "none",
      primaryColor: "var(--color-on-accent)",
      fontWeight: 650,
    },
    Card: { bodyPadding: 0 },
    Segmented: {
      trackBg: "var(--work-inset)",
      trackPadding: 3,
      itemColor: "var(--color-muted)",
      itemHoverBg: "var(--color-track)",
      itemHoverColor: "var(--color-text)",
      itemSelectedBg: "var(--color-accent)",
      itemSelectedColor: "var(--color-on-accent)",
    },
    Select: {
      colorBgContainer: "var(--work-surface)",
      colorBorder: "var(--work-border)",
      optionHeight: 44,
      optionActiveBg: "var(--color-track)",
      optionSelectedBg: "var(--color-track)",
      optionSelectedColor: "var(--color-accent-hover)",
      controlItemBgActiveHover: "color-mix(in srgb, var(--color-accent) 18%, var(--color-surface-raised))",
    },
  },
};

const projectViews = [
  {
    value: "grid" as const,
    label: <>
      <span className={styles.listLabel}><ActionIcon name="indexing" /> List</span>
      <span className={styles.gridLabel}><ActionIcon name="grid" /> Grid</span>
    </>,
  },
  { value: "gallery" as const, label: <span className={styles.viewLabel}><ActionIcon name="gallery" /> Gallery</span> },
];

function ProjectCover({ project, detail = false, thumbnail = false, decorative = false, poster = false, scrollMotion = false }: {
  project: ProjectPreview;
  detail?: boolean;
  thumbnail?: boolean;
  decorative?: boolean;
  poster?: boolean;
  scrollMotion?: boolean;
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
      data-scroll-media={scrollMotion || undefined}
      style={poster && preview !== path ? { backgroundImage: `url("${preview}")` } : undefined}
    >
      {detail && preview !== path ? (
        <picture>
          <source media="(width < 43rem)" srcSet={preview} />
          {image}
        </picture>
      ) : image}
      {local && !thumbnail && !decorative && <span className={styles.previewLabel}>Local source preview</span>}
    </span>
  );
}

function ProjectActions({ project, inCard = false }: { project: ProjectPreview; inCard?: boolean }) {
  return (
    <div className={styles.projectActions}>
      <Button
        type="primary"
        className={inCard ? `${styles.projectCaseLink} ${styles.cardLink}` : styles.projectCaseLink}
        href={project.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${project.name} case study (opens in a new tab)`}
        icon={<ActionIcon name="external" />}
        iconPlacement="end"
      >
        Case study
      </Button>
      {project.productionUrl && (
        <Button
          type="link"
          className={styles.projectSiteLink}
          href={project.productionUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.name} live site (opens in a new tab)`}
          icon={<ActionIcon name="external" />}
          iconPlacement="end"
        >
          Live site
        </Button>
      )}
    </div>
  );
}

function ProjectContribution({ contribution }: { contribution: ProjectPreview["contribution"] }) {
  if (!contribution) return null;

  return (
    <dl className={styles.projectFacts}>
      <dt>My contribution</dt>
      <dd>{contribution}</dd>
    </dl>
  );
}

function ProjectCards({ projects }: { projects: readonly ProjectPreview[] }) {
  return (
    <div className={styles.projectCards} data-view="grid">
      <ul className={styles.projectGrid} role="list">
        {projects.map((project, position) => (
          <li key={project.id}>
            <Card
              className={styles.projectCard}
              classNames={{ body: styles.cardShell }}
              data-reveal="card"
              data-reveal-order={position}
            >
              <article className={styles.cardArticle}>
                <ProjectCover project={project} scrollMotion />
                <div className={styles.projectCardBody} data-reveal="copy">
                  <p className={styles.projectType}>{project.category}</p>
                  <h3>{project.name}</h3>
                  {(project.company || project.client || project.skills.length > 0) && (
                    <div className={styles.projectMeta}>
                      {(project.company || project.client) && (
                        <p className={styles.affiliation}>{project.company ?? project.client}</p>
                      )}
                      <SkillList skills={project.skills} variant="icons" />
                    </div>
                  )}
                  <p className={styles.projectDescription}>{project.description}</p>
                  <ProjectContribution contribution={project.contribution} />
                  <ProjectActions project={project} inCard />
                </div>
              </article>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Gallery({ projects }: { projects: readonly ProjectPreview[] }) {
  const [{ index, previous }, setSelection] = useState<{ index: number; previous: number | null }>({ index: 0, previous: null });
  const [announcement, setAnnouncement] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const swipe = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const active = projects[index];
  const outgoing = previous === null ? undefined : projects[previous];
  const hasCovers = projects.some(({ cover }) => cover);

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
    const direction = index > previous ? 1 : -1;

    function stopWhenHidden() {
      if (document.hidden || !preference.matches) context?.revert();
    }

    void loadGsap().then((engine) => {
      if (!engine || stopped || !preference.matches || document.hidden) return;
      const bounds = gallery.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;

      context = engine.gsap.context(() => {
        const incoming = gallery.querySelector("[data-gallery-incoming]");
        const oldCover = gallery.querySelector("[data-gallery-outgoing]");
        const caption = gallery.querySelector("[data-gallery-active]");
        const pieces = caption?.querySelectorAll("[data-gallery-text]");

        const transition = engine.gsap.timeline({ defaults: { ease: "power3.out" } });
        if (incoming) {
          transition.fromTo(incoming, {
            xPercent: direction * 22,
            scale: 1.04,
            opacity: .2,
          }, { xPercent: 0, scale: 1, opacity: 1, duration: .52, clearProps: "transform,opacity" }, 0);
        }
        if (oldCover) {
          transition.fromTo(oldCover, { xPercent: 0, opacity: 1 }, {
            xPercent: direction * -13, opacity: 0, duration: .45,
          }, 0);
        }
        if (pieces?.length) {
          transition.fromTo(pieces, { y: 16, opacity: .26 }, {
            y: 0, opacity: 1, duration: .42, stagger: .05, clearProps: "transform,opacity",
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
  }, [index, previous]);

  if (!active) return null;

  function selectProject(next: number) {
    const project = projects[next];
    if (!project || next === index) return;
    setSelection({ index: next, previous: index });
    setAnnouncement(`Project ${next + 1} of ${projects.length}, ${project.name}`);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    if (!start || start.pointerId !== event.pointerId) return;
    swipe.current = null;

    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) < 45 || Math.abs(x) <= Math.abs(y)) return;
    selectProject(index + (x < 0 ? 1 : -1));
  }

  return (
    <Card ref={stage} className={styles.gallery} data-view="gallery" data-reveal="card">
      <div className={styles.spotlight}>
        {projects.length > 1 && (
          <div className={styles.galleryRail}>
            <div className={styles.railHeading}>
              <div className={styles.galleryPosition}>
                <p>Project <strong>{index + 1}</strong> of {projects.length}</p>
                <div className={styles.sliderProgress} aria-hidden="true">
                  <span style={{ transform: `scaleX(${(index + 1) / projects.length})` }} />
                </div>
                <span className="sr-only" aria-live="polite">{announcement}</span>
              </div>
              <a className={styles.gallerySkip} href="#skills" aria-label="Continue to Skills">Skills <ActionIcon name="chevron" /></a>
              <div className={styles.sliderButtons}>
                <Button size="large" icon={<ActionIcon name="left" />} onClick={() => selectProject(index - 1)} disabled={index === 0} aria-label="Previous project" aria-controls="project-preview" />
                <Button size="large" type="primary" icon={<ActionIcon name="right" />} onClick={() => selectProject(index + 1)} disabled={index === projects.length - 1} aria-label="Next project" aria-controls="project-preview" />
              </div>
            </div>
            <ul className={styles.projectRail} ref={rail} aria-label="Project previews" role="list">
              {projects.map((project, position) => (
                <li key={project.id}>
                  <Button
                    className={styles.railChoice}
                    aria-pressed={position === index}
                    aria-controls="project-preview"
                    onClick={() => selectProject(position)}
                  >
                    <ProjectCover project={project} thumbnail />
                    <span className={styles.railName}>{project.name}</span>
                  </Button>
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
                  <ProjectCover project={outgoing} detail decorative />
                </div>
              )}
              <div key={active.id} className={styles.galleryLayer} data-gallery-incoming>
                {active.cover ? <ProjectCover project={active} detail poster={previous !== null} /> : <p className={styles.missingCover}>Preview unavailable</p>}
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
                <h3 id={current ? "project-preview-title" : undefined} data-gallery-text>{project.name}</h3>
                {(project.company || project.client || project.skills.length > 0) && (
                  <div className={styles.galleryMeta} data-gallery-text>
                    {(project.company || project.client) && (
                      <p className={styles.affiliation}>{project.company ?? project.client}</p>
                    )}
                    {project.skills.length > 0 && (
                      <details className={styles.galleryStack} open={current ? undefined : false}>
                        <summary>Stack <ActionIcon name="chevron" /></summary>
                        <div className={styles.galleryStackPanel}><SkillList skills={project.skills} /></div>
                      </details>
                    )}
                  </div>
                )}
                <p className={styles.projectDescription} data-gallery-text>{project.description}</p>
                <ProjectContribution contribution={project.contribution} />
                <ProjectActions project={project} />
              </div>
            );
          })}
        </article>
      </div>
    </Card>
  );
}

export function ProjectBrowser({ projects, categories }: {
  projects: readonly ProjectPreview[];
  categories: readonly Category[];
}) {
  const [category, setCategory] = useState("all");
  const [view, setView] = useState<View>("gallery");
  const visibleProjects = category === "all" ? projects : projects.filter((project) => project.categoryId === category);
  const hasGalleryNavigation = view === "gallery" && visibleProjects.length > 1;

  return (
    <ConfigProvider theme={projectTheme} wave={{ disabled: true }}>
      <div
        className={styles.projectToolbar}
        data-filtered={category !== "all" || undefined}
        data-gallery-navigation={hasGalleryNavigation || undefined}
        data-motion-controls
      >
        <Select<string>
          className={styles.filter}
          classNames={{ popup: { root: styles.categoryPopup } }}
          styles={{ content: { opacity: 1 } }}
          aria-label="Project category"
          suffix={<ActionIcon name="chevron" className={styles.categoryArrow} />}
          getPopupContainer={(trigger) => trigger.parentElement ?? trigger}
          transitionName=""
          value={category}
          onChange={setCategory}
          options={[
            { value: "all", label: "All categories" },
            ...categories.map(({ id, label }) => ({ value: id, label })),
          ]}
          popupMatchSelectWidth={304}
          virtual={false}
          listHeight={352}
        />
        <p className={styles.projectCount} role="status">{visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"}</p>
        <Segmented<View>
          className={styles.viewSwitch}
          classNames={{ item: styles.viewOption }}
          aria-label="Project view"
          aria-controls="project-results"
          options={projectViews}
          value={view}
          onChange={setView}
        />
      </div>
      <div className={styles.projectResults} id="project-results">
        {view === "gallery"
          ? <Gallery projects={visibleProjects} key={category} />
          : <ProjectCards projects={visibleProjects} key={category} />}
      </div>
    </ConfigProvider>
  );
}
