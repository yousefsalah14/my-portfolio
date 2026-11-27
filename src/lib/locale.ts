export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function localeDirection(locale: Locale) {
  return locale === "ar" ? "rtl" : "ltr";
}

export function portfolioPath(locale: Locale, slug?: string) {
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  return slug ? `${prefix}/work/${slug}/` : `${prefix}/`;
}
