# ASTRION — Agent Guide

ASTRION is an accessible, interactive aerospace engineering education platform. Read `architecture.md` before changing architecture, scientific calculations, or the 3D scene, and `README.md` for setup and commands.

## Non-negotiables

1. **Science stays out of components.** Put equations, constants, validation, and derived values in `modules/<domain>/` with explicit units, JSDoc, and Vitest tests. Components only call modules and render results.
2. **Do not fake functionality.** If a section, control, or model is not implemented, label it clearly. Planned pages may describe planned capabilities but must state that they are not built. Never add a button that looks operational but does nothing.
3. **State model limits next to results.** Any simplification (spherical Earth, no J2, no drag, no GMST, not-to-scale geometry) must be documented in code and visible in the interface where it matters.
4. **Keep the core account-free.** No auth, payments, database, or backend service is needed for exploration or learning features.
   All seven current sections (Explore, Learn, Experiment, Challenges, Discover, Aerospace, Resources) are live; there is no `PlannedSectionView` or `requirePlannedSection` helper. If a future section must start as a placeholder, give it an explicit static route file and label it honestly. Do not add a catch-all `[section]` route; Next.js 16 `cacheComponents` made it stream HTTP 200 for first-time unknown slugs. When a section changes status, update `content/sections.ts` so navigation, homepage, and availability copy stay in sync. `getAvailabilitySummary()` omits the planned-sections sentence when no section is planned.
5. **Branding and content are centralised.** Product name and shared copy live in `lib/brand.ts`; navigation, section data, and capabilities live in `content/sections.ts`; the guided Explore → Discover → Experiment → Understand path lives in `content/journey.ts`, rendered by `components/journey/JourneyNav.tsx` (bottom of the four core pages) and `components/home/JourneySection.tsx` (homepage) — keep every journey href pointing to a live route; the reference scenario lives in `content/referenceMission.ts`; experiment ranges/presets live in `content/experiment.ts`; lesson metadata, question sets for all three lessons, and learning-path data live in `content/lessons.ts`; challenge briefs and requirement limits live in `content/challenges.ts`; Discover mission profiles and public dataset links live in `content/missions.ts`; the connected aerospace database lives in `content/aerospace/` with its search index in `lib/aerospaceSearch.ts`; orbital lab limits/defaults/experiments/concepts live in `content/orbitalLab.ts`; curated free resources live in `content/resources.ts`. Do not hard-code "ASTRION" across components when `BRAND` is available.

## Architecture rules

