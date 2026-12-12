import Image from "next/image";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import social from "@data/social-links.json";
import { ActionIcon, type ActionIconName } from "@/components/action-icon";
import { NewTabLink } from "@/components/new-tab-link";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/contact.module.css";

type ContactLink = {
  id: string;
  label: string;
  url: string;
  icon: ActionIconName;
  download?: boolean;
};

const directLinks = [
  { id: "email", detail: profile.contacts.email },
  { id: "whatsapp", detail: profile.contacts.phone },
] as const;

export function ContactSection({ locale }: { locale: Locale }) {
  const copy = labels[locale];
  const moreLinks: ContactLink[] = [
    ...social.items
      .filter(({ id }) => !directLinks.some((link) => link.id === id))
      .map<ContactLink>(({ id, label, url }) => ({ id, label, url, icon: id === "github" || id === "linkedin" ? id : "link" })),
    { id: "phone", label: copy.contact.call, url: profile.contacts.phone_url, icon: "phone" },
    { id: "cv", label: copy.downloadCv, url: profile.cv.pdf, icon: "download", download: true },
  ];

  return (
    <section id="contact" data-scroll-section className={`container ${styles.section}`} aria-labelledby="contact-title" tabIndex={-1}>
      <span data-section-rule aria-hidden="true" />
      <div className={styles.panel}>
        <div className={styles.introduction} data-reveal="copy">
          <p className={styles.eyebrow}>{copy.nav.contact}</p>
          <h2 id="contact-title" className={styles.title}>{copy.contact.title}<span>.</span></h2>
          <p className={styles.intro}>{copy.contact.intro}</p>
        </div>

        <div className={styles.stage} data-scroll-media aria-hidden="true">
          <div className={styles.orbits} />
          <Image
            className={styles.portrait}
            src={context.design_direction.character.contact}
            alt=""
            width={720}
            height={1126}
            loading="lazy"
            unoptimized
          />
        </div>

        <div className={styles.links}>
          <ul className={styles.methods} aria-label={copy.contact.preferredMethods} role="list">
            {directLinks.map(({ id, detail }) => {
              const link = social.items.find((item) => item.id === id);
              if (!link) return null;

              const external = link.url.startsWith("https://");
              const linkProps = { href: link.url, className: styles.method, "data-method": id };
              const content = (
                <>
                  <span className={styles.methodIcon}><ActionIcon name={id} /></span>
                  <span className={styles.methodLabel}>{id === "email" ? copy.contact.email : <bdi lang="en">{link.label}</bdi>}</span>
                  <span className={styles.methodDetail}><bdi dir="ltr">{detail}</bdi></span>
                  <ActionIcon name={external ? "external" : "right"} size={22} className={styles.methodArrow} />
                </>
              );
              return (
                <li key={id}>
                  {external ? <NewTabLink locale={locale} {...linkProps}>{content}</NewTabLink> : <a {...linkProps}>{content}</a>}
                </li>
              );
            })}
          </ul>

          <ul className={styles.moreLinks} aria-label={copy.contact.moreMethods} role="list">
            {moreLinks.map(({ id, label, url, icon, download }) => {
              const external = url.startsWith("https://");
              const content = (
                <>
                  <ActionIcon name={icon} />
                  <span>{label}</span>
                  {external && <ActionIcon name="external" size={15} className={styles.moreArrow} />}
                </>
              );
              return (
                <li key={id}>
                  {external
                    ? <NewTabLink locale={locale} href={url} className={styles.moreLink}>{content}</NewTabLink>
                    : <a href={url} className={styles.moreLink} download={download}>{content}</a>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
