# Technical architecture

ASTRION is a single Next.js App Router application. It is entirely client-side
after the initial page load: there is no backend API, database, authentication,
payment system, analytics service, environment variable, or live data fetch.
All content, calculations, and rendering assets are committed to the
repository.

## Verified technology stack

Versions were checked against the installed packages in `node_modules` and
`package.json` in December 2026.

| Layer | Technology | Version |
| --- | --- | --- |
| Framework | Next.js (App Router, Turbopack) | 16.5.2 |
| UI runtime | React / React DOM | 19.3.1 |
| Language | TypeScript (`strict` mode, `@/*` path alias) | 5.9.3 |
| Styling | Tailwind CSS 4 with `@tailwindcss/turbopack` loader | 4.3.3 |
| 3D rendering | Three.js | 0.187.0 |
| 3D React bindings | `@react-three/fiber` | 9.8.2 |
| 3D helpers | `@react-three/drei` | 10.7.9 |
| Charts | Recharts | 3.11.3 |
| Unit/component tests | Vitest (`node` environment) | 5.1.2 |
| Linting | ESLint with `eslint-config-next` (core-web-vitals and TypeScript configs) | 10.17.0 |

`next.config.ts` enables `cacheComponents`, `partialPrefetching`, and a
Turbopack rule that loads CSS through `@tailwindcss/turbopack`. Tailwind theme
values and custom component classes live in `app/globals.css` (Tailwind v4 CSS
configuration). `tsconfig.json` includes strict mode, bundler module resolution,
and the `@/*` alias. `eslint.config.mjs` ignores `.next`, `out`, and `build`.
`vitest.config.mts` aliases `@` to the project root and includes
`tests/**/*.test.ts`.

The Next.js package requires Node.js `>=20.9.0`, but direct dev dependencies
set higher floors: Vitest 5.1.2 requires Node.js `^22.12.0 || ^24.0.0 || >=26.0.0`
and ESLint 10.17.0 requires `^20.19.0 || ^22.13.0 || >=24`. Use Node.js
22.13+ on the 22.x line or Node.js 24.x; development and verification used
Node.js 24.21.0 and npm 12.2.1. No `.env` file is required or read.

## Routes

| Path | File | Purpose |
| --- | --- | --- |
| `/` | `app/page.tsx` | Homepage and hero reference orbit |
| `/explore` | `app/explore/page.tsx` | 3D Earth-orbit viewport with five satellites; `?satellite=<id>` deep link |
| `/experiment` | `app/experiment/page.tsx` | Circular orbit lab, ground tracks, elliptical extension |
| `/experiment/orbital-mechanics` | `app/experiment/orbital-mechanics/page.tsx` | SI orbital mechanics lab, maneuvers, saved investigations; `?experiment=<id>` deep link |
| `/learn` | `app/learn/page.tsx` | Lesson 01 and learning path |
| `/learn/orbit-planes` | `app/learn/orbit-planes/page.tsx` | Lesson 02 |
| `/learn/elliptical-orbits` | `app/learn/elliptical-orbits/page.tsx` | Lesson 03 |
| `/learn/pathways` | `app/learn/pathways/page.tsx` | Guided pathway hub with local progress |
| `/learn/pathways/[slug]` | `app/learn/pathways/[slug]/page.tsx` | Guided pathway runner, objectives, steps, and application check |
| `/challenges` | `app/challenges/page.tsx` | Challenge 01, requirements check, and pathway-context completion |
| `/discover` | `app/discover/page.tsx` | Mission profiles and public dataset links |
| `/aerospace` | `app/aerospace/page.tsx` | Aerospace database hub and search |
| `/aerospace/search` | `app/aerospace/search/page.tsx` | Unified database search |
| `/aerospace/explorer` | `app/aerospace/explorer/page.tsx` | 2D object explorer |
| `/aerospace/category/[category]` | `app/aerospace/category/[category]/page.tsx` | Category catalog |
| `/aerospace/objects/[slug]` | `app/aerospace/objects/[slug]/page.tsx` | Object profile |
| `/aerospace/missions` | `app/aerospace/missions/page.tsx` | Mission database |
| `/aerospace/missions/[slug]` | `app/aerospace/missions/[slug]/page.tsx` | Mission profile |
| `/aerospace/components` | `app/aerospace/components/page.tsx` | Component database |
| `/aerospace/components/[slug]` | `app/aerospace/components/[slug]/page.tsx` | Component profile |
| `/aerospace/organizations` | `app/aerospace/organizations/page.tsx` | Organization directory |
| `/aerospace/organizations/[slug]` | `app/aerospace/organizations/[slug]/page.tsx` | Organization profile |
| `/aerospace/satellites` | `app/aerospace/satellites/page.tsx` | Satellite-only Discover profiles and lab handoff |
| `/resources` | `app/resources/page.tsx` | Curated free external resources |