- Next.js App Router + TypeScript strict. Server Components are the default. Add `"use client"` only to components that need state, effects, or browser APIs.
- Three.js / R3F / Drei code belongs in `components/3d/` and must load via `next/dynamic(..., { ssr: false })`. The initial homepage bundle should not include Three.js. Keep the 2D schematic available for devices without WebGL 2.
- Reuse `lib/hooks/useOrbitSimulation.ts` for time-based simulations. 3D scenes read `timeRef.current` in `useFrame`; React readouts update at a throttled telemetry interval. Do not add a second independent clock for the same scene.
- Experiment lab state: keep validated numbers and raw text drafts separate (`components/experiment/useExperimentControls.ts`). Invalid text shows an error while calculations keep the last valid orbit. Never pass invalid values to `modules/orbits`. The comparison preset selection is presentational and combines validated inputs from `content/experiment.ts` with module outputs.
- Recharts code belongs in client components (`components/experiment/ExperimentCharts.tsx`). Disable chart animation, provide a sample data table, and label charts with captions. Input ranges shown in the UI belong in `content/experiment.ts`; the science module still validates every value.
- Ground tracks are calculated in `modules/orbits` (`groundTrackSamples`, `groundTrackOverOrbits`, `earthRotationDuringOrbitDeg`). `components/orbits/GroundTrackMap.tsx` is a shared presentational SVG map; it splits lines at orbit boundaries and 180° longitude. Do not put projection or physics formulas inside the map component.
- Elliptical orbit calculations live in `modules/orbits/ellipticalOrbit.ts` (`createEllipticalOrbit`, `speedAtRadiusKm`, `ellipsePlanePoints`, and the ideal-burn helpers). The elliptical model is planar and limited to bound ellipses (0 ≤ e < 1). `components/orbits/EllipticalOrbitSchematic.tsx` only scales and draws points from `ellipsePlanePoints`; do not add orbit geometry formulas to it. Lesson 03 and the Experiment ellipse extension call the module and keep their ranges in the UI components; any new UI range must stay inside the module domain (100–100000 km, apogee ≥ perigee).
- Challenge requirement checks use `modules/orbits/constraints.ts` (`checkMinimum`, `checkMaximum`, `checkRange`) with numeric limits in `content/challenges.ts`. Requirement results must show values and margins as text and must not rely on colour alone. Challenge state stays in component memory unless a later milestone adds opt-in persistence.
- Phase 2 orbital mechanics calculations live in `modules/orbital-mechanics/` (`constants.ts`, `units.ts`, `mechanics.ts`, `kepler.ts`, `maneuvers.ts`, `index.ts`) and store SI units internally with display conversions at the boundary. This engine is separate from `modules/orbits`, which stays unchanged for existing pages. Components and `lib/orbitalLab.ts` must call the engine; never add orbital equations, Kepler solving, transfer/plane-change formulas, or body constants inside a React component or 3D scene.
- Mission-to-lab transfer lives in `lib/missionTransfer.ts` and must stay small and validated. It may copy only published profile values from `content/missions.ts`: altitude and inclination into the circular lab (missing RAAN stays at `DEFAULT_EXPERIMENT_PARAMS.raanDeg` and is flagged illustrative), and altitude only into the orbital mechanics lab as a circular Earth orbit (e = 0, lab-default mass, inclination unused). Reject ids outside the lab's validated ranges instead of clamping or inventing values; MEO/GEO profiles therefore link to the circular lab only. Resolve `?mission=<id>` in the route server component and pass typed initial props through a Suspense boundary — no global store, backend, or client query parsing. Keep published input labels distinct from recalculated lab output, and update `tests/missionTransfer.test.ts` when profiles or transfer rules change.
- Lab UI state is split: `components/lab/useOrbitalLab.ts` holds validated `LabParams` and raw text drafts (invalid drafts show errors and keep the last valid orbit); `lib/hooks/useLabClock.ts` owns simulation time, play/pause, speed, reset, and reduced-motion behavior and calls `propagateBoundOrbit` only to derive telemetry. The 3D scene reads `simulationTimeRef` in `useFrame`; React readouts refresh on a throttled interval. Do not move clock logic into the engine or add a second simulation clock.
- Maneuver planner calculations live in `modules/orbital-mechanics/maneuvers.ts` (`planHohmannTransfer`, `planBiEllipticTransfer`, `planeChangeDeltaVMps`, `planPlaneChange`); keep UI ranges in `content/orbitalLab.ts` and planner state/clamping in `components/lab/useManeuverPlanner.ts`. The selected plan overlays both the 3D and 2D views; keep its paths derived from engine `BoundOrbit` outputs and update `tests/orbitalManeuvers.test.ts` when equations or limits change.
- `components/lab/OrbitalLabScene.tsx` is loaded through `next/dynamic(..., { ssr: false })` in `OrbitLabViewport.tsx` and wrapped by `WebGLBoundary`; `OrbitalLabFallback.tsx` is the SVG fallback when WebGL 2 is unavailable or the scene errors. Drei `Html` labels and camera fitting rely on live bounds; keep scene position, periapsis/apoapsis markers, and vehicle animation driven by engine outputs. Recharts graphs belong in `LabCharts.tsx` with disabled animation and sample data tables.
- Guided experiments and concepts are data-driven from `content/orbitalLab.ts`; dynamic explanations are pure functions in `lib/orbitalLab.ts` built from the actual orbit and last change, and the UI separates **What changed and why** into current calculated values and the physical relationship. Keep explanations tied to calculated values, not fixed claims. Preserve the beginner hierarchy in `LabControlPanel.tsx`: periapsis altitude and eccentricity stay visible first, while semi-major axis/velocity and mass/speed/view toggles remain in collapsed advanced groups; keep guided experiments reachable from the Start here strip and each card's stable `#guided-<id>` anchor.
- Saved investigations are the only persistence in the lab, and they are opt-in and local: pure validation/serialization helpers live in `lib/savedInvestigations.ts`, browser storage uses `useSyncExternalStore` in `lib/hooks/useSavedInvestigations.ts` under the versioned key `astrion:orbital-lab:saved-investigations:v1`. Never upload snapshots or store them outside `localStorage`; validate and drop corrupted or out-of-range entries on read; keep the save action explicit and the local-only nature visible in the UI. `tests/savedInvestigations.test.ts` covers the pure helpers.
- Resources content lives in `content/resources.ts` (`RESOURCE_CATEGORIES`, `RESOURCE_COUNT`, `RESOURCES_REVIEWED`); `app/resources/page.tsx` renders it statically. Every external item must use an official or publisher `https://` URL, `target="_blank"`, `rel="noreferrer"`, explicit access text, and hidden "(opens in a new tab)" text. Related internal links must point to real routes. Verify URLs before adding or replacing them, and do not fetch, mirror, or claim affiliation with external providers. `tests/resources.test.ts` checks structure, URL shape, related routes, and availability copy; URL reachability is checked manually.
- Learn interactive components are client-only and stateless outside React state. `KnowledgeCheck` receives each lesson's questions as a prop; do not import one lesson's questions inside it. Knowledge-check answers must not be sent to a server or saved unless a later milestone explicitly adds opt-in persistence.
- Discover data lives in `content/missions.ts` (`MISSION_PROFILES`, `PUBLIC_DATASETS`). Profiles are static snapshots with official `https://` source links. `components/discover/MissionExplorer.tsx` calls `modules/orbits` (`createCircularOrbit`, `orbitsPerDay`, `maxLatitudeDeg`) and must not add orbit formulas. Keep published altitude/inclination visually separate from calculated values, keep each profile's model limits honest, do not fetch datasets at runtime, and keep `tests/missions.test.ts` passing when profiles change. Mission cards keep stable `id="mission-<id>"` anchors used by `/aerospace/satellites` links. Mission-to-lab hand-off lives in `lib/missionTransfer.ts` — see the architecture rule below.
- Aerospace data lives in `content/aerospace/` (`types.ts`, `sources.ts`, `organizations.ts`, objects split by category, missions split by group, `components.ts`, `index.ts`). Every record uses the shared base schema plus category-specific fields, cites registered source IDs, carries a verification status, last-updated date and explicit data gaps; never invent missing specs — omit unknown fields and list them in `dataGaps` so profiles show "Not verified in cited sources". Run `validateAerospaceData()` in tests when records change and keep object↔mission and component↔object links bidirectional.
- Unified search is built in `lib/aerospaceSearch.ts` from the database and existing `MISSION_PROFILES`; it includes the five satellite-only Discover profiles and excludes ISS, Hubble and Landsat 9 to avoid duplicate entries with full object records. Keep the existing satellite search/Discover page behavior intact. `components/aerospace/AerospaceSearch.tsx` renders results, suggestions, quick queries, filters, and show-more; preserve keyboard access (combobox/listbox, Tab/Enter/Escape, Arrow keys) and the static server page wrapper in `app/aerospace/search/page.tsx` (Suspense around the query-param client).
- Aerospace visuals are strictly non-3D unless a verified asset with documented provenance and usage rights exists. `components/aerospace/SchematicDiagram.tsx` draws simplified SVG schematics with numbered keyboard-accessible subsystem markers, a polite live detail panel, and an explicit "No verified 3D model" note; do not add a generic 3D model, label a schematic as accurate, or copy licensed photos. `components/aerospace/AerospaceExplorer.tsx` provides category tabs, object select, previous/next, and component links without WebGL; keep it usable with mouse, touch, keyboard, and low-performance devices.
- Aerospace profiles and indexes: `components/aerospace/ObjectProfile.tsx` renders the five reusable profile sections (Overview, Technical Specifications, Engineering Systems, Mission History, References) plus linked components, missions, related objects, and data gaps. `app/aerospace/objects/[slug]`, `missions/[slug]`, `components/[slug]`, and `organizations/[slug]` use `generateStaticParams` and async `params` with explicit `notFound()`; do not add a catch-all route or `dynamicParams` segment config. `/aerospace/satellites` lists all eight existing Discover profiles and links to `/discover#mission-<id>`. Registered sources carry publisher, HTTPS URL, retrieval date, and usage note; the app does not fetch external sources at runtime, and `getSources` filters unknown IDs safely.
- The Canvas uses `frameloop="demand"` while paused. Any state change that alters the image while paused must call `invalidate()` (see `SceneInvalidator` and `CameraController`).
- 3D scene units: 1 unit = Earth mean radius (6371 km). ECI km → scene via `eciToThreeScene`: `(x, y, z)_ECI → (x, z, −y)_scene`, Y-up.
- Follow the current React Hooks lint rules (they are enforced as errors):
  - Do not read or write refs during render. Use effects for initial placement (`useLayoutEffect` in `Satellite.tsx`) or event callbacks.
  - Do not call `setState` synchronously in an effect body. Derive state, update inside async/event callbacks, or use `useSyncExternalStore` (see `useReducedMotionPreference.ts` and `useWebGL2Support.ts`).
  - Do not mutate values returned from hooks during render (`Earth.tsx` uses a `TextureLoader` subclass to set sRGB color space during loading instead).
