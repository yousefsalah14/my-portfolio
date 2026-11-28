import type { Metadata } from "next";
import education from "@data/education.json";
import profile from "@data/profile.json";
import skills from "@data/skills.json";
import workTimeline from "@data/work-timeline.json";
import { site } from "@/config/site";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";

export const shareImage = { url: "/opengraph-image.png", type: "image/png", width: 1200, height: 630 };
export const profilePortraitUrl = new URL(profile.portrait.path, site.url).href;
const websiteId = new URL("/#website", site.url).href;
const personId = new URL("/#person", site.url).href;
const currentEmployer = workTimeline.items.find(({ company, is_current }) => is_current && company === profile.current_company.name);

export const baseMetadata: Metadata = {
  metadataBase: site.url,
  icons: { icon: { url: "/favicon.png", sizes: "128x128", type: "image/png" } },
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

function profileTitle(locale: Locale, person: ReturnType<typeof portfolioProfile>) {
  return locale === "ar"
    ? `${person.localName} | مطوّر ويب في ${person.current_company.name}`
    : `${person.localName} | ${person.title} at ${person.current_company.name}`;
}

export function portfolioMetadata(locale: Locale, project?: ProjectMetadata): Metadata {
  const person = portfolioProfile(locale);
  const languages = languageAlternates(project?.id);
  const url = languages[locale];
  const title = project
    ? `${project.name} – ${project.category} | ${person.localName}`
    : profileTitle(locale, person);
  const description = project?.description ?? person.seo_description;
  const image = project?.cover
    ? { url: new URL(project.cover.path, site.url).href, alt: project.cover.caption }
    : { ...shareImage, url: new URL(shareImage.url, site.url).href, alt: labels[locale].about.portrait };
  const previewImage = project ? image : {
    url: profilePortraitUrl,
    type: "image/webp",
    width: person.portrait.width,
    height: person.portrait.height,
    alt: person.portrait_alt,
  };

  return {
    title,
    // SearchDescription renders the standard description during prerendering.
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      locale: socialLocales[locale],
      alternateLocale: [socialLocales[locale === "ar" ? "en" : "ar"]],
      siteName: site.name,
      title,
      description,
      url,
      images: [previewImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function homepageJsonLd(locale: Locale) {
  const person = portfolioProfile(locale);
  const arabicPerson = portfolioProfile("ar");
  const url = languageAlternates()[locale];

  return {
    "@context": "https://schema.org",
    "@graph": [
      ...(locale === "en" ? [{
        "@type": "WebSite",
        "@id": websiteId,
        url: site.url.href,
        name: site.name,
        alternateName: [`${site.name} Portfolio`, site.url.hostname],
        inLanguage: ["en", "ar"],
        publisher: { "@id": personId },
      }] : []),
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        name: profileTitle(locale, person),
        inLanguage: locale,
        dateModified: profile.updated_at,
        primaryImageOfPage: profilePortraitUrl,
        isPartOf: { "@id": websiteId },
        mainEntity: {
          "@type": "Person",
          "@id": personId,
          name: site.name,
          alternateName: [profile.name, arabicPerson.localName, arabicPerson.name],
          description: person.bio,
          url: site.url.href,
          image: profilePortraitUrl,
          jobTitle: profile.title,
          sameAs: [profile.contacts.github, profile.contacts.linkedin],
          homeLocation: {
            "@type": "City",
            name: profile.location.city,
            containedInPlace: { "@type": "Country", name: profile.location.country },
          },
          alumniOf: education.items.map(({ institution }) => ({ "@type": "CollegeOrUniversity", name: institution })),
          worksFor: {
            "@type": "Organization",
            name: profile.current_company.name,
            ...(currentEmployer?.company_url ? { url: currentEmployer.company_url } : {}),
            parentOrganization: { "@type": "Organization", name: profile.current_company.parent },
          },
          knowsAbout: skills.items.filter(({ id }) => skills.preview_skill_ids.includes(id)).map(({ name }) => name),
        },
      },
    ],
  };
}

export function caseStudyJsonLd(locale: Locale, project: Pick<ProjectMetadata, "id" | "name" | "description">) {
  const url = languageAlternates(project.id)[locale];
  const breadcrumbsId = `${url}#breadcrumbs`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#case-study`,
        url,
        name: project.name,
        description: project.description,
        inLanguage: locale,
        isPartOf: { "@id": websiteId },
        author: { "@type": "Person", "@id": personId, name: site.name, url: site.url.href },
        breadcrumb: { "@id": breadcrumbsId },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbsId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: labels[locale].nav.projects, item: `${languageAlternates()[locale]}#projects` },
          { "@type": "ListItem", position: 2, name: project.name, item: url },
        ],
      },
    ],
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
