# ASTRION — Ryze Hacks 2026 submission pack

**Title:** ASTRION — Aerospace engineering, within reach.
**Tagline:** Explore. Experiment. Engineer.
**Category:** Accessible Education
**Public repository:** <https://github.com/BestbOyee/Astrion>
**Run locally:** `npm install`, then `npm run dev` (or `npm run build && npm run start`). No account, API key, database, or environment variable is needed.

## Short description

ASTRION is a free, browser-based aerospace engineering lab for students. It combines a 3D Earth orbit viewport, sourced real-mission profiles, an interactive orbital mechanics laboratory, short interactive lessons, a design challenge, a connected aerospace database, and a curated free-resource index in one account-free experience.

## The problem and who it helps

Aerospace engineering is hard to learn from a textbook alone. The concepts become clear when you change a parameter and watch the result, but that kind of learning usually needs a university lab, paid simulation software, a powerful computer, or a nearby mentor.

ASTRION is built for students who do not have those things: secondary and early-university learners, self-taught students, and teachers who need a free demonstration tool. It runs in a normal web browser on a phone or a laptop, with no account, no payment, and no download.

## How ASTRION improves educational accessibility

- **Free and account-free.** Every feature works without sign-up or payment. There is no backend or external API that can fail during a lesson.
- **One coherent path.** The homepage and the four core pages guide learners through **Explore → Discover → Experiment → Understand**: open a 3D Earth, read sourced real missions, change orbital parameters in a simulation, and learn the equations behind the result.
- **Works on any device.** Layouts are tested at desktop (1280–1440 px) and phone (390 px) widths. Three.js loads only on the pages that need it; the homepage stays light.
- **3D is never required.** Devices without WebGL 2, or scenes that fail, fall back to a 2D schematic driven by the same model. Explore also has a manual 2D view, every Learn lesson keeps a 2D schematic or ground-track map beside its 3D scene, and the Aerospace explorer is built from lightweight SVG schematics with no WebGL at all.
- **Keyboard and reduced-motion support.** Every action has a keyboard path, including satellite selection and subsystem markers. Pages have one `h1`, landmarks, a skip link, and visible focus styles. Simulations start paused when the device requests reduced motion, and chart animation is disabled.
- **Honest data and models.** Values are calculated from documented equations and units. Published mission data is separated from model output and linked to official sources. Static data is labeled static, missing specifications are shown as unavailable instead of guessed, and simplified models state their limits next to the results.

## Three-minute demo script

| Time | Where | What to show |
| --- | --- | --- |
| 0:00–0:25 | `/` | Read the hero: who it helps and why. Point to the four-step path **Explore → Discover → Experiment → Understand**. |
| 0:25–0:55 | `/explore` | Drag the 3D Earth with five satellites. Select Hubble or another satellite from the list to open its live telemetry. Toggle **2D schematic** to show the accessible path. |
| 0:55–1:15 | `/discover` | Filter real mission profiles. Point out published values beside calculated values, and the official source link on each card. |
| 1:15–2:10 | `/experiment/orbital-mechanics` | Change periapsis altitude and eccentricity. Press **Play**; the orbit, spacecraft, results, and graphs update. Show the **Maneuver planner** delta-v comparison. Optionally save an investigation locally. |
| 2:10–2:35 | `/learn` | Show Lesson 01: move the altitude slider or a preset. The 3D orbit, 2D schematic, and live substituted equations update together. Press **Play**, then answer a knowledge-check question. |
| 2:35–2:50 | `/aerospace` and `/aerospace/search` | Search for "saturn", open a linked profile, and note the 78 registered sources and explicit data gaps. Show the 2D object explorer. |
| 2:50–3:00 | Anywhere | Close with the message: free, phone-friendly, keyboard-accessible, with honest labels for every simplified model. |

## Screenshots of the working features

All screenshots were captured from the production build in headless Chrome.

