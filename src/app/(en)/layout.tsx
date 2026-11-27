import { DocumentLayout } from "../document-layout";

export { viewport } from "../document-layout";
export { baseMetadata as metadata } from "@/lib/seo";

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <DocumentLayout locale="en">{children}</DocumentLayout>;
}
