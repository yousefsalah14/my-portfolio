import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionIcon } from "@/components/action-icon";
import { MediaGallery } from "@/components/media-gallery";
import { NewTabLink } from "@/components/new-tab-link";
import { SearchDescription } from "@/components/search-description";
import { SiteFrame } from "@/components/site-chrome";
import { SkillList } from "@/components/skill-list";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";
import { describeSkills, featuredProjects, localizeProject, projectCover } from "@/lib/portfolio-work";
import { caseStudyJsonLd, portfolioMetadata, serializeJsonLd } from "@/lib/seo";
import styles from "@/styles/work-showcase.module.css";

export type CaseStudyParams = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return featuredProjects.map(({ id }) => ({ slug: id }));
}

export function caseStudyMetadata(locale: Locale, slug: string) {
  const record = featuredProjects.find(({ id }) => id === slug);
  if (!record) notFound();
  const project = localizeProject(record, locale);
  return portfolioMetadata(locale, { ...project, cover: projectCover(project) });
}

export function CaseStudy({ locale, slug }: { locale: Locale; slug: string }) {
  const copy = labels[locale];
  const profile = portfolioProfile(locale);
  const index = featuredProjects.findIndex(({ id }) => id === slug);
  if (index === -1) notFound();

  const project = localizeProject(featuredProjects[index], locale);
  const cover = projectCover(project);
  const screenshots = cover ? [cover, ...project.screenshots.filter(({ path }) => path !== cover.path)] : [];
  const next = localizeProject(featuredProjects[index + 1] ?? featuredProjects[0], locale);
  const publicSource = project.repositories.find(({ visibility }) => visibility === "public");
  const inquiry = new URL(profile.contacts.email_url);
  const subject = copy.caseStudy.subject(project.name.replace(/[\r\n]+/g, " "));
  const body = copy.caseStudy.body(profile.localName, project.name).join("\r\n\r\n");
  inquiry.search = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <SiteFrame locale={locale} slug={slug}>
      <SearchDescription description={project.description} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(caseStudyJsonLd(locale, project)) }} />
      <main className={`container ${styles.caseStudy}`} id="main-content" tabIndex={-1}>
        <Link className={styles.backLink} href={`${portfolioPath(locale)}#projects`} prefetch={false}>
          <ActionIcon name="left" /> {copy.caseStudy.back}
        </Link>
        <header className={styles.caseHeading}>
          <p className={styles.projectType}>{project.category}</p>
          <h1><bdi>{project.name}</bdi></h1>
        </header>

        <div className={styles.caseLayout}>
          {screenshots.length > 0 && <MediaGallery locale={locale} images={screenshots} label={copy.caseStudy.screenshots(project.name)} eager />}
          <div className={styles.caseSummary}>
            <p className={styles.caseDescription}>{project.description}</p>
            <div className={styles.projectActions}>
              {project.production_url && (
                <NewTabLink locale={locale} className={styles.primaryLink} href={project.production_url}>{copy.liveSite} <ActionIcon name="external" /></NewTabLink>
              )}
              {publicSource && (
                <NewTabLink locale={locale} className={styles.siteLink} href={publicSource.url}>{copy.caseStudy.publicSource} <ActionIcon name="external" /></NewTabLink>
              )}
            </div>
            {project.production_note && <p className={styles.caseNote}>{project.production_note}</p>}
            {(project.company || project.client) && (
              <dl className={styles.projectFacts}>
                {project.company && <div><dt>{copy.company}</dt><dd><bdi>{project.company}</bdi></dd></div>}
                {project.client && project.client !== project.company && <div><dt>{copy.caseStudy.client}</dt><dd><bdi>{project.client}</bdi></dd></div>}
              </dl>
            )}
            {project.contribution && (
              <section className={styles.caseContribution}>
                <h2>{copy.contribution}</h2>
                <p>{project.contribution}</p>
              </section>
            )}
          </div>
        </div>

        <div className={styles.caseDetails}>
          {project.capabilities.length > 0 && (
            <section>
              <h2>{copy.caseStudy.features}</h2>
              <ul className={styles.deliverables}>
                {project.capabilities.map((capability) => <li key={capability}>{capability}</li>)}
              </ul>
            </section>
          )}
          {project.skills.length > 0 && (
            <section>
              <h2>{copy.caseStudy.skills}</h2>
              <SkillList locale={locale} skills={describeSkills(project.skills)} />
            </section>
          )}
        </div>
        <div className={styles.caseInquiry}>
          <a className={`${styles.primaryLink} ${styles.caseInquiryLink}`} href={inquiry.href} aria-describedby="project-inquiry-note">
            <ActionIcon name="email" /> {copy.caseStudy.inquiry}
          </a>
          <p id="project-inquiry-note">{copy.caseStudy.inquiryNote}</p>
        </div>
        {next.id !== project.id && (
          <nav aria-label={copy.caseStudy.navigation} className={styles.caseNext}>
            <Link href={portfolioPath(locale, next.id)} prefetch={false}>
              <div><span>{copy.projects.next}</span><strong><bdi>{next.name}</bdi></strong></div>
              <ActionIcon name="right" />
            </Link>
          </nav>
        )}
      </main>
    </SiteFrame>
  );
}
