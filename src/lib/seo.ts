import type { Metadata } from "next";
import profile from "@data/profile.json";
import skills from "@data/skills.json";
import { site } from "@/config/site";

export const shareImage = {
  url: "/opengraph-image.png",
  type: "image/png",
  width: 1200,
  height: 630,
  alt: `Suited pixel-art portrait of ${profile.display_name}, ${profile.title}`,
};

export const metadata: Metadata = {
  metadataBase: site.url,
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: profile.contacts.github }],
  creator: site.name,
  robots: { index: site.indexable, follow: site.indexable },
  openGraph: { type: "website", locale: "en_US", siteName: site.name, title: site.title, description: site.description, images: [shareImage] },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: [shareImage] },
};
/** Add to the completed page only when the corresponding profile content is visible. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org", "@type": "Person", name: profile.display_name,
    alternateName: [profile.name, "يوسف صلاح"], jobTitle: profile.title,
    ...(site.url ? {url: site.url.href} : {}),
    sameAs: [profile.contacts.github, profile.contacts.linkedin],
    worksFor: { "@type": "Organization", name: "Digitas ME", parentOrganization: {"@type": "Organization", name: "Publicis Groupe"} },
    knowsAbout: skills.items.map(skill => skill.name),
  };
}
export function serializeJsonLd(value: unknown) { return JSON.stringify(value).replace(/</g, "\\u003c"); }
