import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

// The VPS workflow runs this after building the static export.
if (process.env.PORTFOLIO_STATIC_EXPORT !== "1") process.exit(0);

const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const indexable = process.env.SITE_INDEXABLE === "true";
assert(!indexable || configuredOrigin, "The indexable export needs an explicit canonical origin");
const origin = new URL(configuredOrigin || "https://yousefsalah.com").origin;
const out = resolve("out");
const readData = async (file) => JSON.parse(await readFile(resolve("data", file), "utf8"));
const [profile, arabic, projects, context] = await Promise.all([
  readData("profile.json"), readData("arabic.json"), readData("projects.json"), readData("portfolio-context.json"),
]);
const caseStudies = projects.items.filter(({ tier }) => tier === "featured");
const portraitUrl = new URL(profile.portrait.path, origin).href;
const { sharePortrait, greeting: { spriteSheet } } = context.design_direction.character;
const sections = ["/", ...caseStudies.map(({ id }) => `/work/${id}/`)];
const titles = new Set();
const descriptions = new Set();
const expectedSitemap = new Map();

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/\s+([\w:-]+)="([^"]*)"/g)]
    .map(([, name, value]) => [name.toLowerCase(), value]));
}

function alternates(html, tags) {
  return Object.fromEntries(tags(html).map(attributes)
    .filter(({ rel, hreflang }) => rel === "alternate" && hreflang)
    .map(({ hreflang, href }) => [hreflang, href]));
}

for (const englishPath of sections) {
  const languagePaths = { en: englishPath, ar: `/ar${englishPath}` };
  const languages = { en: origin + languagePaths.en, ar: origin + languagePaths.ar, "x-default": origin + englishPath };

  for (const [locale, path] of Object.entries(languagePaths)) {
    const canonical = languages[locale];
    expectedSitemap.set(canonical, languages);
    const html = await readFile(resolve(out, `.${path}index.html`), "utf8");
    const document = attributes(html.match(/<html\b[^>]*>/)?.[0] ?? "");
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1] ?? "";
    const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
    const metaTags = (head.match(/<meta\b[^>]*>/g) ?? []).map(attributes);
    const metadata = Object.fromEntries(metaTags.map(({ name, property, content }) => [name ?? property, content]));
    const links = (head.match(/<link\b[^>]*>/g) ?? []).map(attributes);

    assert.equal(document.lang, locale, `Page language at ${path}`);
    assert.equal(document.dir, locale === "ar" ? "rtl" : "ltr", `Page direction at ${path}`);
    assert.deepEqual(links.filter(({ rel }) => rel === "icon").map(({ href, type, sizes }) => [href, type, sizes]),
      [["/favicon.png", "image/png", "128x128"]], `Favicon at ${path}`);
    assert.deepEqual(links.filter(({ rel }) => rel === "canonical").map(({ href }) => href), [canonical], `Canonical at ${path}`);
    assert.deepEqual(alternates(head, (source) => source.match(/<link\b[^>]*>/g) ?? []), languages, `Language links at ${path}`);
    assert.equal(metadata.robots, indexable ? "index, follow" : "noindex, nofollow", `Indexing at ${path}`);
    assert.equal(metadata["og:url"], canonical, `Social URL at ${path}`);
    assert(title && !titles.has(title), `Missing or duplicate page title at ${path}`);
    assert(metadata.description && !descriptions.has(metadata.description), `Missing or duplicate description at ${path}`);
    assert.deepEqual(metaTags.filter(({ name }) => name === "description").map(({ content }) => content),
      [metadata["og:description"]], `Expected one search description matching the Open Graph description at ${path}`);
    assert.equal(metadata["twitter:description"], metadata.description, `Twitter description at ${path}`);
    titles.add(title);
    descriptions.add(metadata.description);

    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1] ?? "null")?.["@graph"];
    assert(Array.isArray(graph), `Missing structured data at ${path}`);
    const personId = `${origin}/#person`;
    if (englishPath === "/") {
      const profilePage = graph.find((item) => item["@type"] === "ProfilePage");
      const person = profilePage?.mainEntity;
      const visible = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
      const localizedProfile = locale === "ar" ? arabic.profile : profile;
      assert(title.startsWith(`${localizedProfile.display_name} | `), `Homepage title name at ${path}`);
      assert(title.includes(profile.current_company.name), `Employer missing from homepage title at ${path}`);
      assert(metadata.description.includes(localizedProfile.display_name), `Homepage description name at ${path}`);
      assert(visible.includes(localizedProfile.name), `Full name missing from the homepage biography at ${path}`);
      assert.equal(person?.["@id"], personId, `Profile identity at ${path}`);
      assert.equal(person?.name, profile.display_name, `Profile name at ${path}`);
      assert.equal(person?.worksFor?.name, profile.current_company.name, `Employer in structured data at ${path}`);
      assert.deepEqual(person?.sameAs, [profile.contacts.github, profile.contacts.linkedin], `Profile links at ${path}`);
      assert.equal(profilePage?.primaryImageOfPage, portraitUrl, `Primary image at ${path}`);
      assert.equal(person?.image, portraitUrl, `Profile image in structured data at ${path}`);
      assert.equal(metadata["og:image"], portraitUrl, `Preferred preview image at ${path}`);
      assert.equal(metadata["og:site_name"], profile.display_name, `Open Graph site name at ${path}`);
      if (locale === "en") {
        const website = graph.find((item) => item["@type"] === "WebSite");
        assert.equal(website?.name, profile.display_name, "English homepage site name");
        assert.equal(website?.url, canonical, "English homepage site URL");
      }
      const images = (visible.match(/<img\b[^>]*>/g) ?? []).map(attributes);
      assert(images.some(({ src, alt }) => src === sharePortrait && alt?.includes(localizedProfile.display_name)), `Suited portrait at ${path}`);
      assert(images.some(({ src, alt }) => src === profile.portrait.path && alt), `Profile photo in the gallery at ${path}`);
      assert(!images.some(({ src, srcset }) => src?.includes(spriteSheet) || srcset?.includes(spriteSheet)), `Animation sheet in HTML images at ${path}`);
      const pageLinks = new Set((visible.match(/<a\b[^>]*>/g) ?? []).map(attributes).map(({ href }) => href));
      for (const { id } of caseStudies) {
        assert(pageLinks.has(`${path}work/${id}/`), `Case-study link missing from homepage at ${path}`);
      }
    } else {
      const study = graph.find((item) => item["@type"] === "WebPage");
      const breadcrumbs = graph.find((item) => item["@type"] === "BreadcrumbList");
      assert.equal(study?.author?.["@id"], personId, `Case-study author at ${path}`);
      assert.equal(breadcrumbs?.itemListElement?.at(-1)?.item, canonical, `Case-study breadcrumb at ${path}`);
    }
  }
}

