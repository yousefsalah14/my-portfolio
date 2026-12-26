import Image from "next/image";
import Link from "next/link";
import arabic from "@data/arabic.json";
import activityTimeline from "@data/activity-timeline.json";
import education from "@data/education.json";
import context from "@data/portfolio-context.json";
import projects from "@data/projects.json";
import sources from "@data/sources.json";
import workTimeline from "@data/work-timeline.json";
import { AboutTabs } from "@/components/about-tabs";
import { ActionIcon } from "@/components/action-icon";
import { GalleryDialog, type GalleryImage } from "@/components/media-gallery";
import { NewTabLink } from "@/components/new-tab-link";
import { SectionHeading } from "@/components/section-heading";
import { WorkBrowser } from "@/components/work-browser";
import { labels } from "@/lib/labels";
import { portfolioPath, type Locale } from "@/lib/locale";
import { portfolioProfile } from "@/lib/portfolio-profile";
import { localizeProject } from "@/lib/portfolio-work";
import styles from "@/styles/about-work.module.css";

type Program = NonNullable<(typeof workTimeline.items)[number]["programs"]>[number];

type Entry = {
  id: string;
  title: string;
  subtitle: string;
  start: string | null;
  end: string | null;
  current?: boolean;
  contextPeriod?: string;
  credentialIssued?: string;
  companyUrl?: string | null;
  companyLogo?: string;
  icon?: "education" | "volunteering" | "award" | "judging";
  companyDescription?: string;
  summary: string | null;
  grade?: string;
  projectIds?: string[];
  programs?: Program[];
  gallery?: { title: string; images: GalleryImage[] };
};

const dateFormat: Intl.DateTimeFormatOptions = { month: "short", year: "numeric", timeZone: "UTC" };
const monthAndYear = { en: new Intl.DateTimeFormat("en", dateFormat), ar: new Intl.DateTimeFormat("ar-EG", dateFormat) };

function DateLabel({ date, locale }: { date: string; locale: Locale }) {
  const label = date.length === 7 ? monthAndYear[locale].format(new Date(`${date}-01T00:00:00Z`)) : date;
  return <time dateTime={date}>{label}</time>;
}

function DateRange({ start, end, current, contextPeriod, credentialIssued, locale }: Entry & { locale: Locale }) {
  const copy = labels[locale].about;
  if (contextPeriod) return <>{copy.during} <bdi dir="ltr">{contextPeriod}</bdi></>;
  if (credentialIssued && !start && !end) return <>{copy.certificateIssued} <DateLabel date={credentialIssued} locale={locale} /></>;

  return (
    <>
      {start && <DateLabel date={start} locale={locale} />}
      {start && (end || current) && " – "}
      {current ? copy.present : end && <DateLabel date={end} locale={locale} />}
    </>
  );
}

function ProjectLinks({ projectIds = [], locale }: { projectIds?: string[]; locale: Locale }) {
  const relatedProjects = projectIds.flatMap((id) => {
    const project = projectById.get(id);
    return project ? [localizeProject(project, locale)] : [];
  });
  if (!relatedProjects.length) return null;

  return (
    <ul className={styles.projects} aria-label={labels[locale].about.projects} role="list" data-panel-piece>
      {relatedProjects.map(({ id, name, production_url, tier }) => (
        <li key={id}>
          {tier === "featured"
            ? <Link href={portfolioPath(locale, id)} prefetch={false}><bdi>{name}</bdi> <ActionIcon name="right" /></Link>
            : production_url
              ? <NewTabLink locale={locale} href={production_url}><bdi>{name}</bdi> <ActionIcon name="external" /></NewTabLink>
              : <bdi>{name}</bdi>}
        </li>
      ))}
    </ul>
  );
}

