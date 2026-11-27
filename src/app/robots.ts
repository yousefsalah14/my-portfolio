import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // Crawlers need access to read the preview's noindex directive.
    rules: { userAgent: "*", allow: "/" },
    ...(site.indexable && site.url ? { sitemap: new URL("/sitemap.xml", site.url).href } : {}),
  };
}
