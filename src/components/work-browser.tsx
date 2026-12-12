"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { ActionIcon } from "@/components/action-icon";
import { usePanelEntrance } from "@/components/use-panel-entrance";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";
import styles from "@/styles/about-work.module.css";

type Role = {
  id: string;
  company: string;
  logo?: string;
  dates: ReactNode;
  details: ReactNode;
};

export function WorkBrowser({ roles, locale }: { roles: Role[]; locale: Locale }) {
  const copy = labels[locale].about;
  const [selectedRole, setSelectedRole] = useState<string>();
  const activeIndex = Math.max(0, roles.findIndex(({ id }) => id === selectedRole));
  const activeRole = roles[activeIndex];
  const employerIndex = useRef<HTMLOListElement>(null);
  const roleDetails = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  usePanelEntrance(roleDetails, activeRole?.id, .22, marker);

  if (!activeRole) return null;

  function selectRole(index: number) {
    const role = roles[index];
    if (!role) return;

    setSelectedRole(role.id);

    const list = employerIndex.current;
    const item = list?.children[index];
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;

    const bounds = list.getBoundingClientRect();
    const target = item.getBoundingClientRect();
    if (target.left < bounds.left) list.scrollBy({ left: target.left - bounds.left });
    else if (target.right > bounds.right) list.scrollBy({ left: target.right - bounds.right });
  }

  return (
    <div className={styles.workBrowser}>
      <ol ref={employerIndex} className={styles.employerIndex} aria-label={copy.employers} role="list" data-reveal="copy">
        {roles.map(({ id, company, dates, logo }, index) => (
          <li key={id}>
            <button
              type="button"
              className={styles.employerChoice}
              aria-pressed={activeRole.id === id}
              aria-controls="work-role-details"
              onClick={() => selectRole(index)}
            >
              <span className={styles.employerMarker} ref={activeRole.id === id ? marker : undefined} aria-hidden="true" />
              {logo && <Image className={styles.companyLogo} src={logo} alt="" width={40} height={40} loading="lazy" unoptimized />}
              <span className={styles.employerText}>
                <strong><bdi>{company}</bdi></strong>
                <span>{dates}</span>
              </span>
              <ActionIcon name="chevron" />
            </button>
          </li>
        ))}
      </ol>
      <article ref={roleDetails} className={styles.workDetail} id="work-role-details" aria-label={copy.selectedRole} data-reveal="card">
        <div className={styles.workDetailHeader}>
          <p key={activeRole.id} className={styles.rolePeriod} data-panel-piece>{activeRole.dates}</p>
          {roles.length > 1 && (
            <div className={styles.employerArrows} role="group" aria-label={copy.employerNav}>
              <button
                type="button"
                className={styles.employerArrow}
                aria-label={copy.previousEmployer}
                aria-controls="work-role-details"
                aria-disabled={activeIndex === 0}
                onClick={() => selectRole(activeIndex - 1)}
              >
                <ActionIcon name="left" />
              </button>
              <button
                type="button"
                className={styles.employerArrow}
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
        <div key={activeRole.id} id={`work-role-${activeRole.id}`}>
          {activeRole.details}
        </div>
      </article>
    </div>
  );
}
