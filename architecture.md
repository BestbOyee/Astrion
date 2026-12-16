# ASTRION Architecture

This document describes the current ASTRION architecture: folder responsibilities, scientific model, simulation clock, 3D rendering, fallback behavior, the Experiment lab, the Learn lessons, the first Challenge brief, and the decisions that future work should preserve.

## 1. Goals and scope

ASTRION should feel like an aerospace research and exploration environment, not a course website. The current scope is:

- A responsive application shell and design system.
- A homepage that states the purpose and platform map clearly.
- **Explore**: a 3D Earth and a reference satellite on a documented orbit, with a live 2D schematic fallback and manual 2D view.
- **Experiment**: a circular orbit lab with validated inputs, presets, a live schematic, Recharts graphs with sample data tables, a two-orbit ground-track map, and a side-by-side preset comparison.
- **Learn**: two interactive lessons. Lesson 01 covers circular orbit speed and period; Lesson 02 covers orbit planes, inclination, RAAN, and ground tracks. Each has a local knowledge check, and both show a learning path with Lesson 03 marked as planned.
- **Challenges**: Challenge 01, a polar climate observer design brief with live requirement checks, calculated margins, a ground-track map, and an example solution.
- Clear labels wherever a model is simplified, and honest placeholders for sections that are not built.

Discover and Resources are intentionally not implemented. Their planned pages use one shared component and one data file so future sections can replace them incrementally.

## 2. Technology stack

| Concern | Technology | Notes |
| --- | --- | --- |
| App framework | Next.js 16.5.2, App Router | Turbopack build, `cacheComponents` and `partialPrefetching` enabled by the current scaffold. |
| UI runtime | React 19.3.1 | Server Components by default; client components only where interaction needs them. |
| Language | TypeScript 5.9, strict mode | `@/*` path alias to the repository root. |
| Styling | Tailwind CSS 4.3 | Theme tokens defined with `@theme` in `app/globals.css`; loaded through `@tailwindcss/turbopack`. |
| 3D | Three.js 0.187, `@react-three/fiber` 9.8, `@react-three/drei` 10.7 | Loaded only on `/explore` with `next/dynamic` and `ssr: false`. |
| Charts | Recharts 3.11 | Used by the Experiment lab graphs. Charts are client components; animation is disabled and each chart has a sample data table. |
| Tests | Vitest 5.1 | Node environment, no DOM; 94 tests for the orbital model, constraints, challenge requirements, and 2D projection. |
| Lint | ESLint 10 + `eslint-config-next` 16.5.2 | Includes the newer React Hooks rules (no ref access or setState directly in effect bodies, etc.). |

No backend, database, auth, or analytics are present. Every route is statically rendered; planned Discover and Resources pages have explicit static placeholder routes, while Learn, Experiment, and Challenges render real features with client interactions.

## 3. Folder responsibilities

```text
app/
  layout.tsx            Root shell: fonts, metadata, skip link, header, footer
  page.tsx              Homepage composition
  explore/page.tsx      Explore route header + ExploreExperience
  learn/page.tsx              Lesson 01 page + interactive components
  learn/orbit-planes/page.tsx Lesson 02 page + ground-track lab
  experiment/page.tsx         Circular orbit lab route header + ExperimentExperience
  challenges/page.tsx         Challenge 01 brief + ChallengeDesigner
  discover/page.tsx           Explicit static placeholder routes (also resources)
  not-found.tsx         404 page
  globals.css           Tailwind import, theme tokens, base styles, utilities
  icon.svg              Favicon

components/
  3d/                   Three.js / React Three Fiber scene (client only)
  challenges/           Challenge designer workspace (client)
  explore/              Explore page UI, controls, info panel, 2D fallback
  experiment/           Lab controls, preview, ground track/comparison, Recharts charts
  home/                 Homepage sections and hero visual
  layout/               Header, footer, planned-section view
  learn/                Lesson sliders, plane/ground-track lab, knowledge check, learning path
  orbits/               Shared 2D orbital schematic and ground-track map (SVG)
  ui/                   Button, Badge, Panel, SectionLabel, Logo, icons

content/
  sections.ts           Platform map: names, summaries, status, availability copy
  referenceMission.ts   ASTRION-1 scenario data + validated REFERENCE_ORBIT
  experiment.ts         Lab input ranges, defaults, LEO/MEO/GEO example presets
  lessons.ts            Lesson metadata, questions, learning-path items
  challenges.ts         Polar climate observer brief, limits, requirements, example

lib/
  brand.ts              Central brand name, tagline, description, mission
  cn.ts                 Tiny className joiner (no clsx dependency)
  format.ts             Number/time/latitude/longitude display formatting
  orbitalProjection.ts  Orthographic projection for 2D schematics
  webgl.ts              WebGL 2 capability check
  hooks/                Simulation clock, reduced-motion, WebGL support hooks

modules/
  orbits/               Pure orbital mechanics module (no React/Three imports)
    circularOrbit.ts    Orbit creation, state, ground tracks, Earth rotation
    constraints.ts      checkMinimum, checkMaximum, checkRange with margins
  index.ts              Public exports

public/textures/        Earth texture (NASA Blue Marble) + credits

tests/                  Vitest tests for modules/orbits, challenge requirements, and lib/orbitalProjection (94)
```

## 4. Routes

