import arabic from "@data/arabic.json";
import categories from "@data/categories.json";
import skills from "@data/skills.json";
import { ActionIcon } from "@/components/action-icon";
import { SectionHeading } from "@/components/section-heading";
import { SkillIcon } from "@/components/skill-icon";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/skills.module.css";

const previewIds = new Set(skills.preview_skill_ids);
const previewSkills = skills.items.filter(({ id }) => previewIds.has(id));
const remainingSkills = skills.items.filter(({ id }) => !previewIds.has(id));
const arabicCategories: Record<string, string> = arabic.skill_categories;
const groups = categories.skills.map(({ id, label }) => ({
  id,
  label,
  items: skills.items.filter(({ category }) => category === id),
})).filter(({ items }) => items.length > 0);

function SkillGrid({ items, label, preview = false }: { items: typeof skills.items; label: string; preview?: boolean }) {
  return (
    <ul className={styles.list} aria-label={label} role="list">
      {items.map(({ id, name, icon }, index) => (
        <li className={styles.skill} key={id} data-reveal={preview ? "tile" : undefined} data-reveal-order={preview ? index : undefined}>
          <SkillIcon id={id} icon={icon?.path ?? null} size={84} />
          <span lang="en" dir="ltr">{name}</span>
        </li>
      ))}
    </ul>
  );
}

export function SkillsSection({ locale }: { locale: Locale }) {
  const copy = labels[locale];
  return (
    <section className={`container ${styles.section}`} id="skills" aria-labelledby="skills-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <fieldset className={styles.categories}>
        <legend className="sr-only">{copy.skills.categories}</legend>
        <SectionHeading className={styles.title} id="skills-title">{copy.nav.skills}</SectionHeading>
        <div className={styles.option}>
          <input
            className={`sr-only ${styles.radio}`}
            type="radio"
            name="skill-category"
            id="skill-category-all"
            aria-controls="skills-all"
            defaultChecked
          />
          <label className={styles.category} htmlFor="skill-category-all">{copy.skills.all}</label>
          <div className={styles.panel} id="skills-all">
            <SkillGrid items={previewSkills} label={copy.skills.preview} preview />
            {remainingSkills.length > 0 && (
              <details className={styles.more}>
                <summary>
                  <span className={styles.moreLabel}>{copy.skills.showMore}</span>
                  <span className={styles.lessLabel}>{copy.skills.showLess}</span>
                  <ActionIcon name="chevron" />
                </summary>
                <SkillGrid items={remainingSkills} label={copy.skills.more} />
              </details>
            )}
          </div>
        </div>
        {groups.map(({ id, label, items }) => {
          const group = locale === "ar" ? arabicCategories[id] ?? label : label;
          return (
            <div className={styles.option} key={id}>
              <input
                className={`sr-only ${styles.radio}`}
                type="radio"
                name="skill-category"
                id={`skill-category-${id}`}
                aria-controls={`skills-${id}`}
              />
              <label className={styles.category} htmlFor={`skill-category-${id}`}>{group}</label>
              <div className={styles.panel} id={`skills-${id}`}>
                <SkillGrid items={items} label={copy.skills.group(group)} />
              </div>
            </div>
          );
        })}
      </fieldset>
    </section>
  );
}
