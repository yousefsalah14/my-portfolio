import Image from "next/image";
import activityTimeline from "@data/activity-timeline.json";
import education from "@data/education.json";
import context from "@data/portfolio-context.json";
import profile from "@data/profile.json";
import projects from "@data/projects.json";
import sources from "@data/sources.json";
import workTimeline from "@data/work-timeline.json";
import { AboutTabs } from "@/components/about-tabs";
import { ActionIcon } from "@/components/action-icon";
import { GalleryDialog, type GalleryImage } from "@/components/media-gallery";
import { NewTabLink } from "@/components/new-tab-link";
import { SectionHeading } from "@/components/section-heading";
import { WorkBrowser } from "@/components/work-browser";
import { projectPath } from "@/lib/portfolio-work";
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

const monthAndYear = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function DateLabel({ date }: { date: string }) {
  const label = date.length === 7 ? monthAndYear.format(new Date(`${date}-01T00:00:00Z`)) : date;
  return <time dateTime={date}>{label}</time>;
}

function DateRange({ start, end, current, contextPeriod, credentialIssued }: Entry) {
  if (contextPeriod) return <>During {contextPeriod}</>;
  if (credentialIssued && !start && !end) return <>Certificate issued <DateLabel date={credentialIssued} /></>;

  return (
    <>
      {start && <DateLabel date={start} />}
      {start && (end || current) && " – "}
      {current ? "Present" : end && <DateLabel date={end} />}
    </>
  );
}