| Feature | Screenshot |
| --- | --- |
| Homepage: purpose and audience up front | ![Homepage hero](docs/screenshots/home.png) |
| Homepage: the four-step journey | ![Explore, Discover, Experiment, Understand](docs/screenshots/home-journey.png) |
| Explore: 3D Earth with five satellites, Hubble selected | ![Explore 3D Earth viewport](docs/screenshots/explore.png) |
| Discover: sourced mission profiles | ![Discover mission profiles](docs/screenshots/discover.png) |
| Experiment: orbital mechanics lab | ![Orbital mechanics lab](docs/screenshots/orbital-lab.png) |
| Experiment: maneuver planner | ![Hohmann and bi-elliptic transfer planner](docs/screenshots/maneuver-planner.png) |
| Understand: interactive lesson | ![Learn circular orbit lesson](docs/screenshots/learn.png) |
| Understand: Lesson 01 3D orbit, live equations, 2D schematic | ![Lesson 01 3D circular orbit lab](docs/screenshots/learn-3d.png) |
| Understand: Lesson 02 3D orbit plane and ground track | ![Lesson 02 3D plane lab](docs/screenshots/learn-planes-3d.png) |
| Understand: Lesson 03 3D ellipse and live satellite state | ![Lesson 03 3D ellipse lab](docs/screenshots/learn-ellipse-3d.png) |
| Aerospace: unified search | ![Unified aerospace search](docs/screenshots/aerospace-search.png) |
| Aerospace: 2D object explorer | ![Aerospace object explorer](docs/screenshots/aerospace-explorer.png) |
| Mobile: homepage (390 px) | ![Mobile homepage](docs/screenshots/mobile-home.png) |
| Mobile: Explore 3D (390 px) | ![Mobile Explore](docs/screenshots/mobile-explore.png) |

## Technologies, libraries, APIs, and AI models

**Framework and language**

- Next.js 16.5.2 (App Router, Turbopack)
- React 19.3.1 and TypeScript 5.9 (strict mode)
- Tailwind CSS 4.3

**3D, charts, and testing**

- Three.js 0.187, `@react-three/fiber` 9.8.2, `@react-three/drei` 10.7.9 (loaded only on Explore, the Learn lessons, and the orbital mechanics lab)
- Recharts 3.11.3 (client-only graphs with animation disabled)
- Vitest 5.1.2, ESLint 10 with `eslint-config-next`

**Data and storage**

- Curated static TypeScript data in `content/`: 8 Discover mission profiles and 6 public dataset links, 14 free resources, and the Aerospace database (45 objects, 35 missions, 22 components, 43 organizations, 78 registered sources retrieved 16 December 2026).
- Pure calculation modules in `modules/orbits` and `modules/orbital-mechanics`, with SI units in the Phase 2 engine.
- Optional saved lab investigations in browser `localStorage` only. Nothing is uploaded.

**External APIs and network use**

- None at runtime. The app does not fetch, mirror, or query external services. External links open official pages in a new tab.
- Earth texture: NASA Blue Marble, as distributed in the `three-globe` examples, credited in `public/textures/README.md`.
- Fonts: Geist and Geist Mono through `next/font`.

**AI models**

- None. No AI or machine-learning model is used by the application at runtime. The platform is deterministic and rule-based.

## Verification status

- `npm run lint`, `npm run typecheck`, `npm test` (12 files, 187 tests), and `npm run build` pass.
- The production build was checked in headless Chrome at 1280×900, 1440×1000, and 390×844: all pages load with one `h1`, no horizontal overflow, satellite selection and simulation controls update the panel, the 2D toggle works, lab controls update results, the lab clock advances, search returns results, the mobile menu opens and closes with Escape, and unknown paths show the 404 page. The only console output on 3D pages is a Three.js `THREE.Clock` deprecation warning from the 3D library, not an application error.
- The Explore satellite update and Learn 3D lessons were checked in headless Chrome with 24 checks passing: five satellites render and select in Explore, the 2D fallback shows all five, each lesson has a 3D canvas with live equations that update from sliders and a Play control that advances the scene, mobile layouts at 390 px have no overflow, and a WebGL-disabled run shows the 3D-unavailable note with the 2D schematic still present.
- Source URLs: 76 of 78 returned HTTP 200 when checked in December 2026. Two official pages (National Museum of the USAF and Rocket Lab) return HTTP 403 to automated requests and remain linked as official sources.
- No hosted deployment is configured in this repository. The public GitHub repository is accessible, and the app can be imported into a static host such as Vercel with no environment variables.

## Known limits (stated in the app)

- Orbital models are idealized two-body models: spherical bodies, no drag, J2 oblateness, third-body gravity, thrust, relativity, or mass loss. The transfer planner covers coplanar circular-to-circular Hohmann and bi-elliptic raising transfers and separate plane-change estimates.
- Explore shows fixed model orbits (ASTRION-1 plus four real satellites). Real-satellite altitude and inclination come from published Discover profiles; RAAN and starting position are illustrative scene phases, not live tracking data. The orbital mechanics lab is where orbit parameters change.
- Discover and Aerospace are curated static snapshots, not live tracking. Missing specifications are shown as unavailable rather than estimated.
- No licensed photographs or verified 3D models are bundled. Visuals are labeled 2D schematics and glyphs.
- The 3D camera has no keyboard rotation or zoom; keyboard users can use the 2D view and all controls.
