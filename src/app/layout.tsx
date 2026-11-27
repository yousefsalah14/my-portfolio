import type { Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import "@/styles/globals.css";
import "@/styles/scroll-motion.css";
import styles from "@/styles/portfolio.module.css";

export { metadata } from "@/lib/seo";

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

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#282828" };

// Clear the old fragment before the browser looks for its target.
const resetHomeScrollOnReload = `
  (() => {
    const { pathname, search, hash } = window.location;
    if (pathname !== "/" || performance.getEntriesByType("navigation")[0]?.type !== "reload") return;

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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${barlow.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: resetHomeScrollOnReload }} />
      </head>
      <body>
        <ThemeProvider>
          <div className={styles.site} id="top">
            <a className={styles.skipLink} href="#main-content">Skip to content</a>
            <SiteHeader />
            {children}
            <SiteFooter />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