- Use `lib/cn.ts` and Tailwind theme tokens from `app/globals.css`. Reuse components from `components/ui/` before adding new primitives.
- Validate all user-controlled numeric inputs; throw `RangeError` in scientific modules and ignore invalid UI settings gracefully.

## UI and accessibility baseline

- Keep the restrained visual language: deep navy/near-black surfaces, subtle blue/cyan accents, frost/mist/dim text hierarchy, mono technical labels, precise spacing, no heavy glow or generic marketing gradients.
- Every page needs one `h1`, landmarks, a keyboard path for every action, visible focus styles, and honest status text (not colour alone).
- The 3D satellite is pointer-selectable, but the "Select satellite" overlay button is the required keyboard/alternative path. Keep it in sync with `aria-pressed` and the information panel.
- Honour reduced motion: simulation starts paused; OS preference changes pause active motion; CSS transitions collapse. Never auto-play before the client preference is known.
- Keep desktop + mobile layouts usable at small widths (the Explore viewport is designed for 390 px wide phones).
- Use plain language in user-facing copy. Avoid jargon without explanation.

## Scientific module contract

When adding calculations (orbits, atmospheres, propulsion, structures, etc.):

- Define constants with names that include units, or document units in JSDoc on every exported value.
- Validate finite values, ranges, and sample counts; throw `RangeError` with a clear message.
- Use SI internally for new scientific domains and convert only at display boundaries (the Phase 2 `modules/orbital-mechanics/` engine is the reference pattern); the older `modules/orbits/` model keeps its documented km/s/deg/rad units.
- Write independent tests that check physical identities, known approximate values, boundary behaviour, and invalid inputs.
- Document assumptions in the module header and, when relevant, in the page's "Scientific model and assumptions" panel.

