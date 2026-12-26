import { Fragment } from "react";
import arabic from "@data/arabic.json";
import workflow from "@data/process.json";
import context from "@data/portfolio-context.json";
import social from "@data/social-links.json";
import { AboutWork } from "@/components/about-work";
import { ActionIcon } from "@/components/action-icon";
import { DriveLink } from "@/components/drive-link";
import { NewTabLink } from "@/components/new-tab-link";
import { PageOpening } from "@/components/page-opening";
import { PixelGreeting } from "@/components/pixel-greeting";
import { PortfolioMotion } from "@/components/portfolio-motion";
import { ProjectsSection } from "@/components/projects-section";
import { RolesSection } from "@/components/roles-section";
import { ServicesSection } from "@/components/services-section";
import { SiteFrame } from "@/components/site-chrome";
import { SkillsSection } from "@/components/skills-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { WorkProcess } from "@/components/work-process";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";
import { featuredProjects } from "@/lib/portfolio-work";
import { homepageJsonLd, serializeJsonLd } from "@/lib/seo";
import styles from "@/styles/portfolio.module.css";

export function PortfolioHome({ locale }: { locale: Locale }) {
  const copy = labels[locale];
  const profile = portfolioProfile(locale);
  const { greeting } = context.design_direction.character;
  const guideProject = featuredProjects.find(({ id }) => id === context.experience_update.featured_project_id);
  const whatsapp = social.items.find(({ id }) => id === "whatsapp");

  return (
    <SiteFrame locale={locale}>
      <link rel="preload" as="image" href={greeting.compactImage} media="(width < 43rem)" fetchPriority="high" />
      <link rel="preload" as="image" href={greeting.image} media="(width >= 43rem)" fetchPriority="high" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homepageJsonLd(locale)) }} />
      <PortfolioMotion />
      <PageOpening locale={locale} />

      <main id="main-content" className={styles.main} tabIndex={-1} data-portfolio-home>
        <div className={styles.heroFrame}>
          <div className={styles.circuit} aria-hidden="true" />
          <section className={`container ${styles.hero}`} id="hero" aria-labelledby="hero-title" tabIndex={-1}>
            <div className={styles.title}>
              <h1 id="hero-title" className={styles.titleText} lang="en" dir="ltr" data-hero-wordmark>
                {profile.display_name.split(" ").map((word, index) => (
                  <Fragment key={word}>{index > 0 && " "}<span>{word}</span></Fragment>
                ))}
              </h1>
            </div>

            <div className={styles.intro}>
              <p className={styles.role}><bdi>{profile.localTitle}</bdi></p>
              <p className={styles.headline}>{profile.headline}</p>
            </div>

            <PixelGreeting
              {...greeting}
              message={profile.greeting}
              locale={locale}
              projectHref={guideProject ? portfolioPath(locale, guideProject.id) : "#projects"}
              cvHref={profile.cv.pdf}
            />

            <div className={styles.info}>
              <dl className={styles.details}>
                <div>
                  <dt>{copy.home.basedIn}</dt>
                  <dd>{profile.location.city}{locale === "ar" ? "، " : ", "}{profile.location.country}</dd>
                </div>
                <div>
                  <dt>{copy.home.currentlyAt}</dt>
                  <dd><bdi lang="en">{profile.current_company.name}</bdi></dd>
                </div>
              </dl>
              <div className={styles.actions}>
                <a className={styles.projectsLink} href="#projects">
                  {copy.home.viewProjects} <ActionIcon name="down" />
                </a>
                <a className={styles.downloadLink} href={profile.cv.pdf} download>
                  {copy.downloadCv} <ActionIcon name="download" />
                </a>
                {whatsapp && (
                  <NewTabLink locale={locale} className={styles.whatsappLink} href={whatsapp.url} aria-label={copy.home.whatsapp}>
                    <bdi lang="en">{whatsapp.label}</bdi> <ActionIcon name="whatsapp" />
                  </NewTabLink>
                )}
                <DriveLink locale={locale} variant="hero" />
              </div>
            </div>
          </section>
        </div>
        <AboutWork locale={locale} />
        <RolesSection locale={locale} />
        <ServicesSection locale={locale} />
        <WorkProcess copy={locale === "ar" ? arabic.process : workflow} />
        <ProjectsSection locale={locale} />
        <SkillsSection locale={locale} />
        <TestimonialsSection locale={locale} />
      </main>
    </SiteFrame>
  );
}
