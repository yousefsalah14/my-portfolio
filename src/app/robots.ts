import type { MetadataRoute } from "next";
import context from "@data/portfolio-context.json";
import { site } from "@/config/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // Crawlers need access to read the preview's noindex directive.
    rules: { userAgent: "*", allow: "/", disallow: context.design_direction.character.greeting.spriteSheet },
    ...(site.indexable ? { sitemap: new URL("/sitemap.xml", site.url).href } : {}),
  };
}
