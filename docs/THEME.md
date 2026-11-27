# Theme foundation

Dark first: charcoal `#282828`, off-white `#f5f5f2`, muted text `#b9bbb7`, teal `#1eaa98`, quiet copper/stone accents. The palette is a visual interpretation of the user reference, not sampled source code. Small accent-filled controls use dark text for contrast.

`src/styles/tokens.css` owns colors, fluid typography, spacing and motion durations. `globals.css` provides mobile-first base styles, focus rings and reduced-motion rules. The homepage layout and animations live in `src/styles/portfolio.module.css`. The header theme control uses `next-themes` with a dark default and stores the visitor’s choice across both languages. Light mode uses a pale neutral background, mint-tinted surfaces, charcoal text, and a deeper teal for links and controls.

The homepage uses self-hosted Barlow Condensed for the title and opening count, Geist for the body, and the system monospace stack for technical metadata. Arabic text uses IBM Plex Sans Arabic on the Arabic routes, where directional controls and the layout follow right-to-left reading order. Font licenses live in `src/app/fonts/`.

Reference mix:
- Homepage, Hon Tran v2: technical editorial composition, subtle dot/circuit texture, confident name scale, compact metadata.
- Selected Work, Aristide Benoist: a desktop strip of narrow project previews, a larger active preview and dedicated project details. Mobile uses full-width image previews in reading order.
- User color reference: charcoal base and teal accents, clipped technical rings at an edge. Draw original vector geometry when implementing; reference screenshots stay under docs, not the public gallery.

The hero wordmark displays `Yousef Salah`. On phones, a compact panel groups the pixel character with location and workplace details above the contact buttons. A brief full-screen count runs on homepage visits and refreshes while the hero renders underneath.

The hero role, headline and contact details enter in quick succession as the opening fades. The wordmark and About & Work animate as they come into view. Work Experience pairs a dated employer picker with a focused role panel on desktop and uses a horizontally scrollable employer row on phones. Static circuit rings and a dot field frame the character.

The character walks into position, stops and waves as the white speech bubble starts with “Hi.” Say hello replays the silent greeting. With reduced motion, the figure stays still and the full greeting appears immediately.

The suited portrait appears in the header, footer, browser icon and homepage link preview. Anchor links use smooth scrolling when motion is enabled.
