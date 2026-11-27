import type { Metadata } from "next";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import skills from "@data/skills.json";
import { site } from "@/config/site";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";

export const shareImage = { url: "/opengraph-image.png", type: "image/png", width: 1200, height: 630 };

export const baseMetadata: Metadata = {
  metadataBase: site.url,
  authors: [{ name: site.name, url: profile.contacts.github }],
  creator: site.name,
  robots: site.indexable
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } }
    : { index: false, follow: false },
};

export function languageAlternates(slug?: string) {
  const en = new URL(portfolioPath("en", slug), site.url).href;
  const ar = new URL(portfolioPath("ar", slug), site.url).href;
  return { en, ar, "x-default": en };
}

const socialLocales = { en: "en_US", ar: "ar_EG" };

type ProjectMetadata = {
  id: string;
  name: string;
  category: string;
  description: string;
  cover?: { path: string; caption: string };
};

export function portfolioMetadata(locale: Locale, project?: ProjectMetadata): Metadata {
  const person = portfolioProfile(locale);
  const languages = languageAlternates(project?.id);
  const url = languages[locale];
  const title = project
    ? `${project.name} – ${project.category} | ${person.localName}`
    : locale === "ar"
      ? `${person.localName} | ${person.title} في ${person.location.city}`
      : `${person.localName} | ${person.title} in ${person.location.city}, ${person.location.country}`;
  const description = project?.description ?? person.seo_description;
  const image = project?.cover
    ? { url: new URL(project.cover.path, site.url).href, alt: project.cover.caption }
    : { ...shareImage, url: new URL(shareImage.url, site.url).href, alt: labels[locale].about.portrait };

  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      locale: socialLocales[locale],
      alternateLocale: [socialLocales[locale === "ar" ? "en" : "ar"]],
      siteName: site.name,
      title,
      description,
      url,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function homepageJsonLd(locale: Locale) {
  const person = portfolioProfile(locale);
  const url = languageAlternates()[locale];
  const siteId = new URL("/#website", site.url).href;

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...(locale === "en" ? [{
        "@type": "WebSite",
        "@id": siteId,
        url: site.url.href,
        name: site.name,
        inLanguage: ["en", "ar"],
      }] : []),
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        inLanguage: locale,
        isPartOf: { "@id": siteId },
        mainEntity: {
          "@type": "Person",
          "@id": new URL("/#person", site.url).href,
          name: site.name,
          alternateName: [profile.name, portfolioProfile("ar").localName],
          description: person.bio,
          url: site.url.href,
          image: new URL(context.design_direction.character.sharePortrait, site.url).href,
          jobTitle: profile.title,
          sameAs: [profile.contacts.github, profile.contacts.linkedin],
          worksFor: {
            "@type": "Organization",
            name: profile.current_company.name,
            parentOrganization: { "@type": "Organization", name: profile.current_company.parent },
          },
          knowsAbout: skills.items.filter(({ id }) => skills.preview_skill_ids.includes(id)).map(({ name }) => name),
        },
      },
    ],
  };
}

export function projectBreadcrumbs(locale: Locale, project: { id: string; name: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: labels[locale].nav.projects, item: `${languageAlternates()[locale]}#projects` },
      { "@type": "ListItem", position: 2, name: project.name, item: languageAlternates(project.id)[locale] },
    ],
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
