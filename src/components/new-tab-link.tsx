import type { ComponentPropsWithoutRef } from "react";
import { labels } from "@/lib/labels";
import type { Locale } from "@/lib/locale";

type NewTabLinkProps = Omit<ComponentPropsWithoutRef<"a">, "target" | "rel"> & { href: string; locale: Locale };

export function NewTabLink({ children, locale, "aria-label": label, ...props }: NewTabLinkProps) {
  const hint = labels[locale].newTab;
  return (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label && `${label} (${hint})`}
    >
      {children}
      {!label && <span className="sr-only"> ({hint})</span>}
    </a>
  );
}
