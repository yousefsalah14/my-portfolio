import Image from "next/image";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import { ActionIcon } from "@/components/action-icon";
import { ContactSection } from "@/components/contact-section";
import { DriveLink } from "@/components/drive-link";
import { MobileNavigation } from "@/components/mobile-navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";
import { visibleTestimonials } from "@/lib/portfolio-testimonials";
import styles from "@/styles/portfolio.module.css";

function navigation(locale: Locale) {
  const localized: Record<string, string> = labels[locale].nav;
  return context.navigation
    .filter(({ id }) => id !== "testimonials" || visibleTestimonials.length > 0)
    .map(({ id, label }) => ({ id, label: localized[id] ?? label, href: `${portfolioPath(locale)}#${id}` }));
}

function Brand({ locale }: { locale: Locale }) {
  return (
    <a href={`${portfolioPath(locale)}#hero`} className={styles.brand}>
      <span className={styles.brandMark}>
        <Image
          src={context.design_direction.character.avatar}
          alt=""
          width={160}
          height={160}
          unoptimized
        />
      </span>
      <bdi lang="en">{profile.display_name}</bdi>
    </a>
  );
}

function SiteHeader({ locale, slug }: { locale: Locale; slug?: string }) {
  const copy = labels[locale];
  const links = navigation(locale);
  const alternateLocale = locale === "ar" ? "en" : "ar";

  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerInner}`}>
        <Brand locale={locale} />
        <nav className={styles.headerNav} aria-label={copy.chrome.mainNav}>
          {links.map(({ id, label, href }) => (
            <a className={styles.navLink} key={id} href={href}>{label}</a>
          ))}
        </nav>
        <div className={styles.headerActions}>
          <a
            className={`${styles.headerControl} ${styles.languageLink}`}
            href={portfolioPath(alternateLocale, slug)}
            aria-label={alternateLocale === "ar" ? "العربية" : "English"}
            hrefLang={alternateLocale}
            lang={alternateLocale}
          >
            {alternateLocale === "ar" ? "العربية" : (
              <>
                <span className={styles.fullLanguage}>English</span>
                <span className={styles.shortLanguage}>EN</span>
              </>
            )}
          </a>
          <ThemeToggle label={copy.chrome.lightMode} />
          <MobileNavigation locale={locale} links={links} cvHref={profile.cv.pdf} />
          <a className={styles.cvLink} href={profile.cv.pdf} download aria-label={copy.chrome.cvLabel}>
            <span lang="en" dir="ltr">CV</span>
            <ActionIcon name="download" />
          </a>
        </div>
        {!slug && <DriveLink locale={locale} variant="shortcut" />}
      </div>
    </header>
  );
}

function SiteFooter({ locale }: { locale: Locale }) {
  const copy = labels[locale].chrome;
  return (
    <footer className={styles.footer}>
      <ContactSection locale={locale} />
      <div className={`container ${styles.footerInner}`}>
        <div className={styles.footerIdentity}>
          <Brand locale={locale} />
          <p><bdi>{portfolioProfile(locale).localTitle}</bdi></p>
        </div>
        <nav className={styles.footerNav} aria-label={copy.footerNav}>
          {navigation(locale).filter(({ id }) => id !== "contact").map(({ id, label, href }) => (
            <a className={styles.navLink} key={id} href={href}>{label}</a>
          ))}
        </nav>
        <div className={styles.footerBottom}>
          <p className={styles.copyright} lang="en" dir="ltr">© {new Date().getFullYear()} {profile.display_name}</p>
          <a className={styles.navLink} href="#top" aria-label={copy.backToTop}>
            {copy.top} <ActionIcon name="up" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export function SiteFrame({ locale, slug, children }: { locale: Locale; slug?: string; children: React.ReactNode }) {
  return (
    <div className={styles.site} id="top">
      <a className={styles.skipLink} href="#main-content">{labels[locale].chrome.skip}</a>
      <SiteHeader locale={locale} slug={slug} />
      {children}
      <SiteFooter locale={locale} />
    </div>
  );
}
