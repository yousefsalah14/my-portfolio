import type { ComponentPropsWithoutRef } from "react";

type NewTabLinkProps = Omit<ComponentPropsWithoutRef<"a">, "target" | "rel"> & { href: string };

export function NewTabLink({ children, "aria-label": label, ...props }: NewTabLinkProps) {
  return (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label && `${label} (opens in a new tab)`}
    >
      {children}
      {!label && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