const [robots, sitemap, favicon] = await Promise.all([
  readFile(resolve(out, "robots.txt"), "utf8"), readFile(resolve(out, "sitemap.xml"), "utf8"), readFile(resolve(out, "favicon.png")),
]);
assert(robots.includes("Allow: /"), "Crawlers must be able to read the pages");
assert.deepEqual(robots.match(/^Disallow: .*$/gm), [`Disallow: ${spriteSheet}`], "Only the animation sheet is excluded from crawling");
assert.equal(favicon.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "Expected a PNG favicon");
assert.deepEqual([favicon.readUInt32BE(16), favicon.readUInt32BE(20)], [128, 128], "Favicon dimensions");
const advertised = robots.match(/^Sitemap: .*$/gm) ?? [];
assert.deepEqual(advertised, indexable ? [`Sitemap: ${origin}/sitemap.xml`] : [], "Sitemap in robots.txt");
const entries = sitemap.match(/<url>[\s\S]*?<\/url>/g) ?? [];
assert.equal(entries.length, indexable ? expectedSitemap.size : 0, "Sitemap URL count");
for (const entry of entries) {
  const url = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
  assert(expectedSitemap.has(url), `Unexpected or duplicate sitemap URL ${url}`);
  assert.deepEqual(alternates(entry, (source) => source.match(/<xhtml:link\b[^>]*>/g) ?? []), expectedSitemap.get(url), `Sitemap languages for ${url}`);
  const images = [...entry.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(([, image]) => image);
  const isHomepage = url === `${origin}/` || url === `${origin}/ar/`;
  assert.deepEqual(images, isHomepage ? [portraitUrl] : [], `Sitemap images for ${url}`);
  expectedSitemap.delete(url);
}
await Promise.all([access(resolve(out, "favicon.ico")), access(resolve(out, `.${profile.portrait.path}`)), access(resolve(out, `.${spriteSheet}`))]);
console.log(`Search checks passed for ${titles.size} static pages and ${entries.length} sitemap URLs.`);