`app/layout.tsx` sets the metadata, imports Geist and Geist Mono through
`next/font/google`, draws the skip link, and mounts `SiteHeader`,
`PrimarySubnav`, `PathwayReturnBanner` inside `Suspense` (so pages that read
pathway context query parameters do not block static rendering), the
`<main id="main">` element, and `SiteFooter`. `app/not-found.tsx` renders the
shared 404 page.

## Repository structure

```text
app/                 Next.js App Router pages, layout, global styles
  globals.css        Tailwind v4 theme, design tokens, shared component classes
components/
  3d/                Earth, satellites, orbit path, lesson/lab viewports, fallback boundary, keyboard camera
  aerospace/         Search, explorer, schematic diagrams, search client
  challenges/        Challenge 01 designer
  discover/          Mission profile explorer
  experiment/        Circular lab, charts, ellipse experiment, controls hook
  explore/           Explore scene wrapper, fallback view, picker, info panel, clock controls
  home/              Hero, orbit visual, mission and journey sections
  journey/           Primary destination navigation card
  lab/               Orbital mechanics lab UI, scene, fallback, charts, planner, saved investigations
  layout/            Header, primary subnav, footer
  learn/             Lesson labs, knowledge checks, learning path, live equations
  orbits/            Shared 2D ground-track map, circular and elliptical schematics
  pathways/          Pathway hub, progress backup, runner, lab connections, return banner
  ui/                Button, Badge, Panel, SectionLabel, Logo, icons
content/             Static typed content (navigation, lessons, pathways, missions, resources, aerospace records, lab limits)
lib/                 Pure helpers and hooks
  hooks/             Orbital, lab, and lesson clocks; reduced motion; saved investigations; pathway progress; WebGL 2 detection
  missionTransfer.ts Validated Discover-to-lab handoff builders and URL helpers
  pathwayLinks.ts    Validated satellite/experiment/pathway context URL helpers
  pathwayProgress.ts Local storage validation, parsing, backup merge, and step counts
  orbitalLab.ts      Lab parameter validation, derived results, graphs, explanations, experiments
  orbitalProjection.ts  2D projection helpers for the orbital mechanics lab
  savedInvestigations.ts Local storage validation, parsing, serialization
  aerospaceSearch.ts Search, filtering, suggestions, related records
  designTokens.ts    Palette values shared with JS-driven charts, SVGs, and 3D scenes
  webgl.ts, format.ts, cn.ts, brand.ts
modules/
  orbits/            Kilometre/degree two-body model (circular, elliptical, constraints)
  orbital-mechanics/ SI two-body engine (constants, units, mechanics, Kepler, maneuvers)
tests/               Vitest unit tests for modules, content, and pure lab/search helpers
docs/                Feature, scientific, architecture, testing docs and screenshots
public/textures/     NASA Blue Marble Earth texture and its provenance README
```

## Data flow and state

1. **Static content layer.** Typed data in `content/` defines navigation,
   lesson copy, guided pathway steps and checks, Discover profiles and datasets,
   Challenges, Resources, the reference mission, lab limits, and Aerospace
   records and sources. Pages and components import these values directly at
   build time. Nothing is fetched at runtime.
2. **Scientific engine.** Pure functions in `modules/orbits` and
   `modules/orbital-mechanics` validate inputs and return calculated results.
   UI layers never reimplement formulas: charts, 3D scenes, 2D fallbacks,
   tables, guided experiments, and explanations all derive from the same
   calculation.
