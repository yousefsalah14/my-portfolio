import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import profile from "@data/profile.json";
import { ActionIcon } from "@/components/action-icon";
import { MediaGallery } from "@/components/media-gallery";
import { NewTabLink } from "@/components/new-tab-link";
import { SkillList } from "@/components/skill-list";
import { site } from "@/config/site";
import { describeSkills, featuredProjects, projectCover, projectPath } from "@/lib/portfolio-work";
import styles from "@/styles/work-showcase.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return featuredProjects.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = featuredProjects.find(({ id }) => id === slug);
  if (!project) notFound();

  const url = site.url && new URL(projectPath(project.id), site.url);
  return {
    title: `${project.name} case study`,
    description: project.description,
    alternates: url ? { canonical: url } : undefined,
  };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const index = featuredProjects.findIndex(({ id }) => id === slug);
  const project = featuredProjects[index];
  if (!project) notFound();

  const cover = projectCover(project);
  const screenshots = cover ? [cover, ...project.screenshots.filter(({ path }) => path !== cover.path)] : [];
  const next = featuredProjects[index + 1] ?? featuredProjects[0];
  const publicSource = project.repositories.find(({ visibility }) => visibility === "public");
  const inquiry = new URL(profile.contacts.email_url);
  const subject = `Project inquiry inspired by ${project.name.replace(/[\r\n]+/g, " ")}`;
  const body = [
    `Hi ${profile.display_name},`,
    "",
    `I saw ${project.name} in your portfolio and would like to discuss a similar project.`,
    "",
    "What I’d like to build",
    "",
    "Who will use it and what they need to do",
    "",
    "When I’d like to launch",
    "",
    "Thanks,",
  ].join("\r\n");
  inquiry.search = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <main className={`container ${styles.caseStudy}`} id="main-content" tabIndex={-1}>
      <Link className={styles.backLink} href="/#projects" prefetch={false}>
        <ActionIcon name="left" /> Back to projects
      </Link>
      <header className={styles.caseHeading}>
        <p className={styles.projectType}>{project.category}</p>
        <h1>{project.name}</h1>
      </header>

      <div className={styles.caseLayout}>
        {screenshots.length > 0 && <MediaGallery images={screenshots} label={`${project.name} screenshots`} eager />}
        <div className={styles.caseSummary}>
          <p className={styles.caseDescription}>{project.description}</p>
          <div className={styles.projectActions}>
            {project.production_url && (
              <NewTabLink className={styles.primaryLink} href={project.production_url}>Live site <ActionIcon name="external" /></NewTabLink>
            )}
            {publicSource && (
              <NewTabLink className={styles.siteLink} href={publicSource.url}>Public source <ActionIcon name="external" /></NewTabLink>
            )}
          </div>
          {project.production_note && <p className={styles.caseNote}>{project.production_note}</p>}
          {(project.company || project.client) && (
            <dl className={styles.projectFacts}>
              {project.company && <div><dt>Company</dt><dd>{project.company}</dd></div>}
              {project.client && project.client !== project.company && <div><dt>Client</dt><dd>{project.client}</dd></div>}
            </dl>
          )}
          {project.contribution && (
            <section className={styles.caseContribution}>
              <h2>My contribution</h2>
              <p>{project.contribution}</p>
            </section>
          )}
        </div>
      </div>

      <div className={styles.caseDetails}>
        {project.capabilities.length > 0 && (
          <section>
            <h2>Project features</h2>
            <ul className={styles.deliverables}>
              {project.capabilities.map((capability) => <li key={capability}>{capability}</li>)}
            </ul>
          </section>
        )}
        {project.skills.length > 0 && (
          <section>
            <h2>Skills and tools</h2>
            <SkillList skills={describeSkills(project.skills)} />
          </section>
        )}
      </div>
      <div className={styles.caseInquiry}>
        <a className={`${styles.primaryLink} ${styles.caseInquiryLink}`} href={inquiry.href} aria-describedby="project-inquiry-note">
          <ActionIcon name="email" /> Build something like this
        </a>
        <p id="project-inquiry-note">Opens a draft in your email app.</p>
      </div>
      {next.id !== project.id && (
        <nav aria-label="Case study navigation" className={styles.caseNext}>
          <Link href={projectPath(next.id)} prefetch={false}>
            <div><span>Next project</span><strong>{next.name}</strong></div>
            <ActionIcon name="right" />
          </Link>
        </nav>
      )}
    </main>
  );
}
