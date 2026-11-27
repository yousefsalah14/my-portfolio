import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ProjectBrowser } from "@/components/project-browser";
import { SectionHeading } from "@/components/section-heading";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import { featuredProjects, projectCategories, projectPreview } from "@/lib/portfolio-work";
import styles from "@/styles/work-showcase.module.css";

export function ProjectsSection({ locale }: { locale: Locale }) {
  return (
    <section className={`container ${styles.section}`} id="projects" aria-labelledby="projects-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <SectionHeading className={styles.sectionTitle} id="projects-title">{labels[locale].projects.heading}</SectionHeading>
      <AntdRegistry layer>
        <ProjectBrowser locale={locale} projects={featuredProjects.map((project) => projectPreview(project, locale))} categories={projectCategories(locale)} />
      </AntdRegistry>
    </section>
  );
}