function ProjectLinks({ projectIds = [] }: { projectIds?: string[] }) {
  const relatedProjects = projectIds.flatMap((id) => {
    const project = projectById.get(id);
    return project ? [project] : [];
  });
  if (!relatedProjects.length) return null;

  return (
    <ul className={styles.projects} aria-label="Project contributions" role="list">
      {relatedProjects.map(({ id, name, production_url, tier }) => {
        const href = production_url ?? (tier === "featured" ? projectPath(id) : null);
        return (
          <li key={id}>
            {href
              ? <NewTabLink href={href}>{name} <ActionIcon name="external" /></NewTabLink>
              : <span>{name}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function EntryContent({ entry, showHeadingLogo = false }: { entry: Entry; showHeadingLogo?: boolean }) {
  return (
    <div className={styles.entryContent}>
      <div className={styles.entryHeading} data-panel-piece>
        {entry.companyLogo ? (
          showHeadingLogo && <Image className={styles.companyLogo} src={entry.companyLogo} alt="" width={56} height={56} loading="lazy" unoptimized />
        ) : entry.icon && (
          <span className={styles.entryIcon} aria-hidden="true"><ActionIcon name={entry.icon} /></span>
        )}
        <div>
          <h3>
            {entry.companyUrl
              ? <NewTabLink href={entry.companyUrl} data-company-link>{entry.title} <ActionIcon name="external" /></NewTabLink>
              : entry.title}
          </h3>
          <p className={styles.subtitle}>{entry.subtitle}</p>
        </div>
      </div>
      {entry.companyDescription ? (
        <dl className={styles.roleFacts} data-panel-piece>
          <div>
            <dt>Company</dt>
            <dd>{entry.companyDescription}</dd>
          </div>
          {entry.summary && (
            <div>
              <dt>My role</dt>
              <dd>{entry.summary}</dd>
            </div>
          )}
        </dl>
      ) : entry.summary && <p className={styles.summary} data-panel-piece>{entry.summary}</p>}
      {entry.grade && <p className={styles.grade}>{entry.grade}</p>}
      <ProjectLinks projectIds={entry.projectIds} />
      {!!entry.programs?.length && (
        <div className={styles.programs}>
          {entry.programs.map((program) => (
            <section className={styles.program} key={program.id}>
              <h4>{program.name}</h4>
              <p className={styles.programRole}>{program.role}</p>
              {program.features.length > 0 && (
                <ul className={styles.programFeatures}>
                  {program.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              )}
              <ul className={styles.programHighlights} aria-label={`${program.name} program results`} role="list">
                {program.highlights.map(({ text, source_ids }) => (
                  <li key={text}>
                    <p>{text}</p>
                    <div className={styles.programSources}>
                      {source_ids.map((id) => {
                        const source = sourceById.get(id);
                        if (!source?.url || !source.label) return null;

                        return (
                          <NewTabLink key={id} href={source.url}>
                            {source.label} <ActionIcon name="external" />
                          </NewTabLink>
                        );
                      })}
                    </div>
                  </li>
                ))}
              </ul>
              <ProjectLinks projectIds={program.project_ids} />
            </section>
          ))}
        </div>
      )}
      {entry.gallery && (
        <div className={styles.entryGallery}>
          <GalleryDialog {...entry.gallery} />
        </div>
      )}
    </div>
  );
}

function Entries({ entries }: { entries: Entry[] }) {
  return (
    <ol className={styles.entries} role="list">
      {entries.map((entry) => (
        <li key={entry.id} className={styles.entry}>
          <article className={styles.card}>
            <div className={styles.entryMeta}>
              <span><DateRange {...entry} /></span>
              {entry.companyLogo && (
                <Image className={styles.entryLogo} src={entry.companyLogo} alt="" width={56} height={56} loading="lazy" unoptimized />
              )}
            </div>
            <EntryContent entry={entry} />
          </article>
        </li>
      ))}
    </ol>
  );
}

const projectById = new Map(projects.items.map((project) => [project.id, project]));
const sourceById = new Map(sources.items.map((source) => [source.id, source]));
const productionProjectCount = projects.items.filter((project) => project.production_url || project.previously_in_production).length;
const clientCount = new Set([
  ...workTimeline.items.filter(({ kind }) => kind === "employment").map(({ company }) => company),
  ...projects.items.flatMap(({ client }) => client ? [client] : []),
]).size;

const experience = workTimeline.items.map((role): Entry => {
  const programProjectIds = new Set(role.programs?.flatMap((program) => program.project_ids));
  return {
    id: role.id,
    title: role.company,
    subtitle: role.role,
    start: role.start,
    end: role.end,
    current: role.is_current,
    credentialIssued: role.credential_issued,
    companyUrl: role.company_url,
    companyLogo: role.company_logo?.path,
    companyDescription: role.company_description,
    programs: role.programs,
    gallery: role.gallery && { title: `${role.company} gallery`, images: role.gallery },
    summary: activityTimeline.items.find((activity) => activity.related_work_id === role.id)?.summary ?? role.summary,
    projectIds: role.project_ids.filter((id) => !programProjectIds.has(id)),
  };
});

const studies = education.items.map((record): Entry => ({
  id: record.id,
  title: record.institution,
  subtitle: record.degree,
  start: record.start,
  end: record.end,
  summary: record.faculty,
  grade: record.grade,
  icon: "education",
}));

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

const activities = activityTimeline.items.filter((activity) => !activity.related_work_id).map((activity): Entry => ({
  id: activity.id,
  title: activity.title,
  subtitle: activity.organization,
  start: activity.start,
  end: activity.end,
  contextPeriod: activity.context_period,
  summary: activity.summary,
  companyLogo: activity.organization_logo?.path ?? activityLogos.get(activity.organization),
  icon: activityIcons[activity.kind],
  gallery: activity.gallery && { title: `${activity.organization} gallery`, images: activity.gallery },
}));

function StatValue({ value, suffix }: { value: number; suffix?: string }) {
  return (
    <dd>
      <span className="sr-only">{value}{suffix}</span>
      <span aria-hidden="true">
        <span className={styles.statNumber} data-count-to={value}>{value}</span>{suffix}
      </span>
    </dd>
  );
}

export function AboutWork() {
  const profileDetails = (
    <dl className={styles.profileDetails}>
      <div>
        <dt>Interests</dt>
        <dd>{profile.interests.join(" · ")}</dd>
      </div>
      <div>
        <dt>Languages</dt>
        <dd>{profile.languages.map(({ name, level }) => `${name} (${level})`).join(", ")}</dd>
      </div>
    </dl>
  );

  return (
    <section className={`container ${styles.section}`} id="about" aria-labelledby="about-title" tabIndex={-1} data-scroll-section>
      <span data-section-rule aria-hidden="true" />
      <span className={styles.anchor} id="work" aria-hidden="true" />
      <span className={styles.anchor} id="experience" aria-hidden="true" />
      <div className={styles.profile}>
        <div className={styles.profileCopy}>
          <SectionHeading className={styles.title} id="about-title">About &amp; Work</SectionHeading>
          <p className={styles.bio} data-reveal="copy">{profile.bio}</p>
          <div className={styles.desktopProfile} data-reveal="copy">{profileDetails}</div>
        </div>
        <div className={styles.profileAside}>
          <div className={styles.portraitFrame} data-scroll-media="portrait">
            <Image
              className={styles.profilePortrait}
              src={context.design_direction.character.sharePortrait}
              alt={`Pixel portrait of ${profile.display_name} in a suit`}
              width={640}
              height={640}
              loading="lazy"
              unoptimized
            />
          </div>
          <details className={styles.mobileProfile}>
            <summary>Interests and languages <ActionIcon name="chevron" /></summary>
            {profileDetails}
          </details>
        </div>
      </div>
      <dl className={styles.stats} data-count-group>
        <div data-reveal="tile">
          <dt>Production Projects</dt>
          <StatValue value={productionProjectCount} />
        </div>
        <div data-reveal="tile">
          <dt>Years of Experience</dt>
          <StatValue value={profile.minimum_years_of_experience} suffix="+" />
        </div>
        <div data-reveal="tile">
          <dt>Clients</dt>
          <StatValue value={clientCount} />
        </div>
      </dl>
      <AboutTabs tabs={[
        {
          id: "work",
          label: "Work Experience",
          shortLabel: "Work",
          content: (
            <WorkBrowser roles={experience.map((entry) => ({
              id: entry.id,
              company: entry.title,
              logo: entry.companyLogo,
              dates: <DateRange {...entry} />,
              details: <EntryContent entry={entry} showHeadingLogo />,
            }))} />
          ),
        },
        { id: "education", label: "Education", content: <Entries entries={studies} /> },
        { id: "volunteering", label: "Volunteering", content: <Entries entries={activities} /> },
      ]} />
    </section>
  );
}
