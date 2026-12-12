# Yousef Portfolio Map

The **Drive my portfolio** hero button and fixed circular car shortcut open a separate, playable Three.js route at [`/drive/`](http://127.0.0.1:3000/drive/) or [`/ar/drive/`](http://127.0.0.1:3000/ar/drive/) on the local development server. The car travels left to right on hover or keyboard focus and makes a faster pass on activation. Reduced motion skips both animations. The mobile menu also has **Interactive portfolio**. The regular portfolio is the default. Both game routes use ordinary links, have prefetch disabled by construction and stay out of the search index.

## A lap through Cairo and Giza

Tap **Race** once to cruise at 82 km/h or hold it to reach 100 km/h. The road has five 4.1 m lanes. Tap an arrow to move one lane. Hold it or drag for fine control through traffic. Each stretch has ten gold stars and section icons in total. Collect one for a brief boost toward 100 km/h. Eight roadside billboards per stretch alternate between employers from the work timeline and featured skills. Their logos and icons come from the local portfolio assets. An employer and a skill on opposite sides of the road are independent entries.

The seven stretches are 480 m each, making a **3.36 km** loop. On phones, the button beside the speedometer changes with each station, for example **Explore experience** or **View projects**. Tap that button to pause and see the details. On larger screens, a preview appears on the right after 42 m of each stretch while the car keeps moving. Close the preview with × or choose **Stop here** to open the full station. **Resume** continues from the same position. If you keep driving, the preview clears as you enter the next stretch. The pickup counter resets at the start of each lap.

| Station | Scenery | What opens |
| --- | --- | --- |
| About & Work | Giza pyramids, Sphinx, pharaohs and obelisks | Education and work history |
| Roles | Helwan campus and IEEE trophies | Engineering, teaching and leadership roles |
| Services | Nile bridge and sailing boats | Service categories |
| Projects | Downtown skyline, hotel and plane | Featured screenshots, contributions and case studies |
| Skills | Cargo cranes and shipping containers | Featured technologies |
| Testimonials | Khan el-Khalili shopfronts and lamps | An approved quote and attribution |
| Contact | Cairo Tower and the finish line | Email, WhatsApp, CV and replay |

The fictional road connects stylized scenes of Cairo and Giza. The map shows your position in gold. Select a numbered pin, then choose **Explore stop** for the station or **Drive from here** to start its stretch. **Exit to portfolio** returns to the regular site.

The garage previews the six 3D models used on the road. Their curved bodywork, reflective glass, turning front wheels and brake lights share materials and lighting. Choose the circuit racer, Porsche 911, Lamborghini, Cairo taxi, Egyptian tuk-tuk or microbus. The browser remembers your choice when local storage is available. Each vehicle has a recorded startup rev and horn. The first press of **Race** plays the rev once. Driving is quiet after that, including after braking, resuming, changing vehicles or unmuting. After a crash, starting a new run plays the rev again. The horn works while parked or driving. Mute stops both sounds. If the browser blocks playback, **Retry sound** retries the blocked clip. There is no music or radio.

The [recording credits](../public/audio/drive/credits.txt) include sources, licences and edits. The Porsche and Lamborghini recordings feature a 911 Turbo and an Aventador SV. The other sources include a vintage racer, a parking lot rev for the taxi, a Thai tuk-tuk and a Hilux diesel for the microbus. The horns are individually selected recordings with no claim of an exact model match.

## Traffic and score

| Manoeuvre | Points |
| --- | ---: |
| Clear a traffic group | 50 |
| Clear it with less than 75 cm to spare | 150 |
| Weave (غرزة) through a narrow pair or change sides on two quick passes | 350 |
| Collect a star or section icon | 100 |
| Cross a station gate | 250 |

Only the highest pass bonus applies to each group. A collision with traffic or a barrier resets your score, pickups and position. Press **Race** to retry from the first station. Jumping to a different stop through the map starts a fresh run. Pausing at your current stop, changing cars or finishing a lap preserves the score. The browser keeps the best score and challenge progress when storage is available.

## Challenges

Open **Map** and select **Challenges** to see your progress. Crossed gates get a gold checkmark. Awards and progress are stored in this browser when local storage is available.

| Achievement | Goal |
| --- | --- |
| Full throttle | Reach 100 km/h |
| Thread the gap | Complete three weaves through traffic |
| Perfect line | Collect 8 of the 10 pickups on one stretch |
| Test driver | Drive 30 m each in three different vehicles |
| Cairo tour | Drive through every station gate. Selecting a stop on the map gives no credit. |

## Controls

| Action | Phone or pointer | Keyboard |
| --- | --- | --- |
| Accelerate and cruise | Race | W or Up |
| Slow down or stop | Tap or hold Handbrake | Space, S or Down |
| Steer | Tap or hold an arrow, or drag on the road | A/D or Left/Right |
| Sound the horn | Horn | Enter or H |
| Switch vehicles | Garage | G |
| Stop and read | Station button on phones, Explore stop or Stop here on larger screens | E from the driving surface |
| Pause and choose a destination | Map | M or Escape |
| Return to the regular site | Exit to portfolio | Tab to the link and press Enter |

Left and right follow physical directions in both languages. Releasing the handbrake holds the new speed. Keep the bottom controls clear of mobile safe areas. Closing a paused station with × returns to a stationary car. Race continues from there.

## Performance and accessibility

- The homepage links to the game without preloading the 3D module. Only the drive route dynamically imports the engine. Static scenery uses vertex colors. The vehicle uses lit surfaces, a small reflection cube and a soft contact shadow. Billboards reuse cached textures. There are no external models, remote audio services or physics libraries.
- Reduced motion and data saving open the HTML map first. Visitors can explicitly enable 3D. If WebGL fails or loses its context, retain station access through the map. With JavaScript disabled the page links directly to the regular sections.
- The renderer merges static scenery by stretch and prepares the next stretch ahead of the car. It redraws during driving, steering or resizing, stops when parked or hidden, and releases textures, meshes and listeners on teardown. The drawing buffer starts at a maximum pixel ratio of 1 in portrait and 1.5 in landscape, with a pixel budget and a lower resolution for consistently slow frames.
- The simulation integrates speed and distance in small steps. It checks each pickup crossing between rendered frames.
- Keep the two locale pages, keyboard navigation, speech bubbles, controls, reduced-motion map and touch gestures in the test pass. Check at 360 and 390 px, tablet and desktop. Test on real phones before drawing conclusions about all mobile GPUs.

## Maintenance

The localized introductions live in `data/drive.json`. The station model in `src/components/drive/drive-page.tsx` reads the existing portfolio records and hides Testimonials if the approved collection is empty. Keep the station order aligned with `data/portfolio-context.json`. The regular project data owns case-study URLs and local-preview labels.

The files under `src/components/drive/` separate route length and timing in `route.ts`, input in `drive-controls.tsx`, dialogs in `drive.tsx`, navigation in `circuit-map.tsx`, local achievements in `challenges.tsx`, billboards in `billboards.ts`, motion in `driver.ts`, traffic and pass scoring in `traffic.ts`, sound in `motor.ts`, rendering in `scene.ts`, and the vehicles and city in `vehicles.ts`, `vehicle-parts.ts`, `geometry.ts` and `landmarks.ts`. Run `npm run validate:data`, `npm run typecheck` and `PORTFOLIO_STATIC_EXPORT=1 npm run build` to check the export.

The original references were [Bruno Simon’s driving controls](https://bruno-simon.com/), [Light Table’s map and station cards](https://contra.com/p/b2FZQeMo-light-table-my-portfolio-as-a-playable-3-d-night-drive) and an [open-wheel portfolio experiment](https://devpost.com/software/today-6k39v4). The rendering approach follows Three.js guidance on [responsive sizing](https://threejs.org/manual/pages/responsive.html), [rendering on demand](https://threejs.org/manual/pages/rendering-on-demand.html) and [resource cleanup](https://threejs.org/manual/pages/cleanup.html).

[Original concept illustration](interactive-portfolio-concept.png)
