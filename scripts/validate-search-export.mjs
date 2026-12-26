import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

// The VPS workflow runs this after building the static export.
if (process.env.PORTFOLIO_STATIC_EXPORT !== "1") process.exit(0);

const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const indexable = process.env.SITE_INDEXABLE === "true";
assert(!indexable || configuredOrigin, "The indexable export needs an explicit canonical origin");
const out = resolve("out");
const readData = async (file) => JSON.parse(await readFile(resolve("data", file), "utf8"));
const [profile, arabic, projects, context, roles, workflow, skills] = await Promise.all([
  readData("profile.json"), readData("arabic.json"), readData("projects.json"), readData("portfolio-context.json"),
  readData("roles.json"), readData("process.json"), readData("skills.json"),
]);
const origin = new URL(configuredOrigin || profile.contacts.portfolio).origin;
if (indexable) assert.equal(`${origin}/`, profile.contacts.portfolio, "Published origin must match the CV portfolio link");
const caseStudies = projects.items.filter(({ tier }) => tier === "featured");
const portraitUrl = new URL(profile.portrait.path, origin).href;
const shareImage = "/opengraph-image.png";
const { sharePortrait, greeting: { spriteSheet, waveSheet, compactImage } } = context.design_direction.character;
const titles = new Set();
const descriptions = new Set();
const expectedSitemap = new Map();
const expectedAssets = new Set(["/favicon.ico", profile.portrait.path, profile.cv.pdf, spriteSheet, waveSheet, compactImage, shareImage]);
const escapedCharacters = { "&amp;": "&", "&quot;": '"', "&#x27;": "'", "&lt;": "<", "&gt;": ">" };

function decodeHtml(value) {
  return value.replace(/&(?:amp|quot|#x27|lt|gt);/g, (entity) => escapedCharacters[entity]);
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/\s+([\w:-]+)="([^"]*)"/g)]
    .map(([, name, value]) => [name.toLowerCase(), decodeHtml(value)]));
}

function alternates(html, tags) {
  return Object.fromEntries(tags(html).map(attributes)
    .filter(({ rel, hreflang }) => rel === "alternate" && hreflang)
    .map(({ hreflang, href }) => [hreflang, href]));
}