| Route | Type | Status |
| --- | --- | --- |
| `/` | Static | Live homepage |
| `/explore` | Static shell + client experience | Live |
| `/experiment` | Static shell + client lab | Live Circular orbit lab |
| `/learn` | Static lesson + client example | Live Lesson 01 |
| `/learn/orbit-planes` | Static lesson + client example | Live Lesson 02 |
| `/challenges` | Static shell + client workspace | Live Challenge 01 |
| `/discover`, `/resources` | Static, explicit `app/<section>/page.tsx` files | Planned; page clearly says "Not available yet" |
| Unknown paths | 404 | Rendered by `app/not-found.tsx` with an HTTP 404 status |

Each planned section has its own explicit static route under `app/<section>/page.tsx`. The file calls `requirePlannedSection`, fails at build time if the definition is missing or no longer marked `planned`, and renders the shared `PlannedSectionView`. They never render a fake feature: the view shows only planned capabilities, a clear "Not available yet" notice, and links to the live Explore experience. Explore, Learn, Experiment, and Challenges are real features. `content/sections.ts` owns the statuses and a shared `getAvailabilitySummary()` sentence used by the header, homepage, and planned pages; it currently reads "Explore, Learn, Experiment, and Challenges are available now. 2 sections are in development."

There is no catch-all `[section]` route. Under Next.js 16 `cacheComponents`, a catch-all that calls `notFound()` can stream an HTTP 200 response on the first request to an unknown slug before later requests are cached as 404. Explicit static routes make every unknown URL a direct 404.

## 5. Scientific calculation architecture

### 5.1 Separation rule

All orbital mechanics lives in `modules/orbits`. Components import calculation results; they never contain the equations. UI components only validate/forward settings, call the module, and display results.

The only other numeric helper is `lib/orbitalProjection.ts`, which projects an already-calculated inertial position onto a 2D view plane for drawing. It does not change orbital physics. `GroundTrackMap` converts sampled longitude and latitude to SVG coordinates for display only; it does not calculate positions or orbits.

### 5.2 Constants and units

`modules/orbits/constants.ts` documents every constant with units:

- `EARTH_MU_KM3_S2 = 398600.4418` km³/s² — geocentric gravitational parameter.
- `EARTH_MEAN_RADIUS_KM = 6371.0` km — mean radius; the model is spherical, so the equatorial radius is not used.
- `EARTH_ROTATION_RATE_RAD_S = 7.2921159e-5` rad/s — sidereal rotation rate.
- `MIN_CIRCULAR_ALTITUDE_KM = 100` km and `MAX_CIRCULAR_ALTITUDE_KM = 100000` km — input bounds (the lower bound avoids unrealistically low circular orbits in the dense atmosphere).

All internal calculations use km, seconds, and radians. `CircularOrbit` stores both degrees (for display) and radians (for calculation) to avoid repeated conversion in components.

### 5.3 Circular orbit model

`createCircularOrbit(input)` validates inputs and returns a frozen `CircularOrbit`:

- Throws `RangeError` for non-finite values, altitude outside 100–100000 km, or inclination outside 0–180°.
- Normalises RAAN and initial argument of latitude to `[0, 360)`.
- Derives radius, period, mean motion, and speed from first principles:
  - `r = R⊕ + h`
  - `T = 2π √(r³ / μ)`
  - `n = √(μ / r³)` (= `2π / T`)
  - `v = √(μ / r)`

`positionAtTime(orbit, seconds)` returns the Earth-centred inertial (ECI) position:

```text
u(t) = u₀ + n t
x = r (cos Ω cos u − sin Ω sin u cos i)
y = r (sin Ω cos u + cos Ω sin u cos i)
z = r (sin u sin i)
```

`stateAtTime(orbit, seconds)` adds derived state for teaching and UI:

- `argumentOfLatitudeDeg` = `u`.
- `latitudeDeg` = `asin(sin u · sin i)` on a spherical Earth.
- `longitudeDeg` = inertial longitude `atan2(y, x)` minus Earth's sidereal rotation `ω⊕ · t`, wrapped to `[-180, 180)`. The epoch offset (GMST) is deliberately omitted, so this is simulation-relative longitude, not a real-world ECEF prediction.

`orbitPathPoints(orbit, sampleCount = 180)` samples one closed period for drawing. `eciToThreeScene` converts ECI km to Three.js scene units (1 unit = Earth mean radius) using `(x, y, z)_ECI → (x, z, −y)_scene`, preserving a right-handed Y-up frame with inertial north as scene +Y.

Additional pure helpers in `modules/orbits/circularOrbit.ts` support the lab and lesson:

