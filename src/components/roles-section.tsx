import { ActionIcon, type ActionIconName } from "@/components/action-icon";
import { SectionHeading } from "@/components/section-heading";
import type { Locale } from "@/lib/locale";
import { portfolioRoles } from "@/lib/portfolio-roles";
import styles from "@/styles/roles.module.css";

const icons: Record<string, ActionIconName> = {
  frontend: "website",
  backend: "server",
  "full-stack": "stack",
  "forward-deployed": "integration",
  "competition-lead": "award",
  "coding-instructor": "application",
  "curriculum-designer": "education",
};

export function RolesSection({ locale }: { locale: Locale }) {
  const { heading, groups, contact } = portfolioRoles(locale);

  return (
    <section className={`container ${styles.section}`} id="roles" aria-labelledby="roles-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <SectionHeading id="roles-title" className={styles.title}>{heading}</SectionHeading>
      <div className={styles.groups}>
        {groups.map(({ id, label, items }) => (
          <div key={id} className={styles.group}>
            <h3 data-reveal="copy">{label}</h3>
            <ul role="list">
              {items.map(({ id, title, summary }, index) => (
                <li key={id} data-reveal="role" data-reveal-order={index}>
                  <ActionIcon name={icons[id] ?? "application"} size={24} className={styles.icon} />
                  <div>
                    <h4>{title}</h4>
                    <p>{summary}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <a className={styles.contact} href="#contact" data-reveal="copy">{contact} <ActionIcon name="right" /></a>
      </div>
    </section>
  );
}
