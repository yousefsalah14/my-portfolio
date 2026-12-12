import profile from "@data/profile.json";

const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const url = new URL(configuredUrl || profile.contacts.portfolio);

if (url.protocol !== "https:" || url.href !== `${url.origin}/`) {
  throw new Error("NEXT_PUBLIC_SITE_URL must be the canonical HTTPS origin.");
}

export const site = {
  name: profile.display_name,
  url,
  indexable: Boolean(configuredUrl) && process.env.SITE_INDEXABLE === "true",
};
