import arabic from "@data/arabic.json";
import categories from "@data/categories.json";
import context from "@data/portfolio-context.json";
import skills from "@data/skills.json";
import { SectionHeading } from "@/components/section-heading";
import { SkillExplorer } from "@/components/skill-explorer";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/skills.module.css";

const arabicCategories: Record<string, string> = arabic.skill_categories;
const arabicUses: Record<string, string> = arabic.skill_uses;

export function SkillsSection({ locale }: { locale: Locale }) {
  const tools = skills.items.map(({ id, name, category, icon, use }) => ({
    id, name, category, icon: icon?.path ?? null, description: locale === "ar" ? arabicUses[id] : use,
  }));
  const groups = categories.skills
    .filter(({ id }) => tools.some(({ category }) => category === id))
    .map(({ id, label }) => ({ id, label: locale === "ar" ? arabicCategories[id] : label }));

  return (
    <section className={`container ${styles.section}`} id="skills" aria-labelledby="skills-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <SectionHeading className={styles.title} id="skills-title">{labels[locale].nav.skills}</SectionHeading>
      <SkillExplorer locale={locale} groups={groups} tools={tools} avatar={context.design_direction.character.avatar} preview={skills.preview_skill_ids} />
      <noscript>
        {groups.map(({ id, label }) => (
          <p key={id}><strong>{label}</strong> — <bdi>{tools.filter((tool) => tool.category === id).map(({ name }) => name).join(", ")}</bdi></p>
        ))}
      </noscript>
    </section>
  );
}
