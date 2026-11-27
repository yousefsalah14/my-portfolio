import categories from "@data/categories.json";
import skills from "@data/skills.json";
import { ActionIcon } from "@/components/action-icon";
import { SectionHeading } from "@/components/section-heading";
import { SkillIcon } from "@/components/skill-icon";
import styles from "@/styles/skills.module.css";

const previewIds = new Set(skills.preview_skill_ids);
const previewSkills = skills.items.filter(({ id }) => previewIds.has(id));
const remainingSkills = skills.items.filter(({ id }) => !previewIds.has(id));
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
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}

export function SkillsSection() {
  return (
    <section className={`container ${styles.section}`} id="skills" aria-labelledby="skills-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <fieldset className={styles.categories}>
        <legend className="sr-only">Skill categories</legend>
        <SectionHeading className={styles.title} id="skills-title">Skills</SectionHeading>
        <div className={styles.option}>
          <input
            className={`sr-only ${styles.radio}`}
            type="radio"
            name="skill-category"
            id="skill-category-all"
            aria-controls="skills-all"
            defaultChecked
          />
          <label className={styles.category} htmlFor="skill-category-all">All</label>
          <div className={styles.panel} id="skills-all">
            <SkillGrid items={previewSkills} label="Skills preview" preview />
            {remainingSkills.length > 0 && (
              <details className={styles.more}>
                <summary>
                  <span className={styles.moreLabel}>Show more</span>
                  <span className={styles.lessLabel}>Show less</span>
                  <ActionIcon name="chevron" />
                </summary>
                <SkillGrid items={remainingSkills} label="More skills" />
              </details>
            )}
          </div>
        </div>
        {groups.map(({ id, label, items }) => (
          <div className={styles.option} key={id}>
            <input
              className={`sr-only ${styles.radio}`}
              type="radio"
              name="skill-category"
              id={`skill-category-${id}`}
              aria-controls={`skills-${id}`}
            />
            <label className={styles.category} htmlFor={`skill-category-${id}`}>{label}</label>
            <div className={styles.panel} id={`skills-${id}`}>
              <SkillGrid items={items} label={`${label} skills`} />
            </div>
          </div>
        ))}
      </fieldset>
    </section>
  );
}
