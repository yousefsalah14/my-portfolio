import services from "@data/services.json";
import { ActionIcon, type ActionIconName } from "@/components/action-icon";
import { SectionHeading } from "@/components/section-heading";
import { SkillList } from "@/components/skill-list";
import { describeSkills } from "@/lib/portfolio-work";
import styles from "@/styles/services.module.css";

const serviceIcons: Record<string, ActionIconName> = {
  "web-applications": "application",
  "websites-and-landings": "website",
  "dashboards-and-workflows": "dashboard",
  "apis-and-integrations": "integration",
  "production-and-maintenance": "server",
};

export function ServicesSection() {
  return (
    <section className={`container ${styles.section}`} id="services" aria-labelledby="services-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <div className={styles.intro}>
        <SectionHeading id="services-title">{services.label}</SectionHeading>
        <p className={styles.description} data-reveal="copy">{services.intro}</p>
        <a className={styles.contact} href="#contact">Discuss a project <ActionIcon name="right" /></a>
      </div>
      <ul className={styles.serviceList} role="list">
        {services.items.map((service, index) => (
          <li key={service.id} data-reveal="card" data-reveal-order={index}>
            <details className={styles.service} name="portfolio-services" open={index === 0}>
              <summary className={styles.summary}>
                <span className={styles.serviceIcon}><ActionIcon name={serviceIcons[service.id] ?? "application"} /></span>
                <span>{service.title}</span>
                <span className={styles.indicator} aria-hidden="true" />
              </summary>
              <div className={styles.body}>
                <div className={styles.scope}>
                  <p>{service.summary}</p>
                  <ul className={styles.deliverables} role="list">
                    {service.deliverables.map((deliverable) => <li key={deliverable}>{deliverable}</li>)}
                  </ul>
                </div>
                <div className={styles.technology}>
                  <SkillList skills={describeSkills(service.skills)} variant="service" />
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
