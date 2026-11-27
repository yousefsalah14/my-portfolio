import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ProjectBrowser } from "@/components/project-browser";
import { SectionHeading } from "@/components/section-heading";
import { featuredCategories, featuredProjects, projectPreview } from "@/lib/portfolio-work";
import styles from "@/styles/work-showcase.module.css";

export function ProjectsSection() {
  return (
    <section className={`container ${styles.section}`} id="projects" aria-labelledby="projects-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <SectionHeading className={styles.sectionTitle} id="projects-title">Selected Work</SectionHeading>
      <AntdRegistry layer>
        <ProjectBrowser projects={featuredProjects.map(projectPreview)} categories={featuredCategories} />
      </AntdRegistry>
    </section>
  );
}
