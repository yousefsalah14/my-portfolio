import Image from "next/image";
import { ActionIcon, type ActionIconName } from "@/components/action-icon";
import type { SkillDetails } from "@/lib/portfolio-work";
import styles from "@/styles/skill-icon.module.css";

const skillSymbols: Record<string, ActionIconName> = {
  sql: "database",
  "responsive-design": "responsive",
  "arabic-rtl": "rightToLeft",
  "multilingual-interfaces": "language",
  recharts: "dashboard",
  "framer-motion": "motion",
  "rest-apis": "integration",
  "oauth-2-0": "key",
  "role-based-access-control": "access",
  websockets: "bidirectional",
  "server-sent-events": "events",
  "database-indexing": "indexing",
  "input-validation": "form",
  yup: "validate",
  "excel-exports": "spreadsheet",
  exceljs: "spreadsheet",
  "adobe-experience-manager": "website",
  "sitecore-content-hub-one": "dashboard",
  "server-management": "server",
  vps: "server",
  "docker-compose": "stack",
  "unit-testing": "testing",
  "integration-testing": "integration",
  supertest: "validate",
};

export function SkillIcon({ id, icon, size }: Pick<SkillDetails, "id" | "icon"> & { size: number }) {
  if (icon) {
    return (
      <Image
        className={styles.icon}
        src={icon}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        unoptimized
        data-skill={id ?? undefined}
      />
    );
  }

  const symbol = id && skillSymbols[id];
  return symbol ? <ActionIcon name={symbol} className={styles.icon} size={size} /> : null;
}
