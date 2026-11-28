import type { MetadataRoute } from "next";
import profile from "@data/profile.json";
import { site } from "@/config/site";
import { locales } from "@/lib/locale";
import { featuredProjects, projectCover } from "@/lib/portfolio-work";
import { languageAlternates, profilePortraitUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.indexable) return [];

  const pages = [
    { languages: languageAlternates(), lastModified: profile.updated_at, images: [profilePortraitUrl] },
    ...featuredProjects.map((project) => {
      const cover = projectCover(project);
      return {
        languages: languageAlternates(project.id),
        images: cover ? [new URL(cover.path, site.url).href] : undefined,
      };
    }),
  ];

  return pages.flatMap(({ languages, ...metadata }) => locales.map((locale) => ({
    url: languages[locale],
    alternates: { languages },
    ...metadata,
  })));
}