for (const project of [null, ...caseStudies]) {
  const englishPath = project ? `/work/${project.id}/` : "/";
  const languagePaths = { en: englishPath, ar: `/ar${englishPath}` };
  const languages = { en: origin + languagePaths.en, ar: origin + languagePaths.ar, "x-default": origin + englishPath };
  const cover = project?.screenshots.find(({ path }) => path === project.cover_image) ?? project?.screenshots[0];
  const coverUrl = cover ? new URL(cover.path, origin).href : undefined;
  const sitemapImages = project ? (coverUrl ? [coverUrl] : []) : [portraitUrl];
  if (cover) expectedAssets.add(cover.path);

  for (const [locale, path] of Object.entries(languagePaths)) {
    const canonical = languages[locale];
    const localizedProfile = locale === "ar" ? arabic.profile : profile;
    const localizedProject = project && (locale === "ar" ? arabic.projects[project.id] : project);
    assert(!project || localizedProject, `Missing case-study translation at ${path}`);
    const expectedDescription = (localizedProject ?? localizedProfile).seo_description;
    expectedSitemap.set(canonical, { languages, images: sitemapImages });
    const html = await readFile(resolve(out, `.${path}index.html`), "utf8");
    assert(!html.includes("github.com/yousefsalah14"), `GitHub link exposed at ${path}`);
    const document = attributes(html.match(/<html\b[^>]*>/)?.[0] ?? "");
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1] ?? "";
    const title = decodeHtml(head.match(/<title>([^<]+)<\/title>/)?.[1] ?? "");
    const metaTags = (head.match(/<meta\b[^>]*>/g) ?? []).map(attributes);
    const metadata = Object.fromEntries(metaTags.map(({ name, property, content }) => [name ?? property, content]));
    const links = (head.match(/<link\b[^>]*>/g) ?? []).map(attributes);

    assert.equal(document.lang, locale, `Page language at ${path}`);
    assert.equal(document.dir, locale === "ar" ? "rtl" : "ltr", `Page direction at ${path}`);
    const home = locale === "ar" ? `${origin}/ar/` : `${origin}/`;
    assert.equal(metadata.author, localizedProfile.display_name, `Localized author at ${path}`);
    assert.equal(links.find(({ rel }) => rel === "author")?.href, home, `Author link at ${path}`);
    assert(html.includes(`href="${new URL(home).pathname}#roles"`), `Roles navigation at ${path}`);
    assert.deepEqual(links.filter(({ rel }) => rel === "icon").map(({ href, type, sizes }) => [href, type, sizes]),
      [["/favicon.png", "image/png", "128x128"]], `Favicon at ${path}`);
    assert.deepEqual(links.filter(({ rel }) => rel === "canonical").map(({ href }) => href), [canonical], `Canonical at ${path}`);
    assert.deepEqual(alternates(head, (source) => source.match(/<link\b[^>]*>/g) ?? []), languages, `Language links at ${path}`);
    assert.equal(metadata.robots, indexable ? "index, follow" : "noindex, nofollow", `Indexing at ${path}`);
    assert.equal(metadata["og:url"], canonical, `Social URL at ${path}`);
    assert.equal(metadata["og:locale"], locale === "ar" ? "ar_EG" : "en_US", `Open Graph locale at ${path}`);
    assert.equal(metadata["og:locale:alternate"], locale === "ar" ? "en_US" : "ar_EG", `Open Graph alternate locale at ${path}`);
    assert(title && !titles.has(title), `Missing or duplicate page title at ${path}`);
    assert(metadata.description && !descriptions.has(metadata.description), `Missing or duplicate description at ${path}`);
    assert.deepEqual(metaTags.filter(({ name }) => name === "description").map(({ content }) => content),
      [expectedDescription], `Expected one localized search description at ${path}`);
    for (const prefix of ["og", "twitter"]) {
      assert.equal(metadata[`${prefix}:title`], title, `${prefix} title at ${path}`);
      assert.equal(metadata[`${prefix}:description`], expectedDescription, `${prefix} description at ${path}`);
    }
    titles.add(title);
    descriptions.add(metadata.description);

    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1] ?? "null")?.["@graph"];
    assert(Array.isArray(graph), `Missing structured data at ${path}`);
    const page = graph.find((item) => item["@type"] === (project ? "WebPage" : "ProfilePage"));
    assert.equal(page?.url, canonical, `Page URL in structured data at ${path}`);
    assert.equal(page?.inLanguage, locale, `Page language in structured data at ${path}`);
    assert.equal(page?.description, expectedDescription, `Description in structured data at ${path}`);
    const personId = `${origin}/#person`;
    if (!project) {
      const person = page?.mainEntity;
      const visible = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
      assert(title.startsWith(`${localizedProfile.display_name} | `), `Homepage title name at ${path}`);
      assert(title.includes(localizedProfile.title), `Role missing from homepage title at ${path}`);
      assert(title.includes(profile.current_company.name), `Employer missing from homepage title at ${path}`);
      assert(title.includes(localizedProfile.location.city), `City missing from homepage title at ${path}`);
      assert(metadata.description.includes(localizedProfile.display_name), `Homepage description name at ${path}`);
      assert(visible.includes(localizedProfile.name), `Full name missing from the homepage biography at ${path}`);
      assert.equal(person?.["@id"], personId, `Profile identity at ${path}`);
      assert.equal(person?.name, profile.display_name, `Profile name at ${path}`);
      assert.equal(person?.jobTitle, localizedProfile.title, `Profile role at ${path}`);
      assert.deepEqual(person?.knowsLanguage, localizedProfile.languages.map(({ name }) => name), `Spoken languages at ${path}`);
      const steps = locale === "ar" ? arabic.process.steps : workflow.steps;
      assert.equal(visible.match(/aria-controls="step-\d+"/g)?.length, steps.length, `Each process step has a button at ${path}`);
      const processText = decodeHtml(visible.match(/<section\b[^>]*id="process"[^>]*>([\s\S]*?)<\/section>/)?.[1]?.replace(/<[^>]+>/g, "") ?? "");
      for (const { title, body, result } of steps) {
        assert([title, body, result].every((value) => processText.includes(value)), `Missing work step at ${path}: ${title}`);
      }
      assert.equal(visible.match(/aria-controls="project-results"/g)?.length, 3, `Gallery, Grid and List choices at ${path}`);
      const toolkit = visible.match(/<section\b[^>]*id="skills"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
      assert(toolkit.includes('id="skill-tools"') && !toolkit.includes('/projects/') && !toolkit.includes('/work/'), `Skills only at ${path}`);
      assert.equal(toolkit.match(/aria-controls="skill-display"/g)?.length, skills.preview_skill_ids.length, `Skill choices at ${path}`);
      for (const id of skills.preview_skill_ids) {
        const tool = skills.items.find((item) => item.id === id);
        assert(tool && toolkit.includes(tool.name), `Missing skill ${id} at ${path}`);
      }
      const section = visible.match(/<section\b[^>]*id="roles"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
      const text = decodeHtml(section.replace(/<[^>]+>/g, ""));
      const items = roles.groups.flatMap(({ items }) => items).map((item) => locale === "ar" ? arabic.roles.items[item.id] : item);
      assert.equal(section.match(/<li\b[^>]*data-role=/g)?.length, items.length, `Individual role cards at ${path}`);
      assert.equal(page.hasPart?.["@id"], `${canonical}#roles`, `Roles section URL at ${path}`);
      assert.deepEqual(page.hasPart?.mainEntity?.itemListElement?.map(({ name }) => name), items.map(({ title }) => title),
        `Localized role list at ${path}`);
      assert(text.includes(page.hasPart.name), `Visible roles heading at ${path}`);
      for (const { title, summary } of items) {
        assert(text.includes(title) && text.includes(summary), `Missing visible role at ${path}: ${title}`);
      }
      assert.equal(person?.worksFor?.name, profile.current_company.name, `Employer in structured data at ${path}`);
      assert.deepEqual(person?.sameAs, [profile.contacts.linkedin], `Profile links at ${path}`);
      assert.equal(page?.primaryImageOfPage?.url, portraitUrl, `Primary image at ${path}`);
      assert.equal(person?.image, portraitUrl, `Profile image in structured data at ${path}`);
      assert.equal(metadata["og:site_name"], profile.display_name, `Open Graph site name at ${path}`);
      for (const prefix of ["og", "twitter"]) {
        assert.equal(metadata[`${prefix}:image`], new URL(shareImage, origin).href, `${prefix} share card at ${path}`);
        const alt = metadata[`${prefix}:image:alt`];
        assert(alt?.includes(localizedProfile.display_name) && alt.includes(localizedProfile.title),
          `${prefix} share card name and title at ${path}`);
      }
      assert.equal(metadata["og:image:type"], "image/png", `Open Graph image type at ${path}`);
      assert.equal(metadata["og:image:width"], "1200", `Open Graph image width at ${path}`);
      assert.equal(metadata["og:image:height"], "630", `Open Graph image height at ${path}`);
      const website = graph.find((item) => item["@type"] === "WebSite");
      assert.equal(website?.name, profile.display_name, `Site name at ${path}`);
      assert.equal(website?.url, languages.en, `Website origin at ${path}`);
      assert(website?.alternateName.includes(arabic.profile.display_name), "Arabic alias for the site name");
      const images = (visible.match(/<img\b[^>]*>/g) ?? []).map(attributes);
      assert(images.some(({ src, alt }) => src === sharePortrait && alt?.includes(localizedProfile.display_name)), `Suited portrait at ${path}`);
      assert(images.some(({ src, alt }) => src === profile.portrait.path && alt), `Profile photo in the gallery at ${path}`);
      for (const sheet of [spriteSheet, waveSheet]) {
        assert(!images.some(({ src, srcset }) => src?.includes(sheet) || srcset?.includes(sheet)), `Animation sheet in HTML images at ${path}`);
      }
      const pageLinks = new Set((visible.match(/<a\b[^>]*>/g) ?? []).map(attributes).map(({ href }) => href));
      assert(pageLinks.has(profile.cv.pdf), `CV link missing from homepage at ${path}`);
      const drivePath = `${path}drive/`;
      const hero = visible.match(/<section\b[^>]*id="hero"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
      assert(hero.includes(`href="${drivePath}"`), `Missing interactive portfolio link in the hero at ${path}`);
      const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? "";
      const headerLinks = (header.match(/<a\b[^>]*>/g) ?? []).map(attributes);
      assert(headerLinks.some((link) => link.href === drivePath && link["aria-label"]),
        `Accessible interactive portfolio button missing at ${path}`);
      const drive = await readFile(resolve(out, `.${drivePath}index.html`), "utf8");
      assert(drive.includes('name="robots" content="noindex'), `Interactive view must remain unindexed at ${drivePath}`);
      assert(drive.includes(`href="${path}"`), `Missing portfolio exit at ${drivePath}`);
      for (const { id } of caseStudies) {
        assert(pageLinks.has(`${path}work/${id}/`), `Case-study link missing from homepage at ${path}`);
      }
    } else {
      for (const screenshot of project.screenshots) expectedAssets.add(screenshot.path);
      const breadcrumbs = graph.find((item) => item["@type"] === "BreadcrumbList");
      assert(title.includes(localizedProject.name) && title.includes(localizedProject.category) && title.endsWith(localizedProfile.display_name),
        `Localized case-study title at ${path}`);
      assert.equal(page?.author?.["@id"], personId, `Case-study author at ${path}`);
      assert.equal(page?.author?.url, home, `Localized case-study author URL at ${path}`);
      assert.deepEqual((page.mentions ?? []).map(({ name }) => name), project.skills, `Case-study technology mentions at ${path}`);
      assert.equal(breadcrumbs?.itemListElement?.at(-1)?.item, canonical, `Case-study breadcrumb at ${path}`);
      if (cover) {
        const caption = locale === "ar" ? localizedProject.captions[cover.path] : cover.caption;
        assert.equal(page?.primaryImageOfPage?.url, coverUrl, `Case-study primary image at ${path}`);
        for (const prefix of ["og", "twitter"]) {
          assert.equal(metadata[`${prefix}:image`], coverUrl, `${prefix} case-study image at ${path}`);
          assert.equal(metadata[`${prefix}:image:alt`], caption, `${prefix} case-study image alt at ${path}`);
        }
      }
    }
  }
}

const [robots, sitemap, favicon] = await Promise.all([
  readFile(resolve(out, "robots.txt"), "utf8"), readFile(resolve(out, "sitemap.xml"), "utf8"), readFile(resolve(out, "favicon.png")),
]);
assert(robots.includes("Allow: /"), "Crawlers must be able to read the pages");
assert.deepEqual(robots.match(/^Disallow: .*$/gm), [`Disallow: ${spriteSheet}`, `Disallow: ${waveSheet}`], "Only animation sheets are excluded from crawling");
assert.equal(favicon.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "Expected a PNG favicon");
assert.deepEqual([favicon.readUInt32BE(16), favicon.readUInt32BE(20)], [128, 128], "Favicon dimensions");
const advertised = robots.match(/^Sitemap: .*$/gm) ?? [];
assert.deepEqual(advertised, indexable ? [`Sitemap: ${origin}/sitemap.xml`] : [], "Sitemap in robots.txt");
const entries = sitemap.match(/<url>[\s\S]*?<\/url>/g) ?? [];
assert.equal(entries.length, indexable ? expectedSitemap.size : 0, "Sitemap URL count");
for (const entry of entries) {
  const url = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const expected = expectedSitemap.get(url);
  assert(expected, `Unexpected or duplicate sitemap URL ${url}`);
  assert.deepEqual(alternates(entry, (source) => source.match(/<xhtml:link\b[^>]*>/g) ?? []), expected.languages, `Sitemap languages for ${url}`);
  const images = [...entry.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(([, image]) => image);
  assert.deepEqual(images, expected.images, `Sitemap images for ${url}`);
  expectedSitemap.delete(url);
}
await Promise.all([...expectedAssets].map((path) => access(resolve(out, `.${path}`))));
console.log(`Search checks passed for ${titles.size} portfolio pages, 2 drive pages and ${entries.length} sitemap URLs.`);
