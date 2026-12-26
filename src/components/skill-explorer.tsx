"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ActionIcon } from "@/components/action-icon";
import { SkillIcon } from "@/components/skill-icon";
import { SkillsDisclosure } from "@/components/skills-disclosure";
import { usePanelEntrance } from "@/components/use-panel-entrance";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/skills.module.css";

type Tool = { id: string; name: string; icon: string | null; category: string; description: string };

// Each trace starts at the middle of its key and ends at a pin on the chip.
// The same coordinates run top to bottom on narrow screens.
function Traces({ count, active, reverse }: { count: number; active: number; reverse: boolean }) {
  function paths(lanes: number) {
    return Array.from({ length: lanes }, (_, index) => {
      const y = (index + .5) * 100 / lanes;
      const end = 50 + (y - 50) * (lanes > 4 ? .32 : .52);
      const bend = 32 + Math.abs(y - 50) * .55;
      const d = `M0 ${y} H${bend} L${bend + 30} ${end} H100`;
      return (
        <g key={index} className={active >= 0 && active % lanes === index ? styles.lit : undefined}>
          <path d={d} vectorEffect="non-scaling-stroke" />
          <path d={`M0 ${y + 2.3} H${bend - 2} L${bend + 28} ${end + 2.3} H100`} opacity=".3" vectorEffect="non-scaling-stroke" />
          <path d={`M0 ${y}h3M97 ${end}h3`} strokeWidth="4" vectorEffect="non-scaling-stroke" />
        </g>
      );
    });
  }

  return (
    <svg className={styles.traces} data-reverse={reverse} viewBox="0 0 100 100" preserveAspectRatio="none"
      fill="none" stroke="currentColor" aria-hidden="true">
      <g className={styles.horizontal}>{paths(count)}</g>
      <g className={styles.vertical} transform="matrix(0 1 1 0 0 0)">{paths(Math.min(3, count))}</g>
    </svg>
  );
}

function Bank({ tools, active, select, reverse = false }: {
  tools: Tool[];
  active?: string;
  select: (id: string) => void;
  reverse?: boolean;
}) {
  const keys = (
    <ul className={styles.bank} data-reverse={reverse} role="list">
      {tools.map(({ id, name, icon }) => (
        <li key={id} data-panel-piece>
          <button type="button" className={styles.key} aria-pressed={active === id} aria-controls="skill-display"
            onClick={() => select(id)}>
            <SkillIcon id={id} icon={icon} size={56} />
            <span lang="en" dir="ltr">{name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  const traces = <Traces count={tools.length} active={tools.findIndex(({ id }) => id === active)} reverse={reverse} />;
  return reverse ? <>{traces}{keys}</> : <>{keys}{traces}</>;
}

export function SkillExplorer({ tools, preview, groups, locale, avatar }: {
  tools: Tool[];
  preview: string[];
  groups: { id: string; label: string }[];
  locale: Locale;
  avatar: string;
}) {
  const copy = labels[locale].skills;
  const [category, setCategory] = useState("all");
  const [selection, setSelection] = useState<string>();
  const panel = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const group = groups.find(({ id }) => id === category);
  const visible = group
    ? tools.filter((tool) => tool.category === group.id)
    : preview.flatMap((id) => tools.filter((tool) => tool.id === id));
  const split = Math.ceil(visible.length / 2);
  const active = visible.find(({ id }) => id === selection);
  const remaining = tools.filter((tool) => !preview.includes(tool.id));
  usePanelEntrance(panel, category, .22, marker);

  function select(id: string) {
    setSelection((last) => last === id ? undefined : id);
  }

  return (
    <>
      <div className={styles.categories} role="group" aria-label={copy.categories} data-motion-controls>
        {[{ id: "all", label: copy.all }, ...groups].map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={category === id} aria-controls="skill-tools" onClick={() => {
            setCategory(id);
            setSelection(undefined);
          }}>
            <span ref={category === id ? marker : undefined} />
            {label}
          </button>
        ))}
      </div>
      <div ref={panel} className={styles.board} id="skill-tools" data-reveal="copy">
        <div className={styles.circuit} role="group" aria-label={group ? copy.group(group.label) : copy.preview}
          data-dense={visible.length > 8}>
          <Bank tools={visible.slice(0, split)} active={active?.id} select={select} />
          <div id="skill-display" className={styles.chip} role="status" aria-atomic="true">
            <div key={active?.id ?? category} className={styles.display}>
              {active ? (
                <SkillIcon id={active.id} icon={active.icon} size={72} />
              ) : (
                <Image className={styles.avatar} src={avatar} alt="" width={112} height={112} unoptimized />
              )}
              <div>
                <h3>{active ? <bdi lang="en">{active.name}</bdi> : copy.choose}</h3>
                <p>{active?.description ?? copy.hint}</p>
              </div>
            </div>
          </div>
          <Bank tools={visible.slice(split)} active={active?.id} select={select} reverse />
        </div>
        {!group && remaining.length > 0 && (
          <SkillsDisclosure locale={locale}>
            <ul role="list" className={styles.tools} aria-label={copy.more}>
              {remaining.map(({ id, icon, name, description }) => (
                <li key={id}>
                  <details className={styles.tool}>
                    <summary>
                      <SkillIcon id={id} icon={icon} size={40} />
                      <span lang="en" dir="ltr">{name}</span>
                      <ActionIcon name="chevron" />
                    </summary>
                    <p>{description}</p>
                  </details>
                </li>
              ))}
            </ul>
          </SkillsDisclosure>
        )}
      </div>
    </>
  );
}
