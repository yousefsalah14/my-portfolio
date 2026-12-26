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

function RoleBadge({ role }: { role: string }) {
  return (
    <span className={styles.badge} aria-hidden="true">
      <svg viewBox="0 0 48 48" shapeRendering="crispEdges">
        <path fill="var(--ink)" d="M14 3h20v3h6v5h4v23h-5v4h-5v4h-6v3h-8v-3h-6v-4H9v-4H4V11h4V6h6z" />
        <path fill="var(--edge)" d="M15 5h18v3h5v5h4v19h-5v4h-5v4h-6v3h-4v-3h-6v-4h-5v-4H6V13h4V8h5z" />
        <path fill="var(--ink)" d="M16 8h16v3h4v4h3v15h-4v4h-5v3h-4v2h-4v-2h-4v-3h-5v-4H9V15h3v-4h4z" />
        <path fill="white" d="M11 8h6v2h-5v2h-1v3h-2v-5h2zM1 2h2V0h2v2h2v2H5v2H3V4H1zM39 39h3v-3h2v3h3v2h-3v3h-2v-3h-3z" />
      </svg>
      <ActionIcon name={icons[role] ?? "application"} />
    </span>
  );
}

export function RolesSection({ locale }: { locale: Locale }) {
  const { heading, groups, contact } = portfolioRoles(locale);
  return (
    <section className={`container ${styles.section}`} id="roles" aria-labelledby="roles-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <SectionHeading id="roles-title" className={styles.title}>{heading}</SectionHeading>
      <div className={styles.groups}>
        {groups.map(({ id, label, items }) => (
          <ul key={id} role="list" className={styles.group} aria-label={label} data-group={id}>
            {items.map(({ id, title, summary }, index) => (
              <li key={id} className={styles.pass} data-role={id} data-reveal="card" data-reveal-order={index}>
                <div className={styles.header}>
                  <span>{label}</span>
                  <span dir="ltr" aria-hidden="true">0{index + 1} / 0{items.length}</span>
                </div>
                <div className={styles.identity}>
                  <RoleBadge role={id} />
                  <h3>{title}</h3>
                </div>
                <p>{summary}</p>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <a className={styles.contact} href="#contact">{contact} <ActionIcon name="right" /></a>
    </section>
  );
}
