"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type workflow from "@data/process.json";
import { ActionIcon } from "@/components/action-icon";
import { ProcessScreen } from "@/components/process-screen";
import { SectionHeading } from "@/components/section-heading";
import { motionPreference } from "@/lib/client-motion";
import styles from "@/styles/work-process.module.css";

const number = (index: number) => String(index).padStart(2, "0");

const stepIcons = ["integration", "responsive", "server", "access", "launch"] as const;

function Console({ active, steps, choose }: {
  active: number;
  steps: typeof workflow.steps;
  choose: (index: number) => void;
}) {
  return (
    <div className={styles.console} data-reveal="copy">
      <div className={styles.screen}>
        <ProcessScreen active={active} />
        <div className={styles.counter} dir="ltr" aria-hidden="true">
          <strong key={active}>{number(active + 1)}</strong> / {number(steps.length)}
        </div>
      </div>
      <div className={styles.keys}>
        {steps.map(({ title }, index) => (
          <button type="button" key={title} className={styles.node} title={title}
            aria-label={title} aria-controls={`step-${index}`} aria-pressed={active === index} onClick={() => choose(index)}>
            <ActionIcon name={stepIcons[index]} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function WorkProcess({ copy }: { copy: typeof workflow }) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const previous = useRef<number[]>([]);

  function chooseStep(index: number) {
    if (index === active) return;
    if (list.current && typeof Element.prototype.animate === "function" && matchMedia(motionPreference).matches) {
      previous.current = Array.from(list.current.children, (row) => row.getBoundingClientRect().top);
    }
    setActive(index);
  }

  // Move the rows from their previous positions without animating text height.
  useLayoutEffect(() => {
    const tops = previous.current;
    if (!list.current || !tops.length) return;
    previous.current = [];
    const rows = Array.from(list.current.children);
    const offsets = rows.map((row, index) => tops[index] - row.getBoundingClientRect().top);
    const moves = rows.map((row, index) => Math.abs(offsets[index]) < 1 ? null : row.animate(
      [{ transform: `translateY(${offsets[index]}px)` }, { transform: "none" }],
      { duration: 270, easing: "cubic-bezier(.22, 1, .36, 1)" },
    ));
    return () => moves.forEach((move) => move?.cancel());
  }, [active]);

  return (
    <section className={`container ${styles.section}`} id="process" aria-labelledby="process-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <div className={styles.layout}>
        <div className={styles.intro}>
          <SectionHeading className={styles.title} id="process-title">{copy.title}</SectionHeading>
          <Console active={active} steps={copy.steps} choose={chooseStep} />
        </div>
        <div ref={list} className={styles.steps} data-reveal="copy">
          {copy.steps.map(({ title, body, result }, index) => (
            <details key={title} id={`step-${index}`} name="work-process" open={active === index}
              onToggle={(event) => { if (event.currentTarget.open) setActive(index); }}>
              <summary onClick={(event) => {
                event.preventDefault();
                chooseStep(index);
              }}>
                <span className={styles.index}>{number(index + 1)}</span>
                {title}
                <ActionIcon name="chevron" size={30} />
              </summary>
              <div className={styles.content}>
                <p>{body}</p>
                <strong>
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="11.5" fill="currentColor" />
                    <path d="m6.5 12 3.5 3.5 7.5-7.5" fill="none" stroke="var(--color-on-accent)" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {result}
                </strong>
              </div>
            </details>
          ))}
          <a href="#projects">{copy.next} <ActionIcon name="down" size={20} /></a>
        </div>
      </div>
    </section>
  );
}
