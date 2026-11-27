import categories from "@data/categories.json";
import projects from "@data/projects.json";
import skills from "@data/skills.json";

export type Project = (typeof projects.items)[number];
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

export function projectPath(id: string) {
  return `/work/${id}/`;
}

export function projectCover(project: Project) {
  return project.screenshots.find(({ path }) => path === project.cover_image) ?? project.screenshots[0];
}

export function projectPreview(project: Project) {
  const cover = projectCover(project);

  return {
    id: project.id,
    name: project.name,
    category: project.category,
    categoryId: project.category_id,
    href: projectPath(project.id),
    company: project.company,
    client: project.client,
    description: project.description,
    contribution: project.contribution,
    productionUrl: project.production_url,
    skills: describeSkills(project.skills),
    cover: cover ? {
      path: cover.path,
      preview: project.preview_image ?? cover.path,
      caption: cover.caption,
      local: cover.kind === "local_source_preview",
    } : null,
  };
}

export type ProjectPreview = ReturnType<typeof projectPreview>;
