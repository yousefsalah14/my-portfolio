import Image from "next/image";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import social from "@data/social-links.json";
import { ActionIcon, type ActionIconName } from "@/components/action-icon";
import { NewTabLink } from "@/components/new-tab-link";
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

const moreLinks: ContactLink[] = [
  ...social.items
    .filter(({ id }) => !directLinks.some((link) => link.id === id))
    .map<ContactLink>(({ id, label, url }) => ({
      id,
      label,
      url,
      icon: id === "github" || id === "linkedin" ? id : "link",
    })),
  { id: "phone", label: "Call me", url: profile.contacts.phone_url, icon: "phone" },
  { id: "cv", label: "Download CV", url: profile.cv.pdf, icon: "download", download: true },
];

export function ContactSection() {
  return (
    <section id="contact" className={`container ${styles.section}`} aria-labelledby="contact-title" tabIndex={-1}>
      <div className={styles.panel}>
        <div className={styles.introduction}>
          <p className={styles.eyebrow}>Contact</p>
          <h2 id="contact-title" className={styles.title}>Let’s talk<span>.</span></h2>
          <p className={styles.intro}>Have a project or a role in mind? I’d like to hear from you.</p>
        </div>

        <div className={styles.stage} aria-hidden="true">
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
          <ul className={styles.methods} aria-label="Preferred contact methods" role="list">
            {directLinks.map(({ id, detail }) => {
              const link = social.items.find((item) => item.id === id);
              if (!link) return null;

              const external = link.url.startsWith("https://");
              const Link = external ? NewTabLink : "a";
              return (
                <li key={id}>
                  <Link href={link.url} className={styles.method} data-method={id}>
                    <span className={styles.methodIcon}><ActionIcon name={id} /></span>
                    <span className={styles.methodLabel}>{link.label}</span>
                    <span className={styles.methodDetail}>{detail}</span>
                    <ActionIcon name={external ? "external" : "right"} size={22} className={styles.methodArrow} />
                  </Link>
                </li>
              );
            })}
          </ul>

          <ul className={styles.moreLinks} aria-label="More ways to connect" role="list">
            {moreLinks.map(({ id, label, url, icon, download }) => {
              const external = url.startsWith("https://");
              const Link = external ? NewTabLink : "a";
              return (
                <li key={id}>
                  <Link href={url} className={styles.moreLink} download={download}>
                    <ActionIcon name={icon} />
                    <span>{label}</span>
                    {external && <ActionIcon name="external" size={15} className={styles.moreArrow} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
