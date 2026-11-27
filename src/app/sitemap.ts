import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { featuredProjects, projectPath } from "@/lib/portfolio-work";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.indexable || !site.url) return [];

  return [
    { url: site.url.href },
    ...featuredProjects.map(({ id }) => ({ url: new URL(projectPath(id), site.url).href })),
  ];
}
