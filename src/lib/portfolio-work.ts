import arabic from "@data/arabic.json";
import categories from "@data/categories.json";
import projects from "@data/projects.json";
import skills from "@data/skills.json";
import { portfolioPath, type Locale } from "@/lib/locale";

type ProjectRecord = (typeof projects.items)[number];
export type Project = Omit<ProjectRecord, "screenshots"> & { screenshots: ProjectRecord["screenshots"][number][] };
export type SkillDetails = { id: string | null; name: string; icon: string | null };

const skillsByName = new Map<string, SkillDetails>(skills.items.map(({ id, name, icon }) => [
  name, { id, name, icon: icon?.path ?? null },
]));

export function describeSkills(names: readonly string[]): SkillDetails[] {
  return names.map((name) => skillsByName.get(name) ?? { id: null, name, icon: null });
}

export const featuredProjects = projects.items.filter(({ tier }) => tier === "featured");
export const featuredCategories = categories.projects.filter(({ id }) => (
  featuredProjects.some((project) => project.category_id === id)
));

const arabicProjects: Record<string, Pick<Project, "name" | "category" | "summary" | "description" | "seo_description" | "contribution" | "production_note" | "capabilities"> & {
  captions: Record<string, string>;
}> = arabic.projects;

export function localizeProject(project: Project, locale: Locale): Project {
  const localized = arabicProjects[project.id];
  if (locale === "en" || !localized) return project;

  const { captions, ...copy } = localized;
  return {
    ...project,
    ...copy,
    screenshots: project.screenshots.map((image) => ({ ...image, caption: captions[image.path] ?? image.caption })),
  };
}

export function projectCategories(locale: Locale) {
  if (locale === "en") return featuredCategories;

  const localized: Record<string, string> = arabic.project_categories;
  return featuredCategories.map(({ id, label }) => ({ id, label: localized[id] ?? label }));
}

export function projectCover(project: Project) {
  return project.screenshots.find(({ path }) => path === project.cover_image) ?? project.screenshots[0];
}

export function projectPreview(record: Project, locale: Locale) {
  const project = localizeProject(record, locale);
  const cover = projectCover(project);

  return {
    id: project.id,
    name: project.name,
    category: project.category,
    skills: project.skills.slice(0, 3),
    categoryId: project.category_id,
    href: portfolioPath(locale, project.id),
    capabilities: project.capabilities,
    description: project.summary ?? project.description,
    contribution: project.contribution,
    productionUrl: project.production_url,
    artwork: project.spotlight?.image ?? cover?.path,
    foreground: project.spotlight?.foreground,
    secondary: project.secondary_preview ?? project.screenshots.findLast((image) => image.path !== cover?.path)?.path,
    cover: cover ? {
      path: cover.path,
      preview: project.preview_image ?? cover.path,
      caption: cover.caption,
    } : null,
  };
}

export type ProjectPreview = ReturnType<typeof projectPreview>;
