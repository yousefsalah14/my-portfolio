import arabic from "@data/arabic.json";
import services from "@data/services.json";
import { ActionIcon, type ActionIconName } from "@/components/action-icon";
import { SectionHeading } from "@/components/section-heading";
import { SkillList } from "@/components/skill-list";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import { describeSkills } from "@/lib/portfolio-work";
import styles from "@/styles/services.module.css";

const serviceIcons: Record<string, ActionIconName> = {
  "web-applications": "application",
  "websites-and-landings": "website",
  "dashboards-and-workflows": "dashboard",
  "apis-and-integrations": "integration",
  "production-and-maintenance": "server",
};

const serviceFlow: Record<string, ActionIconName[]> = {
  "web-applications": ["application", "server", "database"],
  "websites-and-landings": ["website", "responsive", "form"],
  "dashboards-and-workflows": ["database", "access", "dashboard"],
  "apis-and-integrations": ["integration", "server", "events"],
  "production-and-maintenance": ["application", "testing", "launch"],
};

const arabicServices: Record<string, Pick<(typeof services.items)[number], "title" | "summary" | "deliverables">> = arabic.services.items;

export function ServicesSection({ locale }: { locale: Locale }) {
  const copy = locale === "ar" ? arabic.services : services;

  return (
    <section className={`container ${styles.section}`} id="services" aria-labelledby="services-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <div className={styles.intro}>
        <SectionHeading id="services-title">{copy.label}</SectionHeading>
        <p className={styles.description} data-reveal="copy">{copy.intro}</p>
        <a className={styles.contact} href="#contact">{labels[locale].services.discuss} <ActionIcon name="right" /></a>
      </div>
      <ul className={styles.serviceList} role="list">
        {services.items.map((service, index) => {
          const text = (locale === "ar" && arabicServices[service.id]) || service;
          return (
            <li key={service.id} data-reveal="card" data-reveal-order={index}>
              <details className={styles.service} name="portfolio-services" open={index === 0}>
                <summary className={styles.summary}>
                  <span className={styles.serviceIcon}><ActionIcon name={serviceIcons[service.id] ?? "application"} /></span>
                  <span>{text.title}</span>
                  <span className={styles.indicator} aria-hidden="true" />
                </summary>
                <div className={styles.body}>
                  <div className={styles.scope}>
                    <p>{text.summary}</p>
                    <ul className={styles.deliverables} role="list">
                      {text.deliverables.map((deliverable) => <li key={deliverable}>{deliverable}</li>)}
                    </ul>
                  </div>
                  <div className={styles.technology}>
                    <div className={styles.flow} aria-hidden="true">
                      {serviceFlow[service.id]?.map((icon) => (
                        <span key={icon}><ActionIcon name={icon} size={26} /></span>
                      ))}
                    </div>
                    <SkillList locale={locale} skills={describeSkills(service.skills)} variant="service" />
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
