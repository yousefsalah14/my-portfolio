# Theme foundation

Dark first: charcoal `#282828`, off-white `#f5f5f2`, muted text `#b9bbb7`, teal `#1eaa98`, quiet copper/stone accents. The palette is a visual interpretation of the user reference, not sampled source code. Small accent-filled controls use dark text for contrast.

`src/styles/tokens.css` owns colors, fluid typography, spacing and motion durations. `globals.css` provides mobile-first base styles, focus rings and reduced-motion rules. The homepage layout and animations live in `src/styles/portfolio.module.css`. The header theme control uses `next-themes` with a dark default and stores the visitor’s choice across both languages. Light mode uses a pale neutral background, mint-tinted surfaces, charcoal text, and a deeper teal for links and controls.

The homepage uses self-hosted Barlow Condensed for the title, Geist for the body, and the system monospace stack for technical metadata and the English count. Arabic text uses IBM Plex Sans Arabic on the Arabic routes, where directional controls and the layout follow right-to-left reading order. Font licenses live in `src/app/fonts/`.

Reference mix:
- Homepage, Hon Tran v2: technical editorial composition, subtle dot/circuit texture, confident name scale, compact metadata.
- Selected Work, Aristide Benoist: a desktop strip of narrow project previews, a larger active preview and dedicated project details. Mobile uses full-width image previews in reading order.
- User color reference: charcoal base and teal accents, clipped technical rings at an edge. Draw original vector geometry when implementing; reference screenshots stay under docs, not the public gallery.

## Motion and hierarchy

The hero wordmark displays `Yousef Salah`. View projects is the primary action. The full-screen count runs for 700 ms, holds for 100 ms and fades over 200 ms. It ignores pointer input and stays hidden for reduced motion, focused controls and section links. The two parts of the name rise 22 px on desktop and 9 px on phones over 460 ms, 55 ms apart. Skip a late entrance if the page is already visible. The character waves once, with two extra steps on wider screens. The greeting sits on an inset surface with an accent link. Say hello replays the silent animation. Reduced motion keeps the portrait still and the text visible.

The gallery gives the screenshot priority. Keep controls steady during the 280 ms crossfade. Add 6 px of horizontal movement on larger screens and fade captions up 4 px in 190 ms. Use a 180 ms marker for the active item. Keep the case study action directly under the title on phones.

Section headings rise word by word as they enter the viewport and settle at full opacity even if scrolling stops. The divider draws once in 260 ms. In About & Work, each statistic rises as its number counts up. The teal tab underline and employer marker glide to the selected item in 280 ms. The details follow the selection direction in a short sequence, with each piece moving for 220 ms. Keep the controls in place. On phones the employer list scrolls horizontally to keep the selected employer in view.

Each role icon appears just ahead of its description. Keep service expansions at 160 ms, skill filters at 150 ms and testimonial changes at 200 ms. Reduced motion shows the final state immediately.

These choices draw on [Hon Tran’s photography case study](https://www.hontran.dev/blog/mathijs-hanenkamp-photography-portfolio-case-study) for the balance between imagery and motion. Use [GSAP timelines](https://gsap.com/docs/v3/GSAP/Timeline/) for overlapping elements, the [one-time viewport pattern](https://motion.dev/docs/inview) with native IntersectionObserver for entrances and [transform and opacity](https://motion.dev/docs/performance) for movement and fades. Keep native page scrolling and skip decorative transitions when motion is reduced.

The suited portrait appears in the header, footer, browser icon and homepage link preview. Anchor links use smooth scrolling when motion is enabled.
