"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ActionIcon, type ActionIconName } from "@/components/action-icon";
import { NewTabLink } from "@/components/new-tab-link";
import { ProjectSpotlight } from "@/components/project-spotlight";
import { usePanelEntrance } from "@/components/use-panel-entrance";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import type { ProjectPreview } from "@/lib/portfolio-work";
import styles from "@/styles/work-showcase.module.css";

type Category = { id: string; label: string };
const views = ["gallery", "grid", "list"] as const;
type View = (typeof views)[number];

const featureIcons: Record<string, ActionIconName[]> = {
  travel: ["website", "form", "dashboard"],
  marketplaces: ["image", "application", "access"],
  learning: ["education", "stack", "award"],
  realtime: ["bidirectional", "events", "image"],
  commerce: ["language", "indexing", "form"],
  dashboards: ["access", "events", "integration"],
  "landing-pages": ["website", "award", "link"],
  corporate: ["website", "indexing", "email"],
  forms: ["language", "validate", "spreadsheet"],
};

function ProjectCard({ project, locale }: { project: ProjectPreview; locale: Locale }) {
  const { name, cover, secondary, capabilities, categoryId } = project;
  const copy = labels[locale];
  return (
    <article className={styles.projectCard} data-project={project.id} data-reveal="card">
      <div className={styles.cardCopy} data-panel-piece>
        <p className={styles.cardType}>{project.category}</p>
        <h3><bdi>{name}</bdi></h3>
        <p className={styles.cardDescription}>{project.description}</p>
        <ul className={styles.features} role="list">
          {capabilities.slice(0, 3).map((feature, i) => (
            <li key={feature}>
              <span><i data-feature /><ActionIcon name={featureIcons[categoryId]?.[i] ?? "validate"} /></span>
              {feature}
            </li>
          ))}
        </ul>
      </div>
      {cover && (
        <div className={styles.cardArt} data-reveal="project">
          {secondary && (
            <div className={styles.secondScreen} data-screen>
              <div className={styles.frame} data-frame>
                <Image src={secondary} alt="" fill unoptimized loading="lazy" />
              </div>
            </div>
          )}
          <div className={styles.screen} data-screen>
            <div className={styles.frame} data-frame>
              <Image src={cover.preview} alt={cover.caption} fill unoptimized loading="lazy" />
            </div>
          </div>
        </div>
      )}
      <div className={styles.cardLinks}>
        <NewTabLink locale={locale} className={styles.cardLink} href={project.href} aria-label={copy.projects.caseStudyLabel(name)}>
          {copy.projects.caseStudy} <span><ActionIcon name="right" size={21} /></span>
        </NewTabLink>
        {project.productionUrl && (
          <NewTabLink locale={locale} className={styles.liveLink} href={project.productionUrl} aria-label={copy.projects.liveSiteLabel(name)}>
            {copy.liveSite} <ActionIcon name="external" />
          </NewTabLink>
        )}
      </div>
    </article>
  );
}

function ProjectRow({ project, index, locale }: { project: ProjectPreview; index: number; locale: Locale }) {
  const { name, category, href, cover, skills } = project;
  const copy = labels[locale].projects;
  return (
    <li data-panel-piece>
      <NewTabLink locale={locale} href={href} className={styles.row} aria-label={copy.caseStudyLabel(name)}>
        <span className={styles.rowNumber}>{String(index + 1).padStart(2, "0")}</span>
        <span className={styles.thumbnail}>
          {cover && <Image src={cover.preview} alt="" fill unoptimized loading="lazy" />}
        </span>
        <span className={styles.rowName}>
          <strong><bdi>{name}</bdi></strong>
          <span>{category}</span>
        </span>
        <span className={styles.rowTools}>
          {skills.map((skill) => <bdi key={skill} lang="en">{skill}</bdi>)}
        </span>
        <span className={styles.rowAction}>
          <ActionIcon name="external" size={24} />
        </span>
      </NewTabLink>
    </li>
  );
}

export function ProjectBrowser({ projects, categories, locale }: {
  projects: readonly ProjectPreview[];
  categories: readonly Category[];
  locale: Locale;
}) {
  const [category, setCategory] = useState("all");
  const [view, setView] = useState<View>("gallery");
  const copy = labels[locale].projects;
  const filtered = category === "all" ? projects : projects.filter((project) => project.categoryId === category);
  const results = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  usePanelEntrance(results, `${category}-${view}`, .22, marker);
  const chapterCount = view === "gallery" ? Math.min(4, filtered.length) : 0;
  const cards = filtered.slice(chapterCount);

  return (
    <>
      <div className={styles.projectToolbar}>
        <div className={styles.filter}>
          <select aria-label={copy.categories} value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">{copy.allCategories}</option>
            {categories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
          <ActionIcon name="chevron" className={styles.categoryArrow} />
        </div>
        <p className={styles.projectCount} role="status">{copy.count(filtered.length)}</p>
        <div role="group" className={styles.viewSwitch} aria-label={copy.view} data-motion-controls>
          {views.map((mode) => (
            <button key={mode} type="button" aria-pressed={view === mode} aria-controls="project-results" onClick={() => setView(mode)}>
              <span className={styles.marker} ref={view === mode ? marker : undefined} />
              <ActionIcon name={mode} /> {copy[mode]}
            </button>
          ))}
        </div>
        <a href="#skills" className={styles.skip} aria-label={copy.continueToSkills}>
          {labels[locale].nav.skills} <ActionIcon name="down" />
        </a>
      </div>
      <div className={styles.projectResults} id="project-results" ref={results} data-view={view}>
        {chapterCount > 0 && (
          <ProjectSpotlight key={`gallery-${category}`} projects={filtered.slice(0, chapterCount)} locale={locale} hasMore={cards.length > 0} />
        )}
        {view === "list" ? (
          <ol className={styles.rows} role="list">
            {filtered.map((project, index) => <ProjectRow key={project.id} project={project} index={index} locale={locale} />)}
          </ol>
        ) : cards.length > 0 && (
          <div className={styles.projectGrid} id="project-grid" tabIndex={-1} key={category}>
            {cards.map((project) => <ProjectCard key={project.id} project={project} locale={locale} />)}
          </div>
        )}
      </div>
    </>
  );
}
