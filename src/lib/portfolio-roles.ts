import arabic from "@data/arabic.json";
import roles from "@data/roles.json";
import type { Locale } from "@/lib/locale";

const groupLabels: Record<string, string> = arabic.roles.groups;
const translations: Record<string, { title: string; summary: string }> = arabic.roles.items;

export function portfolioRoles(locale: Locale) {
  if (locale === "en") return roles;

  return {
    heading: arabic.roles.heading,
    contact: arabic.roles.contact,
    groups: roles.groups.map(({ id, items }) => ({
      id,
      label: groupLabels[id],
      items: items.map(({ id }) => ({ id, ...translations[id] })),
    })),
  };
}
