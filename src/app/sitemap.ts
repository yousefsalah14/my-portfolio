import type { MetadataRoute } from "next";
import profile from "@data/profile.json";
import { site } from "@/config/site";
import { locales } from "@/lib/locale";
import { featuredProjects } from "@/lib/portfolio-work";
import { languageAlternates, profilePortraitUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.indexable) return [];

  return [undefined, ...featuredProjects.map(({ id }) => id)].flatMap((slug) => {
    const languages = languageAlternates(slug);
    return locales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
      ...(slug === undefined ? { lastModified: profile.updated_at, images: [profilePortraitUrl] } : {}),
    }));
  });
}
