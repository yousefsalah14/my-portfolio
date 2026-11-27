import profile from "@data/profile.json";
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
function getSiteUrl(value?: string): URL | undefined {
  if (!value) return undefined;
  const url = new URL(value);
  if (url.protocol !== "https:") throw new Error("NEXT_PUBLIC_SITE_URL must be the real HTTPS deployment URL.");
  return new URL(url.origin);
}
export const site = {
  name: profile.display_name,
  url: getSiteUrl(configuredUrl),
  title: `${profile.display_name} | ${profile.title}`,
  description: `${profile.display_name} is a full-stack developer in ${profile.location.city}, ${profile.location.country}, building web applications and APIs with React, Next.js, and NestJS.`,
  indexable: Boolean(configuredUrl) && process.env.SITE_INDEXABLE === "true",
};