3. **Lab helper and deep-link layer.** `lib/orbitalLab.ts`,
   `lib/orbitalProjection.ts`, `lib/aerospaceSearch.ts`, and
   `lib/missionTransfer.ts` adapt engine and content data for specific screens.
   Mission links are URLSearchParams of the form `?mission=<id>`; Explore uses
   `?satellite=<id>` and the orbital mechanics lab uses `?experiment=<id>`.
   `lib/pathwayLinks.ts` validates those IDs, appends
   `?pathway=<id>&step=<id>` context without dropping existing parameters, and
   resolves a safe return target. `resolvePathwayStepContext` validates the
   pathway/step pair before Challenge 01 receives completion context. Server
   pages await `searchParams` inside Suspense, validate handoffs, and pass only
   valid initial parameters to the client experience; banners separate
   published profile data from recalculated lab results and restore the
   pathway return link when context is present.
4. **Client state.** Interactive labs, lessons, Challenges, Discover filters,
   pathways, and Aerospace search/explorer use React state and memoized
   calculations. Simulation clocks are isolated in `lib/hooks/`:
   `useOrbitSimulation` (Explore), `useLabClock` (orbital mechanics lab), and
   `useLessonClock` (lesson 3D views). Each supports play, pause, speed, reset,
   reduced-motion initialization, and an `active` flag. `useSceneVisibility`
   combines IntersectionObserver with the Page Visibility API so clocks and 3D
   scenes pause offscreen or in hidden tabs; lesson clocks pause only when the
   whole lab is offscreen, while lesson scene rendering pauses on its own. No
   clock state is shared across pages.
   Pathway completion uses `usePathwayProgress`, which subscribes to local
   storage with `useSyncExternalStore`. `KnowledgeCheck` reports an all-correct
   submission so engineering checks can complete their pathway step
   automatically; `ChallengeDesigner` writes the Designing an Orbit final step
   only when its validated pathway context is present and all four requirements
   are met.
5. **Persistence.** Saved orbital-lab investigations use the browser's
   `localStorage` through `useSavedInvestigations` and the pure validation
   helpers in `lib/savedInvestigations.ts` (storage key
   `astrion:orbital-lab:saved-investigations:v1`; up to 20 entries; invalid
   entries are dropped). Pathway progress uses a second local-only key,
   `astrion:pathways:progress:v1`, validated and serialized by
   `lib/pathwayProgress.ts`; invalid pathway/step IDs are ignored and reset
   clears only the selected pathway. The pathway hub can download this key as a
   JSON backup and merge a loaded backup through `parsePathwayBackup` and
   `mergePathwayProgress`. When storage writes fail, `usePathwayProgress` keeps
   a stable in-memory snapshot for the session and the hub reports a failed
   backup download. Explore, lab inputs, lessons, Challenge designs, Discover,
   and Aerospace do not save other user state across visits beyond those two
   local keys.
6. **3D and fallback.** React Three Fiber scenes render the Earth texture,
   starfields, orbit paths, and satellite markers. `lib/hooks/useWebGL2Support.ts`
   and `components/3d/WebGLBoundary.tsx` detect unsupported devices or runtime
   failures and mount 2D SVG fallbacks with the same calculations and clock.
   Both Explore and the orbital mechanics lab also expose a manual 2D view.
   Camera rotation uses `components/3d/keyboardCamera.ts` and
   `useCameraKeyboard.ts` (arrow keys rotate, `+`/`−` zoom) plus pointer/touch
   controls.
7. **Charts.** Recharts renders `components/experiment/ExperimentCharts.tsx`
   and `components/lab/LabCharts.tsx`. Chart animations are disabled
   (`isAnimationActive={false}`), the visual plot wrapper is hidden from
   assistive technology (`aria-hidden`), and each chart includes a visible
   caption and a collapsible sample data table.
8. **Aerospace search and explorer.** Pure index helpers in `lib/aerospaceSearch.ts`
   build suggestions, grouped result lists, URL-backed category/status/era/
   manufacturer/operator/country/mission-category filters, and related-record
   lists. Object visuals are local SVG components
   (`SchematicDiagram.tsx`, `CategoryGlyph.tsx`), not external images or 3D
   models.
9. **Guided pathways.** `content/pathways.ts` maps each pathway step to an
   existing ASTRION route, optional secondary links, investigation prompts, and
   application checks. `components/pathways/PathwayExperience.tsx` renders the
   objectives, step track, auto-completion state, manual exploration controls,
   and next-step emphasis; `PathwayProgressBackup.tsx` handles local backup
   files; `PathwayConnections.tsx` and `PathwayReturnBanner.tsx` connect
   existing pages back to pathways without duplicating their content. Pathway
   progress is always local and account-free. Homepage tour stops live in
   `content/tour.ts` and render through `components/home/TourSection.tsx`.

