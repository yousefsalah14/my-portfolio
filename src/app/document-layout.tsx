import context from "@data/portfolio-context.json";
import type { Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { localeDirection, portfolioPath, type Locale } from "@/lib/locale";
import "@/styles/globals.css";
import "@/styles/scroll-motion.css";

const geist = localFont({
  src: "./fonts/geist-latin.woff2",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});

const barlow = localFont({
  src: "./fonts/barlow-condensed-900.woff2",
  variable: "--font-barlow",
  weight: "900",
  display: "swap",
});

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: context.design_direction.colors.background };

// Clear the old fragment before the browser looks for its target.
const resetHomeScrollOnReload = (locale: Locale) => `
  (() => {
    const { pathname, search, hash } = window.location;
    if (pathname !== ${JSON.stringify(portfolioPath(locale))} || performance.getEntriesByType("navigation")[0]?.type !== "reload") return;

    if (hash) history.replaceState(history.state, "", pathname + search);

    window.addEventListener("pageshow", () => {
      // Allow the first rendering pass to apply the saved scroll position.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        });
      });
    }, { once: true });
  })();
`;

export function DocumentLayout({ children, locale, fontClass = "" }: {
  children: React.ReactNode;
  locale: Locale;
  fontClass?: string;
}) {
  return (
    <html lang={locale} dir={localeDirection(locale)} className={`${geist.variable} ${barlow.variable} ${fontClass}`.trim()} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: resetHomeScrollOnReload(locale) }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
