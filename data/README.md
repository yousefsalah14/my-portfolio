# Portfolio content

Prepared from the enhanced CV, user corrections and verified project records.

| File | Content |
| --- | --- |
| `profile.json` | Name, biography, contacts, interests and current role |
| `roles.json` | Prospective roles with examples from engineering and education |
| `arabic.json` | Arabic profile, roles, experience, projects, services and testimonials |
| `cv.json` | Structured CV references and document paths |
| `work-timeline.json` | Six employment entries and the Elsewedy Electric internship, with original date precision |
| `activity-timeline.json` | Volunteering, teaching, awards and judging; undated entries remain undated |
| `process.json` | Five workflow steps with real project examples and deliverables |
| `projects.json` | Client and technical projects with descriptions, contributions, categories, skills, and screenshots |
| `skills.json` | Skills from the CV, projects, public GitHub code, and user confirmations |
| `education.json` | Degree, institution, dates and grade |
| `social-links.json` | GitHub, LinkedIn and email |
| `categories.json` | Project and skill category labels |
| `sources.json` | Evidence references and uncertainty conventions |
| `testimonials.json` | Testimonial text and video, speaker attribution and display approval |
| `cv/` | Local CV sources and the original supporting documents. Only the downloadable PDF belongs in `public/documents/` |

Import individual JSON files with `@data/profile.json`, or use the named exports in `@data/index`. JSON uses `snake_case`. Dates are ISO years or year-months; `null` means unknown, not zero. Avoid automatic day-level sorting of undated awards.

Screenshots in `public/projects` retain their original content. Local-source previews are labeled distinctly from production captures. The LMS authenticated workspace screenshot was omitted; only its public login screen is included. Live links were verified in previous research and may change. Testimonials record the text and attribution supplied by the portfolio owner. Skill icons link to their pinned sources in `skills.json`, with license files in `public/skills/`.

The structured CV references the source files to avoid duplicating all career content. Keep these JSON files and the downloadable CV in sync when changing facts. No GitHub activity feed is connected yet.