## Commands

Run the smallest sufficient check, and before finishing any non-trivial change run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Then verify the affected page in a browser when UI, WebGL, or interaction changed. Report what was observed and what remains unverified; do not claim runtime behaviour from a passing build alone.

## File map

- `app/` — routes, layout, metadata, global CSS, 404, favicon.
- `components/3d/` — Earth, satellite model, orbit path, starfield, Explore viewport, Learn scenes (`LessonScene.tsx`), WebGL boundary.
- `components/explore/` — Explore experience, controls, satellite picker, info panel, 2D fallback.
- `components/challenges/` — Challenge designer workspace.
- `components/experiment/` — Circular orbit lab controls, preview, ground track, comparison, elliptical extension, Recharts graphs.
- `components/lab/` — Orbital mechanics lab: coordinator, controls, viewport, 3D scene, 2D SVG fallback, results, dynamic explanation, charts, maneuver planner, saved investigations, guided experiments, concepts, model notes, and UI hooks.
- `components/learn/` — Lesson 3D scene frame (`LessonSceneShell.tsx`), calculated equation rows (`LiveEquation.tsx`), lesson sliders, plane/ground-track lab, ellipse lab, knowledge check, learning path.
- `components/discover/` — Mission profile explorer for `/discover`.
- `components/aerospace/` — Unified search, search page wrapper, 2D schematic explorer, category glyphs, and object profile.
- `components/home/`, `components/journey/` (guided-journey bar for the four core pages), `components/layout/`, `components/orbits/` (shared orbital schematic, ground-track map, and elliptical orbit schematic), `components/ui/`.
- `content/` — section map, reference mission, Explore satellite list (`content/exploreSatellites.ts`), experiment presets, lesson data, challenge brief, mission profiles and public dataset links, orbital lab and maneuver planner content, aerospace database (`content/aerospace/`), and free-resource index.
- `lib/` — brand, formatting, projection, WebGL check, orbital lab model helpers, saved-investigation helpers, aerospace search index (`lib/aerospaceSearch.ts`), hooks (including `useLabClock.ts`, `useLessonClock.ts`, and `useSavedInvestigations.ts`).
- `modules/orbits/` — pure km-based circular and elliptical orbit models, experiment helpers, and constraint checks.
- `modules/orbital-mechanics/` — pure SI orbital mechanics engine for the Phase 2 lab: constants/body data, units, mechanics, Kepler propagation, and maneuvers.
- `tests/` — Vitest suites (191 tests).
- `public/textures/` — Earth imagery and credit note.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
