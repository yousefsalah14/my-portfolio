import { SkillIcon } from "@/components/skill-icon";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import type { SkillDetails } from "@/lib/portfolio-work";
import styles from "@/styles/work-showcase.module.css";

const iconSizes = { compact: 32, service: 24, icons: 18 };

export function SkillList({ skills, locale, variant = "compact" }: {
  skills: readonly SkillDetails[];
  locale: Locale;
  variant?: keyof typeof iconSizes;
}) {
  if (!skills.length) return null;

  return (
    <ul className={styles.skillList} data-variant={variant} aria-label={labels[locale].nav.skills} role="list">
      {skills.map(({ id, name, icon }) => (
        <li key={name} title={variant === "icons" ? name : undefined}>
          <SkillIcon id={id} icon={icon} size={iconSizes[variant]} />
          <span lang="en" dir="ltr">{name}</span>
        </li>
      ))}
    </ul>
  );
}
