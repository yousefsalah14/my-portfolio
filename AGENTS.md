# Portfolio rules

- Current scope: Next.js foundation, theme, data and design context only. Do not implement portfolio sections until Yousef explicitly requests implementation.
- Content is English. The visible hero name must be exactly `Yousef Salah`.
- Read `docs/PORTFOLIO-CONTEXT.md` and `data/portfolio-context.json` before future UI work.
- Use Hon Tran v2 for the homepage, with a large name, compact metadata and a quiet technical background.
- Use Aristide Benoist for Selected Work. Adapt the desktop strip of narrow image previews into a project browser with an active preview, contribution details and a case-study link. On mobile, use an image-led vertical list with the same content and tap targets. Use Yousef's own screenshots and visual identity.
- Keep the charcoal `#282828` and teal `#1eaa98` direction from the supplied reference. Background rings should be low contrast; content must remain legible.
- Build mobile first at 360px and above; validate 390px, tablet and desktop. No horizontal page overflow. Touch targets at least 44px, text at least 16px, metadata normally at least 14px. Never depend on hover.
- Performance is a feature. More motion must never make mobile slower. Animate transform/opacity, pause offscreen and hidden-tab loops, honor reduced motion, avoid scroll hijacking and blocking preloaders. Desktop enhancements are progressive.
- Default background and character to a static image on reduced motion. Character audio must be visitor initiated, with mute/stop and no autoplay. Do not add paid chat/voice/AI services.
- Future goals: LCP <=2.5s, INP <=200ms, CLS <=0.1 under representative mobile conditions; measure before claiming success. No 3D runtime or animation framework until justified by the implementation.
- Business content lives in `data/`; no duplicate hardcoded biographies or project claims in components. Preserve unknown facts as null. Use verified project production URLs only; no guessed links or private repository URLs.
- Testimonials must be real, attributed and approved for publication. Leave the section hidden while `items` is empty. Do not invent reviews, metrics, clients or performance results.
- Keep data/schema validation, type checking and production build passing.
- SEO is descriptive, not keyword stuffing. Do not claim guaranteed rankings. Never index a foundation/preview. Configure the actual canonical domain and enable indexing only after substantive content is finished and launch approved.
- No payments, paid bids, credits, subscriptions, paid upgrades, automatic renewal or paid-converting trials. Skip any paid step and report it. General continuation instructions are not permission to spend.

