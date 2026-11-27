import type { Metadata } from "next";
import { Fragment } from "react";
import profile from "@data/profile.json";
import context from "@data/portfolio-context.json";
import social from "@data/social-links.json";
import { AboutWork } from "@/components/about-work";
import { ActionIcon } from "@/components/action-icon";
import { NewTabLink } from "@/components/new-tab-link";
import { PageOpening } from "@/components/page-opening";
import { PixelGreeting } from "@/components/pixel-greeting";
import { PortfolioMotion } from "@/components/portfolio-motion";
import { ProjectsSection } from "@/components/projects-section";
import { ServicesSection } from "@/components/services-section";
import { SkillsSection } from "@/components/skills-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { site } from "@/config/site";
import { featuredProjects, projectPath } from "@/lib/portfolio-work";
import { metadata as sharedMetadata } from "@/lib/seo";
import styles from "@/styles/portfolio.module.css";

export const metadata: Metadata = site.url
  ? {
      alternates: { canonical: site.url },
      openGraph: { ...sharedMetadata.openGraph, url: site.url },
    }
  : {};

export default function Home() {
  const { greeting } = context.design_direction.character;
  const guideProject = featuredProjects.find(({ id }) => id === context.experience_update.featured_project_id);
  const whatsapp = social.items.find(({ id }) => id === "whatsapp");

  return (
    <>
      <PortfolioMotion />
      <PageOpening />

      <main id="main-content" className={styles.main} tabIndex={-1} data-portfolio-home>
        <div className={styles.heroFrame}>
          <div className={styles.circuit} aria-hidden="true" />
          <section className={`container ${styles.hero}`} id="hero" aria-labelledby="hero-title" tabIndex={-1}>
            <h1 className={styles.title} id="hero-title">
              <span className={styles.titleText} data-hero-wordmark>
                {profile.display_name.split(" ").map((word, index) => (
                  <Fragment key={word}>{index > 0 && " "}<span>{word}</span></Fragment>
                ))}
              </span>
            </h1>

            <div className={styles.intro}>
              <p className={styles.role}>{profile.title}</p>
              <p className={styles.headline}>{profile.headline}</p>
            </div>

            <PixelGreeting
              {...greeting}
              projectHref={guideProject ? projectPath(guideProject.id) : "#projects"}
              cvHref={profile.cv.pdf}
            />

            <div className={styles.info}>
              <dl className={styles.details}>
                <div>
                  <dt>Based in</dt>
                  <dd>{profile.location.city}, {profile.location.country}</dd>
                </div>
                <div>
                  <dt>Currently at</dt>
                  <dd>{profile.current_company.name}</dd>
                </div>
              </dl>
              <div className={styles.actions}>
                {whatsapp && (
                  <NewTabLink className={styles.whatsappLink} href={whatsapp.url} aria-label="Contact Yousef on WhatsApp">
                    {whatsapp.label} <ActionIcon name="external" />
                  </NewTabLink>
                )}
                <a className={styles.downloadLink} href={profile.cv.pdf} download>
                  Download CV <ActionIcon name="download" />
                </a>
              </div>
            </div>
          </section>
        </div>
        <AboutWork />
        <ServicesSection />
        <ProjectsSection />
        <SkillsSection />
        <TestimonialsSection />
      </main>
    </>
  );
}
