import type { Metadata } from "next";
import arabic from "@data/arabic.json";
import education from "@data/education.json";
import profile from "@data/profile.json";
import skills from "@data/skills.json";
import workTimeline from "@data/work-timeline.json";
import { site } from "@/config/site";
import { labels } from "@/lib/labels";
import { locales, portfolioPath, type Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";
import { portfolioRoles } from "@/lib/portfolio-roles";
import { projectCover, type Project } from "@/lib/portfolio-work";

export const shareImage = { url: "/opengraph-image.png", type: "image/png", width: 1200, height: 630 };
export const profilePortraitUrl = new URL(profile.portrait.path, site.url).href;
const websiteId = new URL("/#website", site.url).href;
const personId = new URL("/#person", site.url).href;
const currentEmployer = workTimeline.items.find(({ company, is_current }) => is_current && company === profile.current_company.name);
const arabicEducation: Record<string, { institution: string }> = arabic.education;

export const baseMetadata: Metadata = {
  metadataBase: site.url,
  icons: { icon: { url: "/favicon.png", sizes: "128x128", type: "image/png" } },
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

function profileTitle(locale: Locale, person: ReturnType<typeof portfolioProfile>) {
  const { localName, localTitle, current_company, location } = person;
  return locale === "ar"
    ? `${localName} | ${localTitle} في ${current_company.name}، ${location.city}`
    : `${localName} | ${localTitle} at ${current_company.name}, ${location.city}`;
}

export function portfolioMetadata(locale: Locale, project?: Project): Metadata {
  const person = portfolioProfile(locale);
  const languages = languageAlternates(project?.id);
  const url = languages[locale];
  const title = project
    ? `${project.name} – ${project.category} | ${person.localName}`
    : profileTitle(locale, person);
  const description = project?.seo_description ?? project?.description ?? person.seo_description;
  const cover = project && projectCover(project);
  const image = cover
    ? { url: new URL(cover.path, site.url).href, alt: cover.caption }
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
    description,
    authors: [{ name: person.localName, url: languageAlternates()[locale] }],
    creator: person.localName,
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
  const roles = portfolioRoles(locale);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: site.url.href,
        name: site.name,
        alternateName: [`${site.name} Portfolio`, arabicPerson.localName, site.url.hostname],
        inLanguage: locales,
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        name: profileTitle(locale, person),
        description: person.seo_description,
        inLanguage: locale,
        dateModified: profile.updated_at,
        primaryImageOfPage: { "@type": "ImageObject", url: profilePortraitUrl, caption: person.portrait_alt },
        isPartOf: { "@id": websiteId },
        hasPart: {
          "@type": "WebPageElement",
          "@id": `${url}#roles`,
          name: roles.heading,
          inLanguage: locale,
          mainEntity: {
            "@type": "ItemList",
            name: roles.heading,
            itemListElement: roles.groups.flatMap(({ items }) => items).map(({ title }, index) => ({
              "@type": "ListItem", position: index + 1, name: title,
            })),
          },
        },
        mainEntity: {
          "@type": "Person",
          "@id": personId,
          name: site.name,
          alternateName: [profile.name, arabicPerson.localName, arabicPerson.name],
          description: person.bio,
          url: site.url.href,
          image: profilePortraitUrl,
          jobTitle: person.localTitle,
          knowsLanguage: person.languages.map(({ name }) => name),
          sameAs: [profile.contacts.github, profile.contacts.linkedin],
          homeLocation: {
            "@type": "City",
            name: person.location.city,
            containedInPlace: { "@type": "Country", name: person.location.country },
          },
          alumniOf: education.items.map(({ id, institution }) => ({
            "@type": "CollegeOrUniversity",
            name: locale === "ar" ? arabicEducation[id]?.institution ?? institution : institution,
          })),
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

export function caseStudyJsonLd(locale: Locale, project: Project) {
  const url = languageAlternates(project.id)[locale];
  const home = languageAlternates()[locale];
  const author = portfolioProfile(locale);
  const breadcrumbsId = `${url}#breadcrumbs`;
  const cover = projectCover(project);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#case-study`,
        url,
        name: project.name,
        description: project.seo_description ?? project.description,
        inLanguage: locale,
        ...(cover ? {
          primaryImageOfPage: { "@type": "ImageObject", url: new URL(cover.path, site.url).href, caption: cover.caption },
        } : {}),
        isPartOf: { "@id": websiteId },
        author: { "@type": "Person", "@id": personId, name: author.localName, url: home },
        ...(project.skills.length ? { mentions: project.skills.map((name) => ({ "@type": "Thing", name })) } : {}),
        breadcrumb: { "@id": breadcrumbsId },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbsId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: labels[locale].nav.projects, item: `${home}#projects` },
          { "@type": "ListItem", position: 2, name: project.name, item: url },
        ],
      },
    ],
  };
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