- `orbitsPerDay(orbit)` = `86400 / T`, the number of revolutions in one mean solar day.
- `maxLatitudeDeg(orbit)` = `asin(|sin i|) · 180/π`, the highest latitude magnitude reached. This equals inclination for prograde orbits (0–90°) and 180° − inclination for retrograde orbits (90–180°).
- `geostationaryAltitudeKm()` solves `sqrt(μ / r³) = ω⊕` for `r = (μ / ω⊕²)^(1/3)` and returns `r − R⊕` (about 35,793.17 km for R⊕ = 6371.0 km). This is the altitude where a circular equatorial orbit matches Earth's sidereal rotation in this model. The commonly quoted 35,786 km uses the equatorial radius 6378.137 km.
- `altitudeSweep({ minAltitudeKm, maxAltitudeKm, sampleCount = 48 })` validates bounds within the module domain and `sampleCount` in 2–1000, then returns `sampleCount + 1` points computed through `createCircularOrbit` at zero inclination. Period and speed do not depend on inclination, so the sweep reports both plus radius and orbits per day.
- `groundTrackSamples(orbit, sampleCount = 180)` validates `sampleCount` in 8–2000 and returns `{ elapsedSeconds, elapsedMinutes, latitudeDeg, longitudeDeg }` for `sampleCount + 1` times over one period using `stateAtTime`. The final longitude includes Earth's rotation during the orbit, so it is shifted west relative to the start.
- `groundTrackOverOrbits(orbit, { orbitCount = 2, samplesPerOrbit = 120 })` validates `orbitCount` as an integer from 1 to 10 and `samplesPerOrbit` from 8 to 2000, then returns `orbitCount * samplesPerOrbit + 1` points tagged with a zero-based `orbitIndex`. Each later orbit starts west of the previous one as Earth rotates. With `orbitCount: 1`, the samples match `groundTrackSamples`.
- `earthRotationDuringOrbitDeg(orbit)` = `ω⊕ · T` in degrees, Earth's sidereal rotation during one orbital period. It is about 23.3° for the ASTRION-1 orbit and 360° for a geostationary orbit. The ground track shifts west by this angle between orbits before wrapping at 180°.

`modules/orbits/constraints.ts` holds pure numeric checks used by engineering design requirements:

- `checkMinimum(value, minimum)` checks `value >= minimum` and returns `{ meets, margin }` with `margin = value − minimum`.
- `checkMaximum(value, maximum)` checks `value <= maximum` and returns `margin = maximum − value`.
- `checkRange(value, minimum, maximum)` checks `minimum <= value <= maximum`; `margin` is the distance to the nearest limit (`min(value − minimum, maximum − value)`).
- Margins are positive inside a requirement, zero on the boundary, and negative outside. All three throw `RangeError` for non-finite inputs, and `checkRange` also rejects `minimum > maximum`. These helpers do not calculate orbital physics; they compare module outputs with limits from `content/challenges.ts`.

### 5.4 Reference mission

`content/referenceMission.ts` defines the educational scenario ASTRION-1:

- Altitude 420 km, inclination 51.6°, RAAN 40°, initial argument of latitude 300°.
- The initial angle is chosen so the satellite starts on the camera-facing side of Earth; it is not a real epoch state.
- `REFERENCE_ORBIT` is produced once by `createCircularOrbit`.

Calculated values for this orbit: radius 6791 km, period 5569.44 s (92.824 min), speed 7.6613 km/s, mean motion 0.00112815 rad/s (about 15.51 orbits per day). UI displays rounded values (92.8 min, 7.66 km/s).

### 5.5 Tests

