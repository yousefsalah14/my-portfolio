import localFont from "next/font/local";
import { DocumentLayout } from "../document-layout";

export { viewport } from "../document-layout";
export { baseMetadata as metadata } from "@/lib/seo";

const arabic = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-arabic-400.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-sans-arabic-700.woff2", weight: "700" },
  ],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+0870-08FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC" }],
});

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return <DocumentLayout locale="ar" fontClass={arabic.variable}>{children}</DocumentLayout>;
}