## Design system and styling

- **Tokens:** semantic CSS custom properties in `app/globals.css` define
  surfaces (`abyss`, `navy`, `panel`, `panel-raised`), lines, text (`frost`,
  `mist`, `dim`), accents (`signal`, `signal-strong`, `blueprint`, `solar`),
  status colors (`ok`/`success`, `warning`, `danger`), radii
  (`--radius-control`, `--radius-inset`, `--radius-panel`), and a shared panel
  shadow. Text colors pass WCAG AA against panel and background surfaces.
- **Shared palettes for JS visuals:** `lib/designTokens.ts` mirrors the CSS
  values for Recharts, SVG schematics, planet markers, and 3D scenes.
- **Shared classes:** `.page-shell`, `.section-shell`, `.page-title`,
  `.page-lede`, `.section-title`, `.eyebrow`, `.surface-card`,
  `.surface-inset`, `.surface-interactive`, `.field-control`,
  `.filter-chip`, and `.range-control` standardize layout, typography,
  surfaces, form fields, filter chips, and touch-friendly sliders.
- **Shared UI primitives:** `Button`, `Badge`, `Panel`, `SectionLabel`, `Logo`,
  and icons live in `components/ui/`. Buttons support primary, secondary, and
  ghost variants with wrapping labels and minimum touch heights; badges encode
  neutral, accent, success, warning, and danger tones.
- **Typography:** Geist for interface text and Geist Mono for technical labels,
  units, and readouts, loaded with `next/font/google`. Small labels are at
  least 11 px; body copy uses normal case for instructions and uppercase only
  for short technical labels.
- **Navigation:** `SiteHeader` provides the three primary destinations;
  `PrimarySubnav` shows the tools of the active destination on large screens
  and distinguishes **Guided pathways** (`/learn/pathways`) from the lesson
  routes; the mobile menu groups specialist tools under their primary
  destination.

## Accessibility and motion

- A skip link targets `<main id="main">`, and a global `:focus-visible` rule
  applies a visible cyan outline to keyboard-focusable elements.
- Form fields have labels, units, validation messages, and touch-friendly
  range inputs; tests cover lab input validation and error messages.
- 3D scenes support keyboard camera control and have 2D alternatives; the
  orbital mechanics lab's 2D view shares the same simulation state. Explore's
  3D canvas is keyboard-focusable with a role, description, and a manual 2D
  toggle.
- Pathway progressbars expose `role="progressbar"` with numeric values and
  step toggles use labelled `aria-pressed` buttons; the return banner and
  pathway links have clear text labels. Experiment, the orbital lab, and
  Challenge 01 add polite live result summaries, and dynamic loading states
  use `role="status"`.
- Charts and SVG diagrams include accessible labels/descriptions; chart
  plots are hidden from the accessibility tree while visible captions and
  collapsible data tables describe the same data.
- Shared controls and dynamic regions avoid dangling ARIA references: the
  mobile navigation panel stays in the DOM with `hidden`, and the Aerospace
  search combobox sets `aria-controls` only while its listbox exists. External
  links opened in a new tab include `rel="noopener noreferrer"`.
- `useReducedMotionPreference` detects `prefers-reduced-motion`; Explore starts
  paused, lesson 3D views require Play, and graph and CSS animations are
  disabled or shortened.
- `useSceneVisibility` pauses simulation clocks and 3D rendering when their
  viewport scrolls offscreen or the tab is hidden, and resumes them on return.
- The layout adapts from 320 px mobile widths to large desktops; responsive
  grids use single-column mobile layouts, and search/filter controls wrap.
- No formal screen-reader audit has been performed (see
  [`TESTING.md`](TESTING.md)).

## Rendering, build, and deployment

All page content comes from local data. The production build (`npm run build`)
was verified locally with 180 generated static and partial-prerender
pages/routes in December 2026. Dynamic Aerospace categories and slugs and the
three pathway pages are pre-rendered from local content. The two Experiment
lab routes, `/explore`, `/challenges`, and `/learn/pathways/[slug]` use partial
prerendering under the current `cacheComponents` setup because they read query
parameters or request parameters; all three pathway pages are still generated
from local content. No hosted deployment or CI pipeline is checked into this
repository; a deployment must be verified separately before claiming it is
live.
