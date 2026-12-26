# Yousef Salah — Full Stack Developer portfolio

Explore the web applications, learning platforms, and websites I’ve worked on as a full-stack developer based in Cairo. [English portfolio](https://yousefsalah.com/) · [Arabic portfolio](https://yousefsalah.com/ar/)

Local Next.js App Router, React and TypeScript project. The homepage preview includes a mobile-first hero with an animated wordmark, scroll-driven text reveals and count-up portfolio statistics.

## Run

```sh
cd /Users/a/Documents/myportoflio
npm run dev
```

Open the local address printed by Next.js. `npm run build`, `npm run typecheck` and `npm run validate:data` check the foundation. Dependencies are free. No external API keys, paid services or subscriptions are needed.

## Structure

```text
data/                       Profile, CV, projects, skills and timelines
  cv/                       PDF, DOCX and text source
  services.json             What I can do
  domains.json              Domains linked to supporting projects
  testimonials.json         Attributed testimonials and video metadata
  portfolio-context.json    Approved direction and future sections
src/
  app/                      Homepage, shared layout, fonts and SEO routes
  components/providers/     Theme provider
  components/ui/            Reserved for future accessible primitives
  config/                   Site settings and motion policy
  lib/                      SEO helpers
  styles/                   Theme tokens and global base styles
public/
  documents/                Downloadable CV
  projects/                 Public project screenshots
  testimonials/             Testimonial video, poster and captions
  skills/                   Skill icons with retained license
  images/                   Photo and transparent character assets
docs/                       Design, SEO and implementation context
scripts/                    Data validation
AGENTS.md                   Mandatory mobile, motion and content rules
```

Import content through `@data/profile.json` or a named export from `@data/index`; source imports use `@/`. Keep large datasets on the server and send only the needed fields to client components.

The portfolio data includes projects, skills, work and activity timelines, education, services, domains, and testimonials. Production URLs are recorded when verified. Screenshots include source and visibility notes.

Read `docs/PORTFOLIO-CONTEXT.md`, `docs/THEME.md`, `docs/SEO.md` and `AGENTS.md` before implementation.

## Build the VPS preview

```sh
NEXT_PUBLIC_SITE_URL=https://yousefsalah.com SITE_INDEXABLE=false PORTFOLIO_STATIC_EXPORT=1 npm run build
```

The build writes a static preview to `out/`. Review the homepage locally before deploying. See [the SEO checklist](docs/SEO.md) for the indexing settings used at launch.

The homepage follows the Hon Tran v2 direction. Selected Work includes Gallery, Grid and List views with a shared category filter. The gallery and cards take inspiration from [Faisal Nassef’s projects](https://www.faisalnassef.com/projects). The bilingual work process uses an animated pixel display for its five steps. Skills pairs a circuit board with short explanations for each tool. The work timeline, role cards, and testimonials support mobile layouts in both reading directions.
