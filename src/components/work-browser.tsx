"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ActionIcon } from "@/components/action-icon";
import { CareerScene, type CareerCharacter } from "@/components/career-scene";
import { useHorizontalSwipe } from "@/components/use-horizontal-swipe";
import { usePanelEntrance } from "@/components/use-panel-entrance";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/career.module.css";

type Role = {
  id: string;
  company: string;
  logo?: string;
  year?: string;
  dates: ReactNode;
  heading: ReactNode;
  details: ReactNode;
};

export function WorkBrowser({ roles, locale, character }: { roles: Role[]; locale: Locale; character: CareerCharacter }) {
  const copy = labels[locale].about;
  const direction = locale === "ar" ? -1 : 1;
  const [{ activeIndex, previousIndex }, setSelection] = useState({ activeIndex: 0, previousIndex: 0 });
  const activeRole = roles[activeIndex];
  const employerIndex = useRef<HTMLOListElement>(null);
  const roleDetails = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const swipe = useHorizontalSwipe(locale, (step) => selectRole(activeIndex + step));
  usePanelEntrance(roleDetails, activeRole?.id, .24, marker);

  if (!activeRole) return null;

  function selectRole(index: number, focus = false) {
    if (!roles[index]) return;
    if (index !== activeIndex) setSelection({ activeIndex: index, previousIndex: activeIndex });

    const list = employerIndex.current;
    const item = list?.children[index];
    if (!list || !item) return;
    if (focus) item.querySelector("button")?.focus({ preventScroll: true });
    if (list.scrollWidth <= list.clientWidth) return;
    const bounds = list.getBoundingClientRect();
    const target = item.getBoundingClientRect();
    list.scrollBy({ left: target.left - bounds.left + (target.width - bounds.width) / 2 });
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = index + direction; break;
      case "ArrowLeft": next = index - direction; break;
      case "Home": next = 0; break;
      case "End": next = roles.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectRole(next, true);
  }

  return (
    <div className={styles.browser}>
      <ol ref={employerIndex} className={styles.timeline} aria-label={copy.employers} role="list" data-reveal="copy">
        {roles.map(({ id, company, dates, logo, year }, index) => (
          <li key={id}>
            <button
              type="button"
              className={styles.station}
              aria-pressed={activeRole.id === id}
              aria-controls="work-role-details"
              onClick={() => selectRole(index)}
              onKeyDown={(event) => navigate(event, index)}
            >
              <span className={styles.stop}>
                <span className={styles.marker} ref={activeRole.id === id ? marker : undefined} aria-hidden="true" />
                {logo ? <Image src={logo} alt="" width={44} height={44} unoptimized /> : company[0]}
              </span>
              <bdi lang="en">{company}</bdi>
              <span className="sr-only">{dates}</span>
              <span className={styles.year} aria-hidden="true">{year}</span>
            </button>
          </li>
        ))}
      </ol>
      <article ref={roleDetails} className={styles.card} id="work-role-details" aria-label={copy.selectedRole} data-reveal="card">
        <div className={styles.stage} data-company={activeRole.id} {...swipe}>
          <div className={styles.caption}>
            <div className={styles.period} key={activeRole.id} data-panel-piece>{activeRole.dates}</div>
            {activeRole.heading}
            {roles.length > 1 && (
              <div className={styles.arrows} role="group" aria-label={copy.employerNav}>
                <button
                  type="button"
                  aria-label={copy.previousEmployer}
                  aria-controls="work-role-details"
                  aria-disabled={activeIndex === 0}
                  onClick={() => selectRole(activeIndex - 1)}
                >
                  <ActionIcon name="left" />
                </button>
                <bdi dir="ltr" aria-hidden="true">
                  <strong>{String(activeIndex + 1).padStart(2, "0")}</strong> / {String(roles.length).padStart(2, "0")}
                </bdi>
                <button
                  type="button"
                  aria-label={copy.nextEmployer}
                  aria-controls="work-role-details"
                  aria-disabled={activeIndex === roles.length - 1}
                  onClick={() => selectRole(activeIndex + 1)}
                >
                  <ActionIcon name="right" />
                </button>
                <span className="sr-only" role="status">{activeRole.company}</span>
              </div>
            )}
          </div>
          <CareerScene
            role={activeRole.id}
            logo={activeRole.logo}
            previousLogo={roles[previousIndex]?.logo}
            step={Math.sign(activeIndex - previousIndex)}
            character={character}
          />
        </div>
        <div className={styles.details} key={activeRole.id} id={`work-role-${activeRole.id}`}>
          {activeRole.details}
        </div>
      </article>
    </div>
  );
}