function EntryHeading({ entry, locale }: { entry: Entry; locale: Locale }) {
  return (
    <div className={styles.entryHeading} data-panel-piece>
      {entry.icon && (
        <span className={styles.entryIcon} aria-hidden="true"><ActionIcon name={entry.icon} /></span>
      )}
      <div>
        <h3>
          {entry.companyUrl
            ? <NewTabLink locale={locale} href={entry.companyUrl} data-company-link><bdi lang="en">{entry.title}</bdi> <ActionIcon name="external" /></NewTabLink>
            : <bdi>{entry.title}</bdi>}
        </h3>
        <p className={styles.subtitle}><bdi>{entry.subtitle}</bdi></p>
      </div>
    </div>
  );
}

function EntryContent({ entry, locale, hideHeading = false }: { entry: Entry; locale: Locale; hideHeading?: boolean }) {
  const copy = labels[locale];
  return (
    <div className={styles.entryContent}>
      {!hideHeading && <EntryHeading entry={entry} locale={locale} />}
      {entry.companyDescription ? (
        <dl className={styles.roleFacts} data-panel-piece>
          <div>
            <dt>{copy.company}</dt>
            <dd>{entry.companyDescription}</dd>
          </div>
          {entry.summary && (
            <div>
              <dt>{copy.about.role}</dt>
              <dd>{entry.summary}</dd>
            </div>
          )}
        </dl>
      ) : entry.summary && <p className={styles.summary} data-panel-piece>{entry.summary}</p>}
      {entry.grade && <p className={styles.grade} data-panel-piece>{entry.grade}</p>}
      <ProjectLinks locale={locale} projectIds={entry.projectIds} />
      {!!entry.programs?.length && (
        <div className={styles.programs}>
          {entry.programs.map((program) => (
            <section className={styles.program} key={program.id}>
              <h4><bdi lang="en">{program.name}</bdi></h4>
              <p className={styles.programRole}><bdi lang={locale}>{program.role}</bdi></p>
              {program.features.length > 0 && (
                <ul className={styles.programFeatures}>
                  {program.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              )}
              <ul className={styles.programHighlights} aria-label={copy.about.programResults(program.name)} role="list">
                {program.highlights.map(({ text, source_ids }) => (
                  <li key={text}>
                    <p>{text}</p>
                    <div className={styles.programSources}>
                      {source_ids.map((id) => {
                        const source = sourceById.get(id);
                        if (!source?.url || !source.label) return null;

                        return (
                          <NewTabLink locale={locale} key={id} href={source.url}>
                            {locale === "ar" ? arabicSourceLabels[id] ?? source.label : source.label} <ActionIcon name="external" />
                          </NewTabLink>
                        );
                      })}
                    </div>
                  </li>
                ))}
              </ul>
              <ProjectLinks locale={locale} projectIds={program.project_ids} />
            </section>
          ))}
        </div>
      )}
      {entry.gallery && (
        <div className={styles.entryGallery}>
          <GalleryDialog {...entry.gallery} locale={locale} />
        </div>
      )}
    </div>
  );
}

function Entries({ entries, locale }: { entries: Entry[]; locale: Locale }) {
  return (
    <ol className={styles.entries} role="list">
      {entries.map((entry) => (
        <li key={entry.id} className={styles.entry}>
          <article className={styles.card}>
            <div className={styles.entryMeta} data-panel-piece>
              <span><DateRange {...entry} locale={locale} /></span>
              {entry.companyLogo && (
                <Image className={styles.entryLogo} src={entry.companyLogo} alt="" width={56} height={56} loading="lazy" unoptimized />
              )}
            </div>
            <EntryContent entry={entry} locale={locale} />
          </article>
        </li>
      ))}
    </ol>
  );
}

const projectById = new Map(projects.items.map((project) => [project.id, project]));
const sourceById = new Map(sources.items.map((source) => [source.id, source]));
const confidentialTotals = workTimeline.items.reduce(
  (totals, { confidential_project_totals: confidential }) => ({
    projects: totals.projects + (confidential?.production_projects ?? 0),
    clients: totals.clients + (confidential?.additional_clients ?? 0),
  }),
  { projects: 0, clients: 0 },
);
const productionProjectCount = projects.items.filter((project) => project.production_url || project.previously_in_production).length + confidentialTotals.projects;
const clientCount = new Set([
  ...workTimeline.items.filter(({ kind }) => kind === "employment").map(({ company }) => company),
  ...projects.items.flatMap(({ client }) => client ? [client] : []),
]).size + confidentialTotals.clients;

const arabicWork: Record<string, { summary: string; company_description: string; role: string }> = arabic.work;
const arabicActivities: Record<string, { title: string; summary: string }> = arabic.activities;
const arabicEducation: Record<string, Pick<(typeof education.items)[number], "institution" | "degree" | "faculty" | "grade">> = arabic.education;
const arabicPrograms: Record<string, { role: string; features: string[]; highlights: string[] }> = arabic.programs;
const arabicCaptions: Record<string, string> = arabic.experience_captions;
const arabicSourceLabels: Record<string, string> = arabic.source_labels;

function entryGallery(locale: Locale, subject: string, images?: GalleryImage[]) {
  if (!images) return undefined;

  return {
    title: labels[locale].about.gallery(subject),
    images: locale === "en" ? images : images.map((image) => ({ ...image, caption: arabicCaptions[image.path] ?? image.caption })),
  };
}

function localizedProgram(program: Program): Program {
  const copy = arabicPrograms[program.id];
  return copy ? {
    ...program,
    role: copy.role,
    features: copy.features,
    highlights: program.highlights.map((item, index) => ({ ...item, text: copy.highlights[index] ?? item.text })),
  } : program;
}

function experienceEntries(locale: Locale): Entry[] {
  return workTimeline.items.map((role) => {
    const programProjectIds = new Set(role.programs?.flatMap((program) => program.project_ids));
    const activity = activityTimeline.items.find(({ related_work_id }) => related_work_id === role.id);
    const copy = locale === "ar" ? arabicWork[role.id] : undefined;
    const activityCopy = locale === "ar" && activity ? arabicActivities[activity.id] : undefined;

    return {
      id: role.id,
      title: role.company,
      subtitle: copy?.role ?? role.role,
      start: role.start,
      end: role.end,
      current: role.is_current,
      credentialIssued: role.credential_issued,
      companyUrl: role.company_url,
      companyLogo: role.company_logo?.path,
      companyDescription: copy?.company_description ?? role.company_description,
      programs: locale === "ar" ? role.programs?.map(localizedProgram) : role.programs,
      gallery: entryGallery(locale, role.company, role.gallery),
      summary: activityCopy?.summary ?? copy?.summary ?? activity?.summary ?? role.summary,
      projectIds: role.project_ids.filter((id) => !programProjectIds.has(id)),
    };
  });
}

function educationEntries(locale: Locale): Entry[] {
  return education.items.map((record) => {
    const copy = (locale === "ar" && arabicEducation[record.id]) || record;
    return {
      id: record.id,
      title: copy.institution,
      subtitle: copy.degree,
      start: record.start,
      end: record.end,
      summary: copy.faculty,
      grade: copy.grade,
      icon: "education",
    };
  });
}

const activityIcons: Record<string, Entry["icon"]> = {
  volunteering: "volunteering",
  award: "award",
  judging: "judging",
};

const activityLogos = new Map(
  activityTimeline.items.flatMap(({ organization, organization_logo }) =>
    organization_logo ? [[organization, organization_logo.path]] : [],
  ),
);

function activityEntries(locale: Locale): Entry[] {
  return activityTimeline.items.filter((activity) => !activity.related_work_id).map((activity) => {
    const copy = (locale === "ar" && arabicActivities[activity.id]) || activity;
    return {
      id: activity.id,
      title: copy.title,
      subtitle: activity.organization,
      start: activity.start,
      end: activity.end,
      contextPeriod: activity.context_period,
      summary: copy.summary,
      companyLogo: activity.organization_logo?.path ?? activityLogos.get(activity.organization),
      icon: activityIcons[activity.kind],
      gallery: entryGallery(locale, activity.organization, activity.gallery),
    };
  });
}

function StatValue({ value, suffix }: { value: number; suffix?: string }) {
  return (
    <dd>
      <bdi className="sr-only" dir="ltr">{value}{suffix}</bdi>
      <bdi aria-hidden="true" dir="ltr">
        <span className={styles.statNumber} data-count-to={value}>{value}</span>{suffix}
      </bdi>
    </dd>
  );
}

export function AboutWork({ locale }: { locale: Locale }) {
  const profile = portfolioProfile(locale);
  const copy = labels[locale].about;
  const { compactImage, spriteSheet } = context.design_direction.character.greeting;
  const profileDetails = (
    <dl className={styles.profileDetails}>
      <div>
        <dt>{copy.interests}</dt>
        <dd>{profile.interests.map((interest, index) => (
          <span key={interest}>{index > 0 && " · "}<bdi>{interest}</bdi></span>
        ))}</dd>
      </div>
      <div>
        <dt>{copy.languages}</dt>
        <dd>{profile.languages.map(({ name, level }) => `${name} (${level})`).join(locale === "ar" ? "، " : ", ")}</dd>
      </div>
    </dl>
  );

  return (
    <section className={`container ${styles.section}`} id="about" aria-labelledby="about-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <div className={styles.profile}>
        <div className={styles.profileCopy}>
          <SectionHeading className={styles.title} id="about-title">{labels[locale].nav.about}</SectionHeading>
          <p className={styles.bio} data-reveal="copy">{profile.bio}</p>
          <div className={styles.desktopProfile} data-reveal="copy">{profileDetails}</div>
        </div>
        <div className={styles.profileAside}>
          <div className={styles.portraitFrame} data-scroll-media="portrait">
            <picture>
              <source media="(width < 56rem)" srcSet={context.design_direction.character.compactPortrait}/>
              <Image
                className={styles.profilePortrait}
                src={context.design_direction.character.sharePortrait}
                alt={copy.portrait}
                width={640}
                height={640}
                loading="lazy"
                unoptimized
              />
            </picture>
          </div>
          <details className={styles.mobileProfile}>
            <summary>{copy.interestsAndLanguages} <ActionIcon name="chevron" /></summary>
            {profileDetails}
          </details>
        </div>
      </div>
      <dl className={styles.stats} data-count-group>
        <div>
          <dt>{copy.productionProjects}</dt>
          <StatValue value={productionProjectCount} />
        </div>
        <div>
          <dt>{copy.experience}</dt>
          <StatValue value={profile.minimum_years_of_experience} suffix="+" />
        </div>
        <div>
          <dt>{copy.clients}</dt>
          <StatValue value={clientCount} />
        </div>
      </dl>
      <div className={styles.experience}>
        <span className={styles.anchor} id="work" aria-hidden="true" />
        <span className={styles.anchor} id="experience" aria-hidden="true" />
        <AboutTabs locale={locale} tabs={[
          {
            id: "work",
            label: copy.workExperience,
            shortLabel: copy.work,
            content: (
              <WorkBrowser locale={locale} character={{ compactImage, spriteSheet }} roles={experienceEntries(locale).map((entry) => ({
                id: entry.id,
                company: entry.title,
                logo: entry.companyLogo,
                year: entry.start?.slice(0, 4),
                dates: <DateRange {...entry} locale={locale} />,
                heading: <EntryHeading entry={entry} locale={locale} />,
                details: <EntryContent entry={entry} locale={locale} hideHeading />,
              }))} />
            ),
          },
          { id: "education", label: copy.education, content: <Entries entries={educationEntries(locale)} locale={locale} /> },
          { id: "volunteering", label: copy.volunteering, content: <Entries entries={activityEntries(locale)} locale={locale} /> },
        ]} />
      </div>
    </section>
  );
}