`tests/circularOrbit.test.ts` (71 tests) independently checks derived quantities, known LEO approximate values, angle normalisation, input validation, constant radius, period closure and half-period symmetry, ascending node, polar geometry, Earth-fixed longitude drift and wrapping, path sampling, and coordinate conversion. It also covers orbits per day, peak latitude for prograde/retrograde/polar orbits, the geostationary condition (mean motion equals Earth's sidereal rotation rate), altitude-sweep endpoints/validation/monotonic trends, ground-track sampling (closure in latitude, west shift in longitude, peak latitude, sample validation), multi-orbit ground tracks (orbit tagging, single-orbit equivalence, westward start shift, defaults, validation), and Earth rotation per orbit. `tests/constraints.test.ts` (9 tests) checks minimum/maximum/range pass, boundary, negative-margin, and validation cases. `tests/challenge.test.ts` (4 tests) verifies that the example design meets all four requirements with positive margins, that the initial design misses at least one requirement, that slider limits include the example, and that both 88° and 92° meet peak-latitude coverage while 87° does not. `tests/orbitalProjection.test.ts` (10 tests) checks orthonormal view bases, invalid input, projection radius/depth identity, north orientation, and scale independence. Total: 94 tests.

Run with `npm test`.

## 6. Simulation clock

`lib/hooks/useOrbitSimulation.ts` is the single source of simulated time. It is independent of WebGL, so the 2D fallback keeps running if the 3D scene fails.

- **Mutable clock**: `timeRef.current` holds simulated seconds. A `requestAnimationFrame` loop adds `delta × timeScale`, with frame delta capped at 0.1 s to avoid jumps after a hidden tab or slow frame.
- **React updates**: `telemetry` (state snapshot + `elapsedSeconds` + completed `orbitCount`) updates at `telemetryIntervalMs` (100 ms in Explore, 50 ms in the homepage hero) for the info panel, controls, and 2D schematic.
- **3D updates**: the Canvas reads `timeRef.current` in `useFrame` each rendered frame, avoiding 60 Hz React state updates.
- **Speed**: `initialTimeScale` defaults to 60 simulated seconds per real second. The UI offers 1× real time, 30×, 60×, and 300×. `setTimeScale` ignores non-finite values and values outside `[0.01, 1000]`. At 60× one orbit takes about 92.8 real seconds.
- **Play state**: the hook derives `playing` from an optional explicit user choice, otherwise `autoPlay && hydrated && !reducedMotion`. The device preference is read through `useSyncExternalStore` (`useReducedMotionPreference`). Server HTML and hydration render paused; after hydration normal devices start automatically, reduced-motion devices stay paused. A `matchMedia` change listener pauses motion if reduced motion is switched on even during playback.
- **Pause/Reset**: pausing snapshots the exact clock value into React state. Reset sets `timeRef.current = 0`, updates telemetry, and increments `revision`; Explore passes `revision` to the 3D scene as an invalidate signal because the canvas runs in `frameloop="demand"` while paused.

## 7. 3D rendering architecture

### 7.1 Loading boundary

- `next/dynamic(() => import("@/components/3d/OrbitalViewport"), { ssr: false })` splits Three.js, Drei, R3F, and the scene out of the server render and initial bundle. The homepage hero uses a lightweight SVG instead of WebGL.
- `useWebGL2Support` performs a cached WebGL 2 capability check (`lib/webgl.ts`) through `useSyncExternalStore` with a `null` server snapshot, avoiding hydration mismatches and a setState-in-effect. `null` → "Preparing viewport"; `true` → 3D; `false` → 2D fallback.
- `EarthTextureLoader` subclasses `TextureLoader` to set `colorSpace = SRGBColorSpace` before returning the texture to Suspense-based loading; no hook return values are mutated during render.
- `WebGLBoundary` is an error boundary around the Canvas. R3F rethrows canvas errors into the DOM tree, so this boundary catches WebGL, shader, or texture failures and switches the experience to the 2D fallback.
- The loading overlay ("Loading Earth model") is shown until the Earth mesh is mounted and calls `onSceneReady`.

### 7.2 Scene graph and scale

One scene unit equals Earth's mean radius (6371 km). The orbit radius is therefore 6791 / 6371 ≈ 1.066 units. The satellite mesh and its selection ring are **not to scale** and are enlarged for visibility and touch selection.

- **Earth** (`components/3d/Earth.tsx`): UV sphere (64 × 48 segments), equirectangular 2048 × 1024 NASA Blue Marble texture, `meshStandardMaterial`. `rotation.y = ω⊕ × simulationTime` models eastward sidereal rotation. Texture longitude 0 sits at scene +X at t = 0, matching the orbital frame mapping and Earth-fixed longitude calculation; there is no axial tilt.
- **Atmosphere**: slightly larger sphere (scale 1.07) rendered `BackSide` with an additive GLSL rim shader, no depth write. Depth testing hides the part behind the Earth.
- **Starfield** (`Starfield.tsx`): 700 deterministic points from a seeded PRNG in one draw call at radius 28–52 units.
- **Orbit path** (`OrbitPath.tsx`): `orbitPathPoints(orbit, 240)` converted to scene coordinates, sampled into a closed centripetal `CatmullRomCurve3`, and drawn as a thin `TubeGeometry` (radius 0.0062, 360 segments) with a cyan basic material and `depthWrite = false`. Using geometry instead of a one-pixel line keeps the path readable; depth testing hides it when Earth blocks the view.
- **Satellite** (`Satellite.tsx`): procedural bus, gold foil band, two solar arrays with cell strips, dish, and whip antenna. The group position is updated each frame from `stateAtTime` → `eciToThreeScene`. An oversized invisible sphere (radius 0.24) is the pointer hit target; a `Billboard` ring marks hover/selection. Initial placement happens in `useLayoutEffect` so the ref is not read during render.
- **Lighting**: one warm directional key light, one dim blue fill light, and ambient light; no shadows or post-processing.

### 7.3 Camera and controls

- Perspective camera at `[2.6, 1.05, 4.25]`, FOV 36°, near 0.05, far 160.
- Drei `OrbitControls`: left-drag/mouse rotation, scroll zoom, one-finger touch rotate, two-finger pinch zoom + twist (`TOUCH.DOLLY_ROTATE`), damping enabled, pan disabled, polar angle clamped, distance clamped 2.5–8 units. Drei invalidates the frame loop on control changes, so controls work while paused in `demand` mode.
- "Reset view" increments `resetSignal`; `CameraController` calls `controls.reset()` and invalidates one frame.
- Selection is available in three ways: clicking/tapping the satellite in 3D, the keyboard-focusable "Select satellite" button over the viewport, or `aria-pressed` toggling off. Selected state adds a ring, highlights the information panel border, updates the badge, and announces the change in a polite live region. Satellite clicks call `stopPropagation`.

### 7.4 Rendering performance

- Canvas DPR is capped at `[1, 1.75]`, antialiasing on.
- `frameloop` is `"always"` only while playing; when reduced-motion or a user pause holds the simulation, it switches to `"demand"`. A `SceneInvalidator` invalidates once when selection, playing, or the simulation `revision` changes; camera resets also invalidate. Telemetry updates from React never re-render the memoised viewport (`React.memo`) because the scene reads the time ref.
- Earth texture is 473 KB JPEG at 2048 × 1024; stars are one draw call; geometry counts are small and mesh segments are moderate for mobile GPUs.

## 8. 2D schematic, fallback, and manual view toggle

`lib/orbitalProjection.ts` builds an orthonormal view basis from a fixed viewing direction and projects only the **direction** of each ECI position to a chosen pixel radius. `components/orbits/OrbitalSchematic.tsx` draws Earth as a stylised graticule disc, the sampled orbit polygon, four reference ticks, and the satellite marker. Orbit spacing is enlarged (radius 208 px vs Earth 156 px on a 540 × 460 viewBox) for clarity; it is labeled as a schematic and is not a scale drawing.

The schematic is used in three places:

1. **Homepage hero** — driven by `useOrbitSimulation` with its own Play/Pause/Reset controls and live sim time.
2. **Explore 2D view and fallback** — shown automatically when WebGL 2 is unavailable or the 3D boundary catches an error, and optionally when the user chooses 2D. `ExploreExperience` keeps `forceFallback` (runtime error) and `userViewMode` (`"3d" | "2d"`). `canUse3D = webglSupported === true && !forceFallback`; the viewport mode is `checking` before the capability check resolves, otherwise `3d` when `canUse3D && userViewMode !== "2d"`, otherwise `fallback`. `manual2D` is true only when 3D is available but the user chose 2D. Switching to 2D unmounts the Canvas and frees GPU resources; the simulation hook lives in `ExploreExperience`, so the clock and telemetry continue and the schematic keeps moving. Switching back sets `sceneReady` to false, remounts the Canvas, and shows the loading overlay until Earth signals ready. The overlay shows a keyboard-accessible view-switch button only when `canUse3D` is true. Manual 2D shows a "2D view" notice; automatic fallback shows the amber "2D fallback" notice explaining that rotation and zoom need WebGL 2. 3D-only controls (Reset view, drag/zoom hints) are hidden in fallback mode. In manual 2D mode, the user can return to 3D from the same button.
3. **Experiment preview** — a static `OrbitalSchematic` for the current orbit at phase `T/8`, with initial argument of latitude 0. The orbit polygon reflects inclination and RAAN, and the satellite marker is fixed; this preview does not animate and does not need WebGL. Its labels and panel copy state that spacing is not to scale.

## 9. Experiment lab, Learn lessons, and Challenges

### 9.1 Circular orbit lab (`/experiment`)

- **Input ranges** live in `content/experiment.ts`: altitude 160–36,000 km, inclination 0–180°, RAAN 0–360°, with labels, units, and steps. These are narrower than the module bounds (100–100,000 km) so the controls stay usable on screen. The module still validates every value it receives. Defaults match ASTRION-1.
- **Presets** are example scenarios only: LEO (420 km, 51.6°, RAAN 40°), MEO (20,200 km, 55°, RAAN 40°), and GEO (equatorial, `Math.round(geostationaryAltitudeKm())` = 35,793 km in this spherical model). The interface says they are not live mission data and explains the spherical-Earth GEO altitude.
- **Control state** (`useExperimentControls.ts`): state holds validated `params` and raw text `drafts`. Text changes are parsed and range-checked. A valid draft updates `params`; an invalid or empty draft keeps the last valid `params` and stores a per-field error message. Sliders update both values directly, and presets/reset replace both. Errors are derived during render; there is no setState-in-effect. If any draft is invalid, the panel says the preview, readouts, and graphs keep the last valid values.
- **Orbit model** (`ExperimentExperience.tsx`): `createCircularOrbit` is called in `useMemo` from `params` with initial argument of latitude 0° so latitude graphs start at the equator. `altitudeSweep` is computed once over the lab altitude range (80 intervals). `groundTrackSamples(orbit, 120)` and `positionAtTime(orbit, T/8)` are recomputed when the orbit changes. All displayed metrics (period, speed, orbits per day, peak latitude, radius, schematic) come from the module or `lib/format.ts`. The altitude slider maps its 0–1000 position logarithmically to 160–36,000 km (`altitudeToSliderPosition`, `sliderPositionToAltitude`) so low orbits have usable resolution; `aria-valuetext` reports the actual value in kilometres.
- **Ground-track map and comparison**: `ExperimentExperience` computes a two-orbit track with `groundTrackOverOrbits(orbit, { orbitCount: 2, samplesPerOrbit: 100 })` for the map and keeps `groundTrackSamples(orbit, 120)` for the latitude graph. A labelled `<select>` ("Compare with", default MEO) offers No comparison, LEO, MEO, and GEO presets. The selected preset is built through `createCircularOrbit` with initial argument of latitude 0°, and its two-orbit track is drawn in amber over the current cyan track. With no comparison selected, the table is replaced by guidance and the map still shows two orbits of the current design. When a comparison exists, a side-by-side table lists altitude, orbital period, speed, orbits per day, peak latitude, and Earth rotation during one orbit; every value is a module output or formatted module output. The map includes a `<details>` table of quarter-orbit samples for the current track. `GroundTrackMap` (`components/orbits/GroundTrackMap.tsx`, presentational, no hooks) draws an equirectangular map using the existing NASA Blue Marble texture at reduced opacity, grid lines with brighter equator and prime meridian, a `role="img"` title, and tracks split into separate segments at orbit changes and 180° longitude crossings. The first orbit is dashed, later orbits are solid, and filled/open circles mark the start/end. Axis labels use `hidden sm:block`, so narrow screens rely on the visible caption describing the map ranges.
- **Charts** (`ExperimentCharts.tsx`, `ChartCard.tsx`, client-only): three Recharts `LineChart`s. Two share `AltitudeSweepChart` for period and speed vs altitude, with a numeric altitude axis and a `ReferenceDot` at the current altitude. The third, `LatitudeProfileChart`, plots sub-satellite latitude against minutes for one orbit and uses a fixed −90° to 90° axis. Charts set `accessibilityLayer`, `isAnimationActive={false}`, fixed container heights, and theme-colored axes/tooltips. `ChartCard` wraps each graph in a `<figure>` with a caption and a `<details>` sample data table (9 rows). Chart components do not calculate physics; they plot module outputs.
- **Assumptions** are shown in a collapsible "Model, units, and assumptions" panel with the equations, constants, lab ranges, ignored effects, spherical-Earth GEO note, coordinate and map caveats, and links to Lesson 01, Lesson 02, and Challenge 01.

### 9.2 Learn lessons (`/learn` and `/learn/orbit-planes`)

- **Lesson 01, How a circular orbit works (`/learn`)** is a server page that renders prose, formulas, and a worked LEO-vs-geostationary comparison table calculated at build time from `REFERENCE_ORBIT` and `createCircularOrbit({ altitudeKm: geostationaryAltitudeKm(), inclinationDeg: 0 })`. `LessonOrbitLab.tsx` (client) has one altitude slider from 160 to 2,000 km (step 10, initial 420 km) and shows calculated radius, period, and speed. No output values are stored lookup numbers, and the lesson has no automatic motion or WebGL dependency.
- **Lesson 02, Orbit planes, inclination, and ground tracks (`/learn/orbit-planes`)** is a server page with prose, formulas (`sin(latitude) = sin(u) · sin(i)`, longitude with RAAN, `atan2`, and Earth rotation, and peak latitude), and a five-row inclination table calculated at build time for 420 km. `LessonPlaneLab.tsx` (client) fixes altitude at 420 km and provides inclination (0–180°, step 0.1, initial 51.6°) and RAAN (0–360°, step 1, initial 40°) sliders. It builds the orbit with `createCircularOrbit` (initial argument of latitude 0°) and shows a two-orbit track from `groundTrackOverOrbits`, peak latitude from `maxLatitudeDeg`, period from the orbit, and westward shift from `earthRotationDuringOrbitDeg`. It describes equatorial, prograde, polar, and retrograde cases in text and states that period and speed stay constant. Component state is local; nothing is saved.
- `KnowledgeCheck.tsx` (client) is reused by both lessons. It receives `questions: KnowledgeCheckQuestion[]` and an optional `completionMessage` from the lesson page and renders them as fieldsets with native radio inputs. Submit stays disabled until all questions are answered. After submit, fieldsets disable, each option marks the correct answer or a wrong selection with text and icons, each question shows Correct/Not quite with an explanation, and a summary appears in a `role="status"` live region. "Try again" resets local state. Answers are never sent or stored. Lesson 01 uses `CIRCULAR_ORBIT_QUESTIONS`; Lesson 02 uses `ORBIT_PLANES_QUESTIONS` (retrograde peak latitude, RAAN effect, and westward ground-track shift).
- `LearningPath.tsx` (server component) takes `currentLessonId` and lists the orbital mechanics path: two live, linked lessons (one marked Current lesson, the other Available) and Lesson 03 marked Planned. Its "Try it next" box links to Experiment, Challenge 01, and Explore. `content/lessons.ts` holds lesson metadata, both question sets, and path items with `href` only for live lessons.

### 9.3 Polar climate observer challenge (`/challenges`)

- **Brief data** live in `content/challenges.ts`: title, summary, mission text, context, slider limits (altitude 450–900 km, step 5, initial 800 km; inclination 0–180°, step 0.5, initial 45°), four numeric requirements (altitude 550–850 km, peak latitude at least 88°, orbital period 97–101 min, at least 14.5 orbits per day), short notes for each requirement, and an example solution (680 km, 90°). The initial design intentionally meets only two requirements. RAAN is fixed at 0° because it does not change any of the four checks.
- **Page** (`app/challenges/page.tsx`, server) renders the mission brief, model and limits, the client workspace, and design notes with links to Lesson 02 and Experiment.
- **Workspace** (`components/challenges/ChallengeDesigner.tsx`, client) keeps altitude and inclination in local state (no persistence). It builds the orbit with `createCircularOrbit` (RAAN 0°, initial argument of latitude 0°) and evaluates requirements with `checkRange` and `checkMinimum` from `modules/orbits/constraints.ts`. Each requirement row shows an icon, the requirement, the calculated value, the margin, and a note; screen-reader text states "Meets requirement" or "Does not meet requirement", so status is not colour-only. A summary panel reports "All four requirements are met" or the count met. "Reset design" restores the initial state; "Load example solution" sets the tested example (680 km, 90°), which passes all four requirements with positive margins. A collapsible hint explains how inclination and altitude affect the checks. The map shows two orbits of the current design with the shared `GroundTrackMap`; four metric boxes show period, orbits per day, speed, and westward shift per orbit. A visible note states the model limits and that nothing is saved.
- **Tests** (`tests/challenge.test.ts`) verify that the example meets every requirement with positive margins, that the initial state misses at least one, that the slider limits include the example, and that both 88° and 92° pass polar coverage while 87° does not.

## 10. Accessibility

- Semantic landmarks: `header`, `nav` (desktop, mobile, footer), `main` with skip link, `footer`. Each page has one `h1`; info panel sections use headings and description lists.
- All controls are native `<button>`, `<select>`, `<a>`, and `<details>` elements with visible text or explicit `aria-label`s. The mobile navigation button uses `aria-expanded`/`aria-controls`, closes on Escape, returns focus to the toggle, locks background scroll while open, and closes when a link is chosen.
- Focus is always visibly outlined with the cyan accent (`:focus-visible`), including on dark overlays.
- The 3D canvas is labelled as an image-equivalent scene through `role="img"`, `aria-label`, and `aria-describedby`, with a separate screen-reader-only help paragraph. Selection announcements use `role="status" aria-live="polite"`. The Explore view-switch button has a descriptive `aria-label`; manual-2D and automatic-fallback notices use `role="status"`.
- The information panel is a full non-visual alternative for the satellite data. The 2D fallback is the alternative for devices without WebGL 2, and the manual 2D view gives any user a schematic path that needs no pointer gestures.
- Experiment: number inputs and range sliders are labelled with units; sliders expose `aria-valuetext`; invalid drafts set `aria-invalid` and point to the error text with `aria-describedby`; preset buttons include their values in `aria-label`; the schematic is `role="img"` with a dynamic title that includes the current values. Charts and the comparison table have captions; Recharts uses `accessibilityLayer`; chart cards and the ground-track map include `<details>` sample data tables. The comparison `<select>` has a visible label.
- Ground-track map: `role="img"` with a `<title>` and `aria-label` that describe both tracks, their periods, peak latitudes, and the dashed/solid and start/end conventions. A visible legend names each colour, and the caption explains dashed/solid lines, circles, grid lines, and latitude/longitude ranges on small screens where axis labels are hidden. Lines break at 180° longitude so tracks do not run across the map.
- Learn: both lesson sliders are labelled and expose `aria-valuetext`; the inclination/RAAN lab also states the orbit type, peak-latitude rule, and constant period in text. Knowledge-check questions use `fieldset`/`legend` and native radios; feedback uses icons and text, not colour alone; the score uses a polite live region; "Try again" resets the check.
- Challenge: altitude and inclination sliders are labelled with `aria-valuetext`; each requirement is a list item with an icon, explicit requirement text, a screen-reader status phrase, calculated value, and margin text. Reset and example buttons are native buttons; the map has a descriptive title; model limits and the no-saving note are visible text.
- Reduced motion: the simulation starts paused, a visible note explains why, the user can still press Play, CSS animation/transition durations collapse under `prefers-reduced-motion`, and paused canvas rendering drops to demand mode.
- Colour pairs use light text on near-black/navy backgrounds; secondary text (`#a8b8cb`) and tertiary labels (`#8194ab`) were chosen to keep useful contrast on panels. Labels are not the only status cue: badges and text also state "Selected", "Available now", and "In development".

## 11. Design system and branding

- Tokens live in `app/globals.css` under `@theme`: near-black/navy backgrounds, line colors, frost/mist/dim text, cyan signal accent, solar amber for planned/warning states, green for open/live indicators, plus Geist Sans/Mono.
- `components/ui` provides reusable `Button` (with exported `buttonClasses` for Next `Link`), `Badge`, `Panel`, `SectionLabel`, `Logo`/`LogoMark`, and inline SVG icons. Icons are hand-written to avoid an icon dependency. Experiment, Learn, and Challenges use the same tokens with native form, fieldset, table, and details patterns; Recharts axes and tooltips use the same palette. `components/orbits/GroundTrackMap.tsx` is the shared SVG ground-track map used by Experiment, Lesson 02, and Challenge 01; its inline colours match the theme accents (cyan signal and amber comparison).
- Brand name, tagline, description, and mission are in `lib/brand.ts`; nav labels, summaries, status, and capabilities are in `content/sections.ts`; the reference scenario is in `content/referenceMission.ts`; lab ranges and presets are in `content/experiment.ts`; lesson questions and path items are in `content/lessons.ts`; challenge briefs and requirement limits are in `content/challenges.ts`. The provisional ASTRION name can be changed in one file.
- Visual direction: restrained borders, fine technical labels, mono telemetry, low-contrast blueprint grid in the hero, one cyan accent, no large glow effects or gradients beyond subtle radial lighting and the orbital schematic.
- Global utility classes in `globals.css`: `.hero-grid`, `.space-backdrop`, `.page-glow`, plus reduced-motion rules. `lib/format.ts` adds `formatNumber()` for grouped fixed-decimal display.

## 12. Development conventions

1. Keep scientific calculations in `modules/*` with explicit units, JSDoc comments, input validation, and tests. Components must not contain physics. UI-only ranges can be narrower than module bounds; they live in `content/` and are validated again by the module. Requirement checks use `modules/orbits/constraints.ts`; numeric requirement limits live in `content/challenges.ts` and are covered by `tests/challenge.test.ts`.
2. Label every simplification and every unimplemented feature. Do not present a planned page or nonfunctional control as complete.
3. Use Server Components by default. Add `"use client"` only for interactivity, and keep Three.js inside `components/3d` behind `next/dynamic` with `ssr: false`. Recharts belongs in client chart components only.
4. Client hooks follow the current React Hooks lint rules: no ref reads/writes or synchronous `setState` in effect bodies. Use event callbacks, `useLayoutEffect`, and `useSyncExternalStore` for external preferences as in `lib/hooks`. Validate raw text drafts separately from the last valid numeric parameters (see `useExperimentControls.ts`).
5. Use Tailwind theme tokens instead of hard-coded color values where practical; keep class joins through `lib/cn.ts`.
6. Prefer reusable components and data-driven rendering (e.g., `PlatformMap` maps `SECTIONS`; the reference mission data feeds hero, Explore, and the homepage; Experiment presets, lesson questions and path items, and challenge limits come from `content/`; `GroundTrackMap` is shared by Experiment, Lesson 02, and Challenge 01).
7. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before calling a change complete. Verify changed pages in a browser when interaction, charts, or WebGL behavior change.
8. Keep assets lightweight and credit their source in `public/` docs.
9. Do not add persistence or accounts to Learn, Experiment, or Challenges without an explicit later requirement; lesson answers, lab inputs, comparison selection, and challenge design currently stay in component memory only.

## 13. Known limitations and open issues

- **Model scope**: circular two-body only; no J2, drag, third-body effects, thrust, eccentric orbits, or GMST/epoch alignment. Latitude/longitude and ground tracks are simulation-relative, and Earth has no axial tilt. Ground tracks wrap at 180° longitude and are drawn over two orbits. These are deliberate and shown in the interface.
- **Not a real mission prediction**: ASTRION-1 is a reference scenario inspired by ISS-like orbital parameters. Experiment presets are teaching examples, not live mission data. The Challenge example solution (680 km, 90°) is a calculated teaching example, not a design review.
- **Texture and maps**: static day-side Blue Marble image, no cloud layer, normal/bump/specular maps, or night lights; 2048 × 1024 JPEG (downloaded from three-globe's NASA Blue Marble example and resized). Ground-track maps reuse this image at reduced opacity with a simple grid; they do not add vector coastlines, night shading, or a navigational projection. Axis labels are hidden on narrow screens, where the caption gives the orientation.
- **Explore remains fixed to one orbit**: Explore uses the ASTRION-1 reference orbit and satellite; changing orbit parameters requires the 2D Experiment lab, not the 3D scene. Explore also lacks keyboard camera rotation/zoom, though the manual 2D view gives keyboard users a schematic with all simulation controls.
- **Experiment scope**: one circular-orbit lab; UI altitude is limited to 160–36,000 km for usable sliders. The comparison select overlays one of the fixed presets on the current design; arbitrary saved runs, snapshots, and export are not available. The ground-track map shows two orbits and does not zoom or pan. Charts offer Recharts hover/keyboard inspection but no zoom or pan, and data tables show sampled rows, not every plotted point.
- **Learn scope**: two lessons are live; Lesson 03 (Elliptical orbits and energy) and additional learning paths are planned only. Knowledge-check answers are not saved, and there is no user progress tracking.
- **Challenge scope**: one brief is live. Its four requirements cover only altitude, peak latitude, period, and daily cadence in the simplified circular model; it does not model drag, J2, swath geometry, power, thermal limits, launch, or communications. Designs are not saved, compared, or submitted, and the example solution is deterministic rather than a personalised review.
- **Testing scope**: Vitest covers the science module, constraint helpers, challenge requirements, and 2D projection (94 tests). UI validation, chart and map rendering, quiz behavior, challenge interactions, and WebGL behavior are verified with a temporary browser harness during development but have no checked-in browser test suite.
- **Dependency note**: Recharts is now used by Experiment charts. With three 0.187, the R3F runtime logs a `THREE.Clock` deprecation warning on `/explore` (originating in `@react-three/fiber`, not project code); there are no runtime exceptions or failed requests. Explore can log the warning again after switching from 2D back to 3D because the Canvas remounts.
- **Framework note**: Next.js 16 is configured with `cacheComponents` and `partialPrefetching` as generated by the current `create-next-app`. Route segment config such as `dynamicParams` is not compatible with `cacheComponents`; planned sections therefore use explicit static routes rather than a catch-all.
- **Content**: `content/` has the reference mission, section metadata, experiment presets, two lessons, and one challenge brief. Discover mission profiles and datasets and the Resources index are not started.

## 14. Extension points

- **New scientific domain**: add `modules/<domain>/` with constants, pure functions, validation, and `tests/<domain>.test.ts`; never import React or Three.js there.
- **New Explore objects**: add entries to `content/`, create scene components in `components/3d/`, and extend `OrbitInfoPanel` or introduce a registry of selectable objects.
- **Experiments**: add a new lab under `components/experiment/` and a route page; reuse `modules/orbits` or a new `modules/<domain>` and keep Recharts in client chart components with data tables and disabled animation.
- **Lessons**: add questions/path metadata in `content/lessons.ts` with an `href`, create a route such as `app/learn/<slug>/page.tsx` using `LearningPath` with its `currentLessonId`, pass the lesson's questions to `KnowledgeCheck`, and update the path status. Reuse `GroundTrackMap` and the `modules/orbits` helpers for orbital visuals.
- **Challenges**: add brief data and numeric limits under `content/` (see `content/challenges.ts`), add requirement tests that call `modules/orbits/constraints.ts`, and build a client workspace under `components/challenges/`. Update `/challenges` when a challenge index page replaces Challenge 01 directly. Header and footer navigation read from `SECTIONS` automatically.
- **New sections**: replace the explicit placeholder page (`app/discover/page.tsx` or `app/resources/page.tsx`) with the real feature and update `status` in `content/sections.ts`; leave `requirePlannedSection` only for routes that are still planned.
- **Accounts/persistence later**: keep the core experiences working without an account; add optional storage only around them.
