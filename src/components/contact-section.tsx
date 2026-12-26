import Image from "next/image";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import social from "@data/social-links.json";
import { ActionIcon, type ActionIconName } from "@/components/action-icon";
import { CopyEmail } from "@/components/copy-email";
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
      .map<ContactLink>(({ id, label, url }) => ({ id, label, url, icon: id === "linkedin" ? id : "link" })),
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
          <svg className={styles.flight} viewBox="0 0 160 190" fill="none" aria-hidden="true">
            <path d="M-5 182Q40 166 65 130C93 91 33 91 38 119S101 105 111 56"
              stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
            <g data-reveal="flight" shapeRendering="crispEdges">
              <path fill="#70f8d7" d="M74 37h8v-4h9v-4h9v-4h9v-4h9v-4h9v-4h9V9h9v10h-3v11h-3v11h-3v11h-3v10h-4v10h-6v-5h-7v-5h-7v-5h-8v9h-6v-9h-3V46h-9v-4h-9z" />
              <path fill="#288c86" d="M92 46h6v-4h6v-4h6v-4h6v-4h6v-4h7v4h-4v4h-4v4h-4v4h-4v4h-4v5h-8v6h-6V46z" />
              <path fill="#eeffed" d="M74 37h8v-4h9v-4h9v-4h9v-4h9v-4h9v-4h9V9h9v4h-7v4h-9v4h-8v4h-7v4h-7v4h-7v4h-7v5H74zM25 56h4v-5h4v5h5v4h-5v5h-4v-5h-4zM127 121h4v-5h4v5h5v4h-5v5h-4v-5h-4z" />
            </g>
          </svg>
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
            <li><CopyEmail locale={locale} email={profile.contacts.email} /></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
