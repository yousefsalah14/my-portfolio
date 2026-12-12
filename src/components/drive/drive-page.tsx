import type { Metadata } from "next";
import arabic from "@data/arabic.json";
import context from "@data/portfolio-context.json";
import narration from "@data/drive.json";
import education from "@data/education.json";
import services from "@data/services.json";
import skills from "@data/skills.json";
import social from "@data/social-links.json";
import timeline from "@data/work-timeline.json";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";
import { portfolioRoles } from "@/lib/portfolio-roles";
import { portfolioTestimonials } from "@/lib/portfolio-testimonials";
import { featuredProjects, projectPreview } from "@/lib/portfolio-work";
import { Drive } from "./drive";
import { driveCopy, type Stop } from "./route";

export function driveMetadata(locale: Locale): Metadata {
  return {
    title: `${driveCopy[locale].title} | ${portfolioProfile(locale).display_name}`,
    description: driveCopy[locale].description,
    robots: { index: false, follow: false },
  };
}

export function DrivePage({ locale }: { locale: Locale }) {
  const profile = portfolioProfile(locale);
  const stories: Record<string, string> = narration[locale];
  const home = portfolioPath(locale);
  const titles: Record<string, string> = labels[locale].nav;
  const copy = driveCopy[locale];
  const quotes = portfolioTestimonials(locale);
  const works = [...timeline.items].sort((a, b) => a.start.localeCompare(b.start));
  const employers = works.map((job) => ({ name: job.company, logo: job.company_logo?.path ?? null }));
  const tools = skills.preview_skill_ids.flatMap((id) =>
    skills.items
      .filter((item) => item.id === id)
      .map((item) => ({ name: item.name, logo: item.icon?.path ?? null })),
  );
  const translations: Record<string, { role: string }> = arabic.work;
  const study = locale === "ar" ? arabic.education["helwan-bsc"] : education.items[0];
  const quote = quotes.find((item) => item.quote);
  const offers: Record<string, { title: string }> = arabic.services.items;
  const details: Record<string, Pick<Stop, "text" | "items">> = {
    about: {
      text: [study.institution, study.degree, study.grade].join(" · "),
      items: [...works]
        .reverse()
        .map((job) => `${job.company} · ${locale === "ar" ? translations[job.id].role : job.role}`),
    },
    roles: {
      text: portfolioRoles(locale).heading,
      items: portfolioRoles(locale).groups.flatMap((group) => group.items.map((role) => role.title)),
    },
    services: {
      text: (locale === "ar" ? arabic.services : services).intro,
      items: services.items.map((item) => (locale === "ar" ? offers[item.id] : item).title),
    },
    projects: { text: "", items: [] },
    skills: { text: "", items: tools.map((tool) => tool.name) },
    testimonials: {
      text: quote?.quote ?? "",
      items: quote
        ? [[quote.name, quote.role, quote.company].filter(Boolean).join(" · ")]
        : quotes.map((person) => person.name),
    },
    contact: { text: labels[locale].contact.intro, items: [] },
  };
  const stops = context.navigation
    .filter(({ id }) => id !== "testimonials" || quotes.length)
    .map(({ id }, i): Stop => ({
      id,
      story: stories[id],
      title: titles[id],
      place: copy.places[id],
      href: home + "#" + id,
      projectSign: id === "projects" ? (featuredProjects[0]?.name ?? titles[id]) : "",
      employer: employers[i % employers.length],
      skill: tools[i % tools.length],
      ...details[id],
    }));
  const projects = featuredProjects.map((record) => {
    const { name, contribution, description, href, cover } = projectPreview(record, locale);
    return {
      name,
      text: contribution || description,
      href,
      image: cover?.preview,
      label: cover?.local ? labels[locale].projects.localPreview : undefined,
    };
  });
  const contacts = social.items
    .filter((item) => item.kind === "contact")
    .map(({ label, url }) => ({ label, url }));
  return (
    <>
      <noscript>
        <nav style={{ padding: "2rem" }}>
          <a href={home}>{copy.exit}</a>
          {stops.map((item) => (
            <p key={item.id}>
              <a href={item.href}>{item.title}</a>
            </p>
          ))}
        </nav>
      </noscript>
      <Drive
        locale={locale}
        name={profile.display_name}
        avatar={context.design_direction.character.avatar}
        stops={stops}
        projects={projects}
        contacts={[...contacts, { label: labels[locale].downloadCv, url: profile.cv.pdf }]}
      />
    </>
  );
}
