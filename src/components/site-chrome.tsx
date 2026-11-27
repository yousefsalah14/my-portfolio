import Image from "next/image";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import { ActionIcon } from "@/components/action-icon";
import { ContactSection } from "@/components/contact-section";
import { MobileNavigation } from "@/components/mobile-navigation";
import { visibleTestimonials } from "@/lib/portfolio-testimonials";
import styles from "@/styles/portfolio.module.css";

const navigation = context.navigation
  .filter(({ id }) => id !== "testimonials" || visibleTestimonials.length > 0)
  .map(({ id, label }) => ({ id, label }));

function Brand() {
  return (
    <a href="/#hero" className={styles.brand}>
      <span className={styles.brandMark}>
        <Image
          src={context.design_direction.character.avatar}
          alt=""
          width={160}
          height={160}
          unoptimized
        />
      </span>
      <span>{profile.display_name}</span>
    </a>
  );
}

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerInner}`}>
        <Brand />
        <nav className={styles.headerNav} aria-label="Main navigation">
          {navigation.map(({ id, label }) => (
            <a className={styles.navLink} key={id} href={`/#${id}`}>{label}</a>
          ))}
        </nav>
        <div className={styles.headerActions}>
          <MobileNavigation links={navigation} />
          <a className={styles.cvLink} href={profile.cv.pdf} download aria-label="Download CV as a PDF">
            <span><span className={styles.cvVerb}>Download </span>CV</span>
            <ActionIcon name="download" />
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <ContactSection />
      <div className={`container ${styles.footerInner}`}>
        <div className={styles.footerIdentity}>
          <Brand />
          <p>{profile.title}</p>
        </div>
        <nav className={styles.footerNav} aria-label="Explore the portfolio">
          {navigation.filter(({ id }) => id !== "contact").map(({ id, label }) => (
            <a className={styles.navLink} key={id} href={`/#${id}`}>{label}</a>
          ))}
        </nav>
        <div className={styles.footerBottom}>
          <p className={styles.copyright}>© {new Date().getFullYear()} {profile.display_name}</p>
          <a className={styles.navLink} href="#top" aria-label="Back to top">
            Top <ActionIcon name="up" />
          </a>
        </div>
      </div>
    </footer>
  );
}
