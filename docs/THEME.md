# Theme foundation

The dark theme uses blue charcoal `#0b141b`, off-white `#f5f5f2`, muted text `#b4c3ca` and teal `#1eaa98`. Small accent-filled controls use dark text for contrast.

`src/styles/tokens.css` owns colors, fluid typography, spacing and motion durations. `globals.css` provides mobile-first base styles, focus rings and reduced-motion rules. The homepage layout and animations live in `src/styles/portfolio.module.css`. The header theme control uses `next-themes` with a dark default and stores the visitor’s choice across both languages. Light mode uses a pale neutral background, mint-tinted surfaces, charcoal text, and a deeper teal for links and controls.

The homepage uses self-hosted Barlow Condensed for the title, Geist for the body, and the system monospace stack for technical metadata and the English count. Arabic text uses IBM Plex Sans Arabic on the Arabic routes, where directional controls and the layout follow right-to-left reading order. Font licenses live in `src/app/fonts/`.

Reference mix:
- Homepage, Hon Tran v2: technical editorial composition, subtle dot/circuit texture, confident name scale, compact metadata.
- Selected Work takes its circular, scroll-driven previews and mixed-width project cards from [Faisal Nassef’s projects](https://www.faisalnassef.com/projects). The preview links open case studies.
- User color reference: charcoal base and teal accents, clipped technical rings at an edge. Draw original vector geometry when implementing; reference screenshots stay under docs, not the public gallery.

## Motion and hierarchy

The hero wordmark displays `Yousef Salah`. View projects is the primary action. The full-screen count runs for 700 ms, holds for 100 ms and fades over 200 ms. It ignores pointer input and stays hidden for reduced motion, focused controls and section links. The two parts of the name rise 22 px on desktop and 9 px on phones over 460 ms, 55 ms apart. Skip a late entrance if the page is already visible. The character waves once, with two extra steps on wider screens. The greeting sits on an inset surface with an accent link. Say hello replays the silent animation. Reduced motion keeps the portrait still and the text visible.

How I work uses a pixel display with five keys. Picking a key or step plays a short illustration of the task. The compact display sits above the accordion on phones. Visitors control the pace.

The gallery tracks native scroll progress over 58svh per project. The active project crossfades over 300 ms and the circular preview scales over 390 ms. Artwork moves slightly against the background as the visitor scrolls. The first four entries return to normal document flow below 38rem of viewport height and for reduced motion. On cards, the two screens rise in sequence as they enter the viewport. Highlights run once across the three feature icons. The frames animate separately from the hover and focus effects so the images can spread apart during the entrance.

Section headings rise word by word as they enter the viewport and settle at full opacity even if scrolling stops. The divider draws once in 260 ms. In About & Work, each statistic rises as its number counts up. The teal tab underline and employer marker glide to the selected item in 280 ms. The details follow the selection direction in a short sequence, with each piece moving for 240 ms. Keep the controls in place. On phones the employer list scrolls horizontally to keep the selected employer in view.

The seven role cards enter in sequence. Each uses its own color and badge. Service diagrams trace the flow between three icons. Keep service expansions at 160 ms, skill filters at 220 ms and testimonial changes at 240 ms. The contact portrait has a short paper plane animation. Reduced motion shows the final state immediately.

These choices draw on [Hon Tran’s photography case study](https://www.hontran.dev/blog/mathijs-hanenkamp-photography-portfolio-case-study) for the balance between imagery and motion. Use [GSAP timelines](https://gsap.com/docs/v3/GSAP/Timeline/) for overlapping elements, the [one-time viewport pattern](https://motion.dev/docs/inview) with native IntersectionObserver for entrances and [transform and opacity](https://motion.dev/docs/performance) for movement and fades. Keep native page scrolling and skip decorative transitions when motion is reduced.

The suited portrait appears in the header, footer, browser icon and homepage link preview. Contact offers an email copy button with manual selection if clipboard access fails. Anchor links use smooth scrolling when motion is enabled.
