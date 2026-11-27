# Portfolio context

## Current scope

Review the homepage and project case studies locally before deploying.

The navigation order is About & Work, Services, Projects, Skills, Testimonials and Contact. Contact links to the footer.

## About & Work

Open on Work Experience, with separate Education and Volunteering tabs. The section introduces Yousef with his bio, interests and languages. The employer picker shows official company logos and opens details about the company, Yousef’s role, and related projects. Education shows the university, degree, faculty and honors. Volunteering includes IEEE service, judging and recognition. Project screenshots belong in Projects.

The employer picker takes inspiration from the focused experience view in Brittany Chiang’s earlier portfolio. [Brittany Chiang’s portfolio v4](https://v4.brittanychiang.com/)

Education uses entry icons. All four IEEE Helwan Student Branch cards show the branch’s blue IEEE mark below the date. The main volunteering entry includes a gallery from Yousef’s season recap. The Elsewedy Electric gallery opens internship photos from Yousef’s LinkedIn posts and the completion certificate.

At Evaaz, Yousef was **EdTech Developer & Full Stack Developer (Remote)** from April 2024 to December 2025. His Evaaz program contributions include **Competition Team Lead** for WAICY 2025 and **LMS Engineer** for the WAICY KSA Summer Program. The LMS work includes role-based workspaces, course and project workflows, team management, and progress reporting. [Evaaz program recap](https://waicy.evaaz.com/ar) · [WAICY 2025 results](https://www.waicy.org/waicy-2025/) · [WAICY KSA Summer Program](https://www.waicy.org/waicy-2026-ksa/)

## Visual direction

The homepage follows the editorial structure of [Hon Tran v2](https://www.hontran.dev/v2). Use an oversized name, tight metadata, a short introduction and generous space around the content. Yousef's original palette, photos and project content give it its own identity.

- Background: `#282828` charcoal.
- Accent: `#1eaa98` teal.
- The background uses subtle circuit rings, a dot field and a low-contrast teal glow.
- Exact hero title: **Yousef Salah**.
- Show the opening count on homepage visits and refreshes. The oversized name closes the hero at every width and enters when it comes into view. On phones, the character and profile details share a panel above the contact buttons.
- The hero character takes two steps, stops and waves as the speech bubble introduces Yousef. The bubble also opens a text-only guide with shortcuts to the featured case study, CV and Contact. The transparent 4:6 artwork supplies the resting pose and fixes the face and collar during the wave. See `public/images/character/animation-spec.json` for the source illustrations and frame order.
- Use the suited portrait in the header, footer, browser tab and homepage link preview. The square Teams version is in `docs/references/character/`.

## Projects

Use [Aristide Benoist](https://aristidebenoist.com/) as the reference for how projects appear and open. The reference uses a horizontal strip of narrow image previews and a focused project view with its title, type, role, client and a route to explore it.

The mobile layout draws on the image scale and fine separators in [Basement Studio’s showcase](https://basement.studio/showcase). A compact toolbar and flat thumbnail strip leave space for the full-width preview, with project details set below it.

- **Gallery.** Show one active preview and a scrollable thumbnail strip, with previous and next arrows at every screen size. On phones, place the controls and thumbnails above the image and support swiping the preview. Keep the gallery in the normal page flow and include a direct link to Skills. Preview changes are immediate when reduced motion is enabled.
- **List and Grid.** The view switch offers an image-led list on phones and a grid on larger screens. Both presentations share the category filter, project details and links. In case studies, additional screenshots use a native swipe gallery with visible previous and next controls.
- **Project detail.** Give each project a shareable route such as `/work/evaaz-lms`. Show the available screens with captions, the contribution, verified technologies and a clearly labeled live-site link where available. Omit unknown dates and unavailable production links. Label the Evaaz LMS screenshot as the public sign-in screen.
- **Project inquiries.** “Build something like this” opens an email draft naming the current project, with prompts about what to build, who will use it and when to launch.
- **Motion.** Load the first meaningful preview promptly and defer other images. Keep state changes short, avoid scroll capture and keep all project links usable when motion is reduced.

## Services and later content

Domains are planned. Project entries include descriptions, contribution details, screenshots, and verified production links when available.

Services uses expandable entries with deliverables and readable skill marks. The category icons share the CTA's teal palette. Pair the skill names in `services.json` with their matching local icon or a symbol for the skill.

The Skills section sits below Projects. The All tab opens by default with six skills and a Show more control for the full list. Place Show less below the expanded list. Each category tab shows its complete list. On phones, use two rows of category buttons and three columns of skill tiles. The section groups technologies and practices from the CV, project records, public GitHub code, and Yousef's confirmations. Show labeled icons with soft shadows and a brief fade when switching categories. Keep the icons static when reduced motion is enabled. Project cards use a compact version of the same icons and labels.

Keep the main Evaaz Academy website, WAICY program website, and Evaaz LMS as separate projects. [Evaaz Academy website](https://evaaz.com/)

Testimonials sits directly below Skills. The full-width preview opens on Dr Ahmed Omar’s video and loads playback when requested. The author strip sits above the featured testimonial and scrolls horizontally on narrow screens. Visitors can choose an author or use the previous and next controls. Each testimonial shows the company badge, speaker’s name and role where supplied.

The content is stored in `data/`, with `portfolio-context.json` as the machine-readable brief. `services.json` describes capabilities supported by prior work. `domains.json` connects industry contexts to actual projects. `testimonials.json` contains the approved quotes, video and attribution details.

English uses `/` and `/work/`. Arabic uses `/ar/` and `/ar/work/` with right-to-left layout. Keep the `Yousef Salah` wordmark, skills and technical names in English. Keep Arabic portfolio copy in `data/arabic.json` and update it when changing the homepage or the featured case studies.

## Contact

The footer opens with a contact panel. Email and WhatsApp are the featured actions, followed by the profile links, phone and CV from `social-links.json` and `profile.json`. The static suited pixel portrait fills the right half on wider screens and sits between the intro and contact links on phones.

## Mobile and motion

Mobile-first is mandatory. Typography, timelines and images must reflow without unintended horizontal scrolling. Keep text readable, targets touch-friendly, and interactions available without hover.

Motion is progressive enhancement: brief, responsive and non-blocking. Honor `prefers-reduced-motion`, retain native scrolling and avoid long intros or slow transitions. The content must remain accessible when animation is disabled.

Use GSAP for the two-part hero title, scroll-linked section headings, and staggered text, image, card and statistic entrances. Use Framer Motion for role, tab and project preview changes. Big Hero Robotics is a reference for the pacing of layered text and media entrances. Keep the hero, sections and final statistics readable from the initial HTML. [Big Hero Robotics](https://bigherorobotics.com/)

## Data integrity

Treat company/client attribution separately from individual contribution. Preserve unknown technology stacks and exact dates as unknown. Repository work is not automatically a commercial delivery. Screenshots from a local source preview must retain that label. No private repository links, invented metrics, prices, reviews or outcomes.

Show testimonials only after verifying the quote, author details and permission to display attribution. Hide the section while the collection is empty.

## Payment constraint

Never initiate payments, buy credits, subscribe, start converting trials or enable renewal. Use available free tooling; skip and report any paid requirement.
