# ASTRION Architecture

This document describes the current ASTRION architecture: folder responsibilities, scientific models, simulation clocks, 3D rendering, fallback behavior, the Experiment labs (including the Phase 2 orbital mechanics laboratory), the Learn lessons, the first Challenge brief, the Discover mission explorer and dataset index, the Resources index, and the decisions that future work should preserve.

## 1. Goals and scope

ASTRION should feel like an aerospace research and exploration environment, not a course website. The current scope is:

- A responsive application shell and design system.
- A homepage that states the purpose and platform map clearly.
- **Explore**: a 3D Earth and a reference satellite on a documented orbit, with a live 2D schematic fallback and manual 2D view.
- **Experiment**: a circular orbit lab with validated inputs, presets, a live schematic, Recharts graphs with sample data tables, a two-orbit ground-track map, a side-by-side preset comparison, and an elliptical apogee-raising extension with ideal two-burn estimates; plus the **Orbital mechanics lab** (`/experiment/orbital-mechanics`) with a separate SI calculation engine, Keplerian propagation, interactive 3D/2D viewport, synchronized circular and elliptical controls for Earth/Moon/Mars, live results, four graphs, dynamic explanations, four guided experiments, and collapsible concepts.
- **Learn**: three interactive lessons. Lesson 01 covers circular orbit speed and period; Lesson 02 covers orbit planes, inclination, RAAN, and ground tracks; Lesson 03 covers elliptical orbits, eccentricity, vis-viva speed, and specific orbital energy. Each has a local knowledge check, and all three are linked in the learning path.
- **Challenges**: Challenge 01, a polar climate observer design brief with live requirement checks, calculated margins, a ground-track map, and an example solution.
- **Discover**: a curated explorer of eight real mission profiles across LEO, MEO, and GEO with official source links, filter and sort controls, published-versus-calculated values, and per-profile model limits, plus six links to public NASA datasets and archives. Profiles are static snapshots, not live tracking.
- **Resources**: a static, curated index of 14 free external resources in four collections (open textbooks and notes, courses, reference data and tools, NASA research reports), each with provider, access label, topics, an external HTTPS link, and related ASTRION routes.
- Clear labels wherever a model is simplified. All six platform sections are live; the shared section map still supports a `planned` status and labels it honestly if a future section is added.

## 2. Technology stack

| Concern | Technology | Notes |
| --- | --- | --- |
| App framework | Next.js 16.5.2, App Router | Turbopack build, `cacheComponents` and `partialPrefetching` enabled by the current scaffold. |
| UI runtime | React 19.3.1 | Server Components by default; client components only where interaction needs them. |
| Language | TypeScript 5.9, strict mode | `@/*` path alias to the repository root. |
| Styling | Tailwind CSS 4.3 | Theme tokens defined with `@theme` in `app/globals.css`; loaded through `@tailwindcss/turbopack`. |
| 3D | Three.js 0.187, `@react-three/fiber` 9.8, `@react-three/drei` 10.7 | Loaded only on `/explore` and `/experiment/orbital-mechanics` with `next/dynamic` and `ssr: false`. |
| Charts | Recharts 3.11 | Used by the Experiment and orbital mechanics lab graphs. Charts are client components; animation is disabled and each chart has a sample data table. |
| Tests | Vitest 5.1 | Node environment, no DOM; 156 tests for the circular and elliptical orbital models, the Phase 2 SI engine and lab model, constraints, challenge requirements, 2D projection, and the Discover and Resources catalogues. |
| Lint | ESLint 10 + `eslint-config-next` 16.5.2 | Includes the newer React Hooks rules (no ref access or setState directly in effect bodies, etc.). |

No backend, database, auth, or analytics are present. Every route is statically rendered: Explore, Learn, Experiment, Challenges, Discover, and Resources render real features with client interactions, and the Phase 2 lab adds a client-only orbital workstation under `/experiment/orbital-mechanics`.

## 3. Folder responsibilities

```text
app/
  layout.tsx            Root shell: fonts, metadata, skip link, header, footer
  page.tsx              Homepage composition
  explore/page.tsx      Explore route header + ExploreExperience
  learn/page.tsx              Lesson 01 page + interactive components
  learn/orbit-planes/page.tsx Lesson 02 page + ground-track lab
  learn/elliptical-orbits/page.tsx Lesson 03 page + ellipse lab
  experiment/page.tsx         Circular orbit lab route header + ExperimentExperience + link to orbital lab
  experiment/orbital-mechanics/page.tsx  Orbital mechanics lab page + OrbitalLab
  challenges/page.tsx         Challenge 01 brief + ChallengeDesigner
  discover/page.tsx           Discover route header + MissionExplorer + dataset links
  resources/page.tsx          Curated free-resource index (server-rendered)
  not-found.tsx         404 page
  globals.css           Tailwind import, theme tokens, base styles, utilities
  icon.svg              Favicon

components/
  3d/                   Three.js / React Three Fiber scene (client only)
  challenges/           Challenge designer workspace (client)
  discover/             Mission profile explorer with filters and comparison (client)
  explore/              Explore page UI, controls, info panel, 2D fallback
  experiment/           Lab controls, preview, ground track/comparison, ellipse extension, Recharts charts
  home/                 Homepage sections and hero visual
  lab/                  Orbital mechanics lab coordinator, controls, viewport, 3D scene, SVG fallback, results, charts, experiments, concepts
  layout/               Header and footer
  learn/                Lesson sliders, plane/ground-track lab, ellipse lab, knowledge check, learning path
  orbits/               Shared 2D orbital schematic, ground-track map, and ellipse schematic (SVG)
  ui/                   Button, Badge, Panel, SectionLabel, Logo, icons

content/
  sections.ts           Platform map: names, summaries, status, availability copy
  referenceMission.ts   ASTRION-1 scenario data + validated REFERENCE_ORBIT
  experiment.ts         Lab input ranges, defaults, LEO/MEO/GEO example presets
  lessons.ts            Lesson metadata, questions, learning-path items
  challenges.ts         Polar climate observer brief, limits, requirements, example
  missions.ts           Discover mission profiles and public dataset links
  orbitalLab.ts          Lab limits/defaults, view settings, four experiments, six concepts
  resources.ts           Curated free-resource categories, items, review date

lib/
  brand.ts              Central brand name, tagline, description, mission
  cn.ts                 Tiny className joiner (no clsx dependency)
  format.ts             Number/time/latitude/longitude display formatting
  orbitalProjection.ts  Orthographic projection for 2D schematics
  orbitalLab.ts         Pure lab parameter transforms, draft parsing, sweeps, dynamic explanations
  webgl.ts              WebGL 2 capability check
  hooks/                Simulation clocks (`useOrbitSimulation`, `useLabClock`), reduced-motion, WebGL support hooks

modules/
  orbits/               Pure km-based orbital mechanics module (no React/Three imports), unchanged by Phase 2
    circularOrbit.ts    Orbit creation, state, ground tracks, Earth rotation
    ellipticalOrbit.ts  Bound ellipses, vis-viva, energy, plane points, ideal burns
    constraints.ts      checkMinimum, checkMaximum, checkRange with margins
  orbital-mechanics/    Pure SI orbital mechanics engine for the Phase 2 lab (no React/Three/clock imports)
    constants.ts        G, body μ/radius/mass, validated body lookup
    units.ts            SI ↔ display conversions and unit formatting
    mechanics.ts        Circular speed/period, escape speed, force, energy, conic geometry, vis-viva
    kepler.ts           Bracketed Newton Kepler solver, propagation, orbit path and speed profile
  index.ts              Public exports

public/textures/        Earth texture (NASA Blue Marble) + credits

tests/                  Vitest tests for orbital models, Phase 2 engine and lab model, constraints, challenge requirements, Discover and Resources catalogues, and lib/orbitalProjection (156)
```

## 4. Routes

| Route | Type | Status |
| --- | --- | --- |
| `/` | Static | Live homepage |
| `/explore` | Static shell + client experience | Live |
| `/experiment` | Static shell + client lab | Live Circular orbit lab + link to orbital mechanics lab |
| `/experiment/orbital-mechanics` | Static shell + client lab | Live Phase 2 orbital mechanics lab |
| `/learn` | Static lesson + client example | Live Lesson 01 |
| `/learn/orbit-planes` | Static lesson + client example | Live Lesson 02 |
| `/learn/elliptical-orbits` | Static lesson + client example | Live Lesson 03 |
| `/challenges` | Static shell + client workspace | Live Challenge 01 |
| `/discover` | Static shell + client explorer | Live mission profiles and dataset links |
| `/resources` | Static server-rendered page from `content/resources.ts` | Live curated free-resource index |
| Unknown paths | 404 | Rendered by `app/not-found.tsx` with an HTTP 404 status |

All six platform sections are live. `content/sections.ts` owns statuses and a shared `getAvailabilitySummary()` sentence used by the header, homepage, and platform map; when no section is planned it reads "Explore, Learn, Experiment, Challenges, Discover, and Resources are available now." and omits the planned-sections sentence. `PlatformMap` adds the development sentence only when at least one section has `status: "planned"`. `PlannedSectionView` and `requirePlannedSection` were removed with the last placeholder; a future placeholder should be an explicit static route so unknown paths stay direct 404s and must state that the feature is not built.

There is no catch-all `[section]` route. Under Next.js 16 `cacheComponents`, a catch-all that calls `notFound()` can stream an HTTP 200 response on the first request to an unknown slug before later requests are cached as 404. Explicit static routes make every unknown URL a direct 404.

## 5. Scientific calculation architecture

### 5.1 Separation rule

Existing pages use `modules/orbits` for km-based orbital mechanics. The Phase 2 lab uses the separate SI engine in `modules/orbital-mechanics`; it does not modify `modules/orbits`. Components import calculation results; they never contain the equations. UI components only validate/forward settings, call the applicable module, and display results.

The only other numeric helper is `lib/orbitalProjection.ts`, which projects an already-calculated inertial position onto a 2D view plane for drawing. It does not change orbital physics. `GroundTrackMap` converts sampled longitude and latitude to SVG coordinates for display only, and `EllipticalOrbitSchematic` scales points from `ellipsePlanePoints` for drawing only; neither calculates positions or orbits.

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

### 5.4 Elliptical orbit model

`modules/orbits/ellipticalOrbit.ts` models bound, planar, two-body ellipses around a spherical Earth. Inputs are perigee and apogee altitudes above the surface (`perigeeAltitudeKm`, `apogeeAltitudeKm`). Both must be finite, inside 100–100000 km, and `apogeeAltitudeKm >= perigeeAltitudeKm`; equal altitudes give a circular orbit with eccentricity zero. The function throws `RangeError` for invalid input and returns a frozen `EllipticalOrbit`.

- Geometry: `r_p = R⊕ + h_p`, `r_a = R⊕ + h_a`, `a = (r_p + r_a) / 2`, `e = (r_a − r_p) / (r_a + r_p)`, `b = a √(1 − e²)`, `c = a e`.
- Period and mean motion: `T = 2π √(a³ / μ)`, `n = √(μ / a³)`; `halfPeriodSeconds = T / 2`.
- Speeds: `v_p = √(μ (1 + e) / (a (1 − e)))`, `v_a = √(μ (1 − e) / (a (1 + e)))`.
- Specific orbital energy: `ε = −μ / (2a)` in km²/s² (numerically equal to MJ/kg). Bound orbits have negative energy; larger `a` gives energy closer to zero.
- Helpers:
  - `speedAtRadiusKm(orbit, radiusKm)` evaluates vis-viva `v(r) = √(μ (2 / r − 1 / a))`; it throws `RangeError` for non-finite values or radii outside `[r_p, r_a]`.
  - `ellipsePlanePoints(orbit, sampleCount = 180)` validates `sampleCount` in 8–2000 integers and returns `sampleCount + 1` points in the orbital plane with Earth at the origin and perigee on +x, from `r(ν) = a (1 − e²) / (1 + e cos ν)`. The final point closes the path.
  - `perigeeBurnDeltaVKmPerSecond(orbit)` is the ideal tangential speed change at perigee from the circular orbit at perigee radius to the ellipse, using a closed form that is exactly zero at `e = 0`.
  - `apogeeCircularizationDeltaVKmPerSecond(orbit)` is the ideal tangential speed change at apogee from the ellipse to the circular orbit at apogee radius; also zero at `e = 0`.
  - `apogeeRaiseTotalDeltaVKmPerSecond(orbit)` sums both burns for a two-impulse apogee raise.

The elliptical model is planar; it does not include inclination, RAAN, or plane changes. Burns are instantaneous, tangential, and in-plane, so finite-burn losses, drag, J2, and third-body effects are omitted. Only bound ellipses (0 ≤ e < 1) are represented.

### 5.5 Phase 2 SI engine and orbital laboratory model

`modules/orbital-mechanics/` is a pure scientific engine with no React, Three.js, formatting, or clock dependency. SI units (m, s, kg, N, J/kg, rad) are canonical; conversion happens only in `units.ts` at display/input boundaries.

- **Constants and bodies** (`constants.ts`): `GRAVITATIONAL_CONSTANT_SI = 6.67430e-11`; Earth `μ = 3.986004418e14 m³/s²`, radius `6,371,000 m`; Moon `μ = 4.902800118e12 m³/s²`, radius `1,737,400 m`; Mars `μ = 4.2828375214e13 m³/s²`, radius `3,389,500 m`. Body mass is derived as `μ / G`, so `F = G m₁ m₂ / r²` agrees with μ-based mechanics. `getCentralBody` validates the id.
- **Units** (`units.ts`): `kilometresToMetres`/`metresToKilometres`, m/s ↔ km/s, seconds ↔ minutes/hours, J/kg ↔ MJ/kg, N ↔ kN, and degrees ↔ radians. Helpers reject non-finite values.
- **Mechanics** (`mechanics.ts`): `circularOrbitSpeedMps` (`√(μ/r)`), `orbitalPeriodSeconds` (`2π√(a³/μ)`), `escapeVelocityMps` (`√(2μ/r)`), `gravitationalForceN` and `gravitationalForceOnSpacecraftN` (`G m₁ m₂ / r²`), `specificOrbitalEnergyJPerKg` (`v²/2 − μ/r = −μ/(2a)`), and `visVivaSpeedMps`. Bound orbits are immutable values built by `createBoundOrbitFromPeriapsis` (validating a finite periapsis above the surface and `0 ≤ e < 1`) or `createBoundOrbitFromSemiMajorAxis`. They expose `r_p = a(1−e)`, `r_a = a(1+e)`, `b = a√(1−e²)`, periapsis/apoapsis speeds, period, mean motion, and specific energy. `periapsisSpeedForEccentricity` supports the velocity control; `eccentricityFromPeriapsisSpeed` and `eccentricityFromSemiMajorAxis` convert derived controls back to validated bounds. Classification uses `e < 1e-6` for circular; everything else is elliptical. Escape speed is computed for comparison only; the engine does not build unbound trajectories.
- **Kepler propagation** (`kepler.ts`): `solveKeplerEquation(meanAnomalyRad, eccentricity)` solves `M = E − e sin E` with a bracketed Newton iteration (bisection fallback, residual tolerance 1e-13). `propagateBoundOrbit(orbit, elapsedSeconds)` takes elapsed time as an argument, wraps mean anomaly `M = n t`, then returns eccentric anomaly, true anomaly, radius, altitude, speed, orbital-plane position, and velocity. `orbitPlanePointsM(orbit, sampleCount)` samples the closed path evenly in eccentric anomaly so highly eccentric ellipses stay smooth; `orbitSpeedProfile(orbit, sampleCount)` samples speed and radius evenly in mean anomaly (time) for the orbit-speed graph. The engine holds no timer or animation state.
- **Lab model** (`lib/orbitalLab.ts`): pure UI transforms and validation on top of the engine: canonical params (`bodyId`, `periapsisAltitudeKm`, `eccentricity`, `spacecraftMassKg`), derived and synchronized semi-major axis/periapsis speed, `parseLabField` and `validateLabDrafts` for unit-aware numeric drafts, `circularAltitudeSweep`, `forceDistanceSweep`, `speedProfileForChart`, and `describeOrbitChange`/`describeCurrentOrbit`/`describeOrbitHeadline` for explanations built from actual calculated results. `content/orbitalLab.ts` holds body-specific altitude limits, defaults, `e ≤ 0.9`, mass 100–10,000 kg, simulation speed 1–600 sim s/s, view settings, four guided experiments, and six concept entries.
- **Lab state and clock**: `components/lab/useOrbitalLab.ts` keeps validated `LabParams`, raw drafts, errors, and the last parameter change; invalid text never reaches the engine. `lib/hooks/useLabClock.ts` owns simulated time, play/pause, speed, reset, reduced motion, and telemetry. It is separate from the engine and from Explore's `useOrbitSimulation`.
- **Validation**: every engine constructor and helper throws `RangeError` for non-finite values, out-of-range eccentricity, periapsis below the body surface, invalid sample counts, or impossible derived controls (for example, a periapsis speed at or above escape speed or too low to keep periapsis outside the body). The UI clamps sliders and parses drafts before calling the engine.

The Phase 2 model is still an **idealized two-body simulation**: fixed spherical central body, bound circular/elliptical orbits only, no drag, J2, third-body gravity, solar radiation pressure, thrust, relativity, or mass loss. These limits are shown on the lab page header and in its model notes.

### 5.6 Reference mission

`content/referenceMission.ts` defines the educational scenario ASTRION-1:

- Altitude 420 km, inclination 51.6°, RAAN 40°, initial argument of latitude 300°.
- The initial angle is chosen so the satellite starts on the camera-facing side of Earth; it is not a real epoch state.
- `REFERENCE_ORBIT` is produced once by `createCircularOrbit`.

Calculated values for this orbit: radius 6791 km, period 5569.44 s (92.824 min), speed 7.6613 km/s, mean motion 0.00112815 rad/s (about 15.51 orbits per day). UI displays rounded values (92.8 min, 7.66 km/s).

### 5.7 Tests

`tests/circularOrbit.test.ts` (71 tests) independently checks derived quantities, known LEO approximate values, angle normalisation, input validation, constant radius, period closure and half-period symmetry, ascending node, polar geometry, Earth-fixed longitude drift and wrapping, path sampling, and coordinate conversion. It also covers orbits per day, peak latitude for prograde/retrograde/polar orbits, the geostationary condition (mean motion equals Earth's sidereal rotation rate), altitude-sweep endpoints/validation/monotonic trends, ground-track sampling (closure in latitude, west shift in longitude, peak latitude, sample validation), multi-orbit ground tracks (orbit tagging, single-orbit equivalence, westward start shift, defaults, validation), and Earth rotation per orbit. `tests/ellipticalOrbit.test.ts` (18 tests) checks circular limiting behaviour, known geometry and values for a 420 × 20,200 km ellipse, vis-viva and energy identities at perigee and apogee, input validation, monotonic trends when apogee rises, speed-at-radius bounds and validation, ellipse-point closure and focus geometry, sample-count validation, zero burns for circular orbits, Hohmann-like burn values, and the perigee energy change. `tests/missions.test.ts` (6 tests) checks the Discover catalogues: unique ids, valid regimes and purposes, complete notes, HTTPS source and dataset links, valid circular orbits for every profile, approximate periods and speeds, GOES-19 near one sidereal day, altitude bands, peak latitude for prograde and retrograde inclinations, and dataset access notes. `tests/constraints.test.ts` (9 tests) checks minimum/maximum/range pass, boundary, negative-margin, and validation cases. `tests/challenge.test.ts` (4 tests) verifies that the example design meets all four requirements with positive margins, that the initial design misses at least one requirement, that slider limits include the example, and that both 88° and 92° meet peak-latitude coverage while 87° does not. `tests/orbitalProjection.test.ts` (10 tests) checks orthonormal view bases, invalid input, projection radius/depth identity, north orientation, and scale independence. `tests/orbitalMechanics.test.ts` (19 tests) checks Earth/Moon/Mars reference values, circular speed/period/escape speed/force/energy, conic geometry, vis-viva and periapsis/apoapsis speeds, circular and elliptical classification, Kepler residuals at eccentricities up to 0.9, periapsis/apoapsis timing and closure, conservation of energy and angular momentum, orbit path closure and speed-profile sampling, unit conversions, and invalid inputs. `tests/orbitalLab.test.ts` (13 tests) checks UI limits/defaults, derived semi-major axis/periapsis speed controls, draft parsing and validation, body switching, altitude/force sweeps, speed-profile data, dynamic explanations, chart data, and guided-experiment setups. `tests/resources.test.ts` (6 tests) checks the four resource categories, unique ids and HTTPS URLs, complete fields, known internal related routes, provider coverage, all-live section statuses, and availability copy. Total: 156 tests.

Run with `npm test`.

## 6. Simulation clock

`lib/hooks/useOrbitSimulation.ts` is the simulation clock for Explore, the homepage hero, and the circular lab. It is independent of WebGL, so the 2D fallback keeps running if the 3D scene fails. The Phase 2 lab uses its own `useLabClock` (section 6.1); the scientific engines hold no time.

- **Mutable clock**: `timeRef.current` holds simulated seconds. A `requestAnimationFrame` loop adds `delta × timeScale`, with frame delta capped at 0.1 s to avoid jumps after a hidden tab or slow frame.
- **React updates**: `telemetry` (state snapshot + `elapsedSeconds` + completed `orbitCount`) updates at `telemetryIntervalMs` (100 ms in Explore, 50 ms in the homepage hero) for the info panel, controls, and 2D schematic.
- **3D updates**: the Canvas reads `timeRef.current` in `useFrame` each rendered frame, avoiding 60 Hz React state updates.
- **Speed**: `initialTimeScale` defaults to 60 simulated seconds per real second. The UI offers 1× real time, 30×, 60×, and 300×. `setTimeScale` ignores non-finite values and values outside `[0.01, 1000]`. At 60× one orbit takes about 92.8 real seconds.
- **Play state**: the hook derives `playing` from an optional explicit user choice, otherwise `autoPlay && hydrated && !reducedMotion`. The device preference is read through `useSyncExternalStore` (`useReducedMotionPreference`). Server HTML and hydration render paused; after hydration normal devices start automatically, reduced-motion devices stay paused. A `matchMedia` change listener pauses motion if reduced motion is switched on even during playback.
- **Pause/Reset**: pausing snapshots the exact clock value into React state. Reset sets `timeRef.current = 0`, updates telemetry, and increments `revision`; Explore passes `revision` to the 3D scene as an invalidate signal because the canvas runs in `frameloop="demand"` while paused.

### 6.1 Orbital mechanics lab clock (`useLabClock`)

`lib/hooks/useLabClock.ts` is separate from both the engine and `useOrbitSimulation`. It keeps simulated time in a mutable `timeRef` advanced by `requestAnimationFrame` with frame deltas capped at 0.1 s, scaled by `timeScale` (1–600 simulated seconds per real second, default 60). React telemetry refreshes every 100 ms and is derived with `propagateBoundOrbit(orbit, telemetrySeconds)`, so a parameter change updates the paused spacecraft position at the same elapsed time without a sync effect. Server render and hydration start paused; normal devices auto-play after hydration, while reduced-motion devices stay paused and are paused again if the OS preference changes. `reset()` sets `timeRef.current = 0`, clears telemetry, and increments `revision` so paused 3D scenes or the SVG fallback redraw. Pausing snapshots the exact clock value for readouts. Guided experiment setup buttons and lab reset also reset the clock.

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
- **Elliptical extension** (`EllipseExperiment.tsx`, client): rendered below the live graphs with `id="ellipse-lab"` and a link to Lesson 03. Perigee is fixed at the ASTRION-1 altitude (420 km); the apogee slider runs from 420 to 36,000 km (step 10, initial 20,200 km). Each change builds a validated orbit with `createEllipticalOrbit` and computes the ideal perigee burn, apogee circularization burn, and total burn from the module helpers. The left card shows a two-burn plan, eccentricity, semi-major axis, period, and specific energy; the right card shows `EllipticalOrbitSchematic` with a legend for perigee and apogee values and a not-to-scale note. A full comparison table compares the circular reference at 420 km with the current orbit for a, e, T, perigee speed, apogee speed, and specific energy. No orbit is saved, and the extension states its planar, ideal-burn model limits.
- **Assumptions** are shown in a collapsible "Model, units, and assumptions" panel with the equations, constants, lab ranges, ignored effects, spherical-Earth GEO note, coordinate, map, and ellipse-burn caveats, and links to Lesson 01, Lesson 02, Lesson 03, and Challenge 01.

### 9.2 Learn lessons (`/learn`, `/learn/orbit-planes`, and `/learn/elliptical-orbits`)

- **Lesson 01, How a circular orbit works (`/learn`)** is a server page that renders prose, formulas, and a worked LEO-vs-geostationary comparison table calculated at build time from `REFERENCE_ORBIT` and `createCircularOrbit({ altitudeKm: geostationaryAltitudeKm(), inclinationDeg: 0 })`. `LessonOrbitLab.tsx` (client) has one altitude slider from 160 to 2,000 km (step 10, initial 420 km) and shows calculated radius, period, and speed. No output values are stored lookup numbers, and the lesson has no automatic motion or WebGL dependency.
- **Lesson 02, Orbit planes, inclination, and ground tracks (`/learn/orbit-planes`)** is a server page with prose, formulas (`sin(latitude) = sin(u) · sin(i)`, longitude with RAAN, `atan2`, and Earth rotation, and peak latitude), and a five-row inclination table calculated at build time for 420 km. `LessonPlaneLab.tsx` (client) fixes altitude at 420 km and provides inclination (0–180°, step 0.1, initial 51.6°) and RAAN (0–360°, step 1, initial 40°) sliders. It builds the orbit with `createCircularOrbit` (initial argument of latitude 0°) and shows a two-orbit track from `groundTrackOverOrbits`, peak latitude from `maxLatitudeDeg`, period from the orbit, and westward shift from `earthRotationDuringOrbitDeg`. It describes equatorial, prograde, polar, and retrograde cases in text and states that period and speed stay constant. Component state is local; nothing is saved.
- **Lesson 03, Elliptical orbits and energy (`/learn/elliptical-orbits`)** is a server page with prose, formulas for geometry, vis-viva speed, specific energy, and period, and a six-row comparison table calculated at build time for a circular 420 km orbit and a 420 × 20,200 km ellipse. The page also shows the module-calculated ideal burns for that example and links to the Experiment extension. `LessonEllipseLab.tsx` (client) has perigee (160–2,000 km, step 10, initial 420 km) and apogee (160–36,000 km, step 10, initial 20,200 km; its minimum equals the current perigee) sliders. Raising perigee past apogee lifts apogee to match, so the state passed to `createEllipticalOrbit` is always valid. It draws `EllipticalOrbitSchematic` and shows eccentricity, semi-major axis, period, specific energy, perigee speed, and apogee speed from the module, plus a dynamic circular-at-same-perigee comparison. It has no automatic motion, no WebGL dependency, and no saved state.
- `KnowledgeCheck.tsx` (client) is reused by all three lessons. It receives `questions: KnowledgeCheckQuestion[]` and an optional `completionMessage` from the lesson page and renders them as fieldsets with native radio inputs. Submit stays disabled until all questions are answered. After submit, fieldsets disable, each option marks the correct answer or a wrong selection with text and icons, each question shows Correct/Not quite with an explanation, and a summary appears in a `role="status"` live region. "Try again" resets local state. Answers are never sent or stored. Lesson 01 uses `CIRCULAR_ORBIT_QUESTIONS`; Lesson 02 uses `ORBIT_PLANES_QUESTIONS`; Lesson 03 uses `ELLIPTICAL_ORBIT_QUESTIONS` (same-a period and energy, fastest point, and raising apogee).
- `LearningPath.tsx` (server component) takes `currentLessonId` and lists the orbital mechanics path: three live, linked lessons (one marked Current lesson, the others Available). Its "Try it next" box links to Experiment, the apogee-raising extension, Challenge 01, and Explore. `content/lessons.ts` holds lesson metadata, all three question sets, and path items with `href` for live lessons.

### 9.3 Polar climate observer challenge (`/challenges`)

- **Brief data** live in `content/challenges.ts`: title, summary, mission text, context, slider limits (altitude 450–900 km, step 5, initial 800 km; inclination 0–180°, step 0.5, initial 45°), four numeric requirements (altitude 550–850 km, peak latitude at least 88°, orbital period 97–101 min, at least 14.5 orbits per day), short notes for each requirement, and an example solution (680 km, 90°). The initial design intentionally meets only two requirements. RAAN is fixed at 0° because it does not change any of the four checks.
- **Page** (`app/challenges/page.tsx`, server) renders the mission brief, model and limits, the client workspace, and design notes with links to Lesson 02 and Experiment.
- **Workspace** (`components/challenges/ChallengeDesigner.tsx`, client) keeps altitude and inclination in local state (no persistence). It builds the orbit with `createCircularOrbit` (RAAN 0°, initial argument of latitude 0°) and evaluates requirements with `checkRange` and `checkMinimum` from `modules/orbits/constraints.ts`. Each requirement row shows an icon, the requirement, the calculated value, the margin, and a note; screen-reader text states "Meets requirement" or "Does not meet requirement", so status is not colour-only. A summary panel reports "All four requirements are met" or the count met. "Reset design" restores the initial state; "Load example solution" sets the tested example (680 km, 90°), which passes all four requirements with positive margins. A collapsible hint explains how inclination and altitude affect the checks. The map shows two orbits of the current design with the shared `GroundTrackMap`; four metric boxes show period, orbits per day, speed, and westward shift per orbit. A visible note states the model limits and that nothing is saved.
- **Tests** (`tests/challenge.test.ts`) verify that the example meets every requirement with positive margins, that the initial state misses at least one, that the slider limits include the example, and that both 88° and 92° pass polar coverage while 87° does not.

### 9.4 Discover mission explorer and public dataset index (`/discover`)

- **Profile data** live in `content/missions.ts`: `MISSION_PROFILES` has eight static snapshots (International Space Station, Hubble Space Telescope, Landsat 9, Sentinel-2A, NOAA-20, GPS constellation, Galileo constellation, and GOES-19). Each profile stores mission facts, a representative altitude, a published inclination, an `orbitNote`, a `modelNote`, and one or more official `https://` source links. `ORBIT_REGIMES`, `ORBIT_REGIME_LABELS`, and `MISSION_PURPOSES` drive labels and filters. `PUBLIC_DATASETS` has six curated entries (Earthdata Search, NASA Worldview, JPL Horizons, NASA Exoplanet Archive, CNEOS Close Approaches, and the NSSDCA Master Catalog), each with provider, description, entry point, access note, and external URL.
- **Calculations** (`components/discover/MissionExplorer.tsx`, client): the explorer builds one row per profile at module scope by calling `createCircularOrbit`, `orbitsPerDay`, and `maxLatitudeDeg` from `modules/orbits`. It contains no orbit equations. Published altitude and inclination are labelled separately on each card from calculated period, speed, orbits per day, and peak latitude. The ISS profile uses 420 km as a representative altitude inside NASA's published 370–460 km range. GOES-19 uses NOAA's 35,786 km altitude with an ideal 0.0° equatorial inclination and notes its 75.2° W station longitude is not modeled. Sentinel-2A and NOAA-20 inclinations are rounded to one decimal from the cited 98.62° and 98.79° values, and the source notes say so.
- **Controls and output**: labelled native `<select>` controls filter by orbit regime and purpose and sort by altitude (ascending default, descending, or name A–Z). A Reset explorer button is disabled when the controls are at their defaults. A polite `role="status"` line reports the visible count and sort order. An empty combination shows a text explanation instead of cards or a table. Each mission card is an article with a heading, a six-cell definition list, published-orbit and model-limit notes, and official source links. A compact comparison table lists the filtered missions with published altitude and inclination and model period, speed, and peak latitude; it fits at 390 px without horizontal overflow. Filters, sorting, and reset live in component state only.
- **Dataset cards** are server-rendered by `app/discover/page.tsx` from `PUBLIC_DATASETS`. Each shows provider, name, description, where to start, access note, and a button-style external link. All external mission and dataset links use `target="_blank"` and `rel="noreferrer"` and include hidden "(opens in a new tab)" text. The page states that external links are static, that ASTRION does not fetch, mirror, or store data, and that it is independent of the cited agencies.
- **Data tests** (`tests/missions.test.ts`, 6 tests) validate unique profile and dataset ids, complete copy, valid regimes and purposes, HTTPS source and dataset links, valid circular orbits for every profile, approximate periods and speeds, GOES-19 near one sidereal day, altitude bands, peak latitudes for prograde and retrograde inclinations, and dataset access notes.

### 9.5 Orbital mechanics laboratory (`/experiment/orbital-mechanics`)

- **Route and structure**: `app/experiment/orbital-mechanics/page.tsx` is a server page with header, model disclaimer, and the client `OrbitalLab` coordinator (`components/lab/OrbitalLab.tsx`). `app/experiment/page.tsx` has a prominent link to the lab. Responsibility boundaries: engine (`modules/orbital-mechanics`), lab transforms/explanations (`lib/orbitalLab.ts`), lab content (`content/orbitalLab.ts`), parameter state (`useOrbitalLab.ts`), clock (`useLabClock.ts`), 3D/2D view (`OrbitLabViewport`, `OrbitalLabScene`, `OrbitalLabFallback`), results/controls/charts/education components.
- **Canonical parameters and synchronization** (`useOrbitalLab.ts`): `LabParams` stores `bodyId`, `periapsisAltitudeKm`, `eccentricity`, and `spacecraftMassKg`. Semi-major axis and periapsis speed are derived controls: editing them converts back through `eccentricityFromSemiMajorAxis` / `eccentricityFromPeriapsisSpeed` into a validated eccentricity and periapsis altitude. Altitude limits depend on the body: Earth 160–2,000 km (default 420), Moon 50–1,000 km (default 100), Mars 150–2,000 km (default 400); `e` 0–0.9, mass 100–10,000 kg, simulation speed 1–600 sim s/s (default 60). No slider exceeds the engine's validated domain. Raw text drafts are parsed with `parseLabField`; valid text updates the orbit and rebuilds every synchronized draft, invalid text shows an error and leaves the last valid orbit active. `applyExperimentSetup` validates setup values and resets the clock.
- **Viewport** (`OrbitLabViewport.tsx`): checks WebGL 2 through `useWebGL2Support`; when true, loads `OrbitalLabScene` with `next/dynamic(..., { ssr: false })` inside `WebGLBoundary`; when false or on error, renders `OrbitalLabFallback`. Overlays show view type/body (shortened to "3D"/"2D" on narrow screens), a Spacecraft legend for the cyan current-position beacon, a scale note ("Orbit to scale · markers enlarged", hidden on narrow screens), Reset view for 3D (icon-only with `aria-label` on narrow screens), a live HUD strip (`t`, `r`, `v`, true anomaly), an `sr-only` state summary, and viewport help text. 3D controls: drag rotate, wheel or pinch zoom; 2D fallback shows the same orbit and propagated spacecraft.
- **3D scene** (`OrbitalLabScene.tsx`, memoised): one scene unit is the central body mean radius; the orbit plane is XZ. The central body is a textured Earth sphere (existing Blue Marble texture) or a shaded rock sphere for the Moon/Mars, without rotation. `OrbitTrail` uses `orbitPlanePointsM(orbit, 260)` (even in eccentric anomaly) to build a closed centripetal `CatmullRomCurve3` and tube, with radius scaled to the fitted view. `ApsidesMarkers` draws periapsis and apoapsis octahedra and `Html` labels only for elliptical orbits. `SpacecraftMarker` is a procedural bus/arrays/marker positioned from `propagateBoundOrbit` in `useFrame`; a billboard HUD ring uses `depthTest: false` so the current position stays visible even when the body blocks the mesh, and the viewport overlay's cyan Spacecraft legend names that beacon. Optional `RadiusVector` draws centre-to-spacecraft. `CameraController` fits distance from apoapsis (`FIT_MARGIN = 1.38`, FOV 38°) and refits while preserving viewing direction when the orbit changes; Reset view restores the initial elevated three-quarter direction at the current fit distance. Drei `OrbitControls` allow rotate and zoom, disable pan, and support touch `ROTATE` / `DOLLY_ROTATE`. `frameloop` is `"always"` while playing and `"demand"` while paused; `SceneInvalidator` and camera fit call `invalidate()` when paused and settings/orbit/revision change. DPR is capped at `[1, 1.75]`. Trajectory, apsis-marker, and radius-line toggles hide/show those scene layers.
- **2D fallback** (`OrbitalLabFallback.tsx`): an SVG schematic with an equal viewBox so distances are proportional to body radius (orbit and body to the same scale; markers enlarged). It draws the body disc, optional trajectory from `orbitPlanePointsM(orbit, 220)`, periapsis/apoapsis markers and labels for ellipses, optional radius line, and the spacecraft position from telemetry; it respects the same visualization toggles. No WebGL is needed, and it stays in sync with the clock and parameters.
- **Layout order**: desktop (`xl`) uses two columns: viewport, results, and dynamic explanation on the left with the parameter panel on the right. On narrower screens the wrapper switches to `display: contents`, so the single column follows: viewport, parameter panel, results, dynamic explanation. This keeps controls directly after the visualization on mobile without changing the desktop grid.
- **Controls** (`LabControlPanel.tsx`): body selector, sliders plus synchronized numeric inputs with units for periapsis altitude, eccentricity, semi-major axis, periapsis speed, spacecraft mass, and simulation speed; visualization checkboxes; reset-all button. Errors are linked via `aria-describedby`/`aria-invalid` where applicable and the panel states that invalid drafts keep the last valid orbit. All controls affect the engine, simulation, or scene; none are decorative.
- **Results and explanation** (`LabResultsPanel.tsx`, `DynamicExplanation.tsx`): results use engine outputs and display conversions for orbital speed, period (s/min/h), escape velocity, specific orbital energy (MJ/kg), periapsis/apoapsis radius, altitude and speed, semi-major axis, classification, and gravitational force at periapsis. `describeOrbitChange` in `lib/orbitalLab.ts` builds the dynamic explanation from the current orbit and the last parameter change: altitude, velocity, eccentricity, body, mass, semi-major axis, or experiment setup, including the calculated effects compared with the prior state where relevant and the current escape-speed comparison.
- **Graphs** (`LabCharts.tsx`, client): four Recharts `LineChart`s wrapped in the shared `ChartCard` with caption, sample table, and disabled animation: circular period vs altitude, circular speed vs altitude (with the current periapsis speed marked), gravitational force vs distance (with current mass), and instantaneous speed vs mean anomaly over the current orbit (with periapsis/apoapsis reference dots). `circularAltitudeSweep` and `forceDistanceSweep` use 48 intervals; `speedProfileForChart` uses 72 samples. All series are calculated by the engine or `lib/orbitalLab.ts`; the period/speed sweeps cover the selected body's circular lab altitude range and are labelled as circular curves even when the live orbit is elliptical.
- **Guided experiments** (`GuidedExperiments.tsx` + `content/orbitalLab.ts`): four experiments (altitude vs period, raising orbital velocity, changing the central body, eccentricity vs periapsis/apoapsis). Each data object has a question, initial conditions, instructions, a setup, and separate expected-relationship and interpretation text. Each card has a synchronized interactive control (altitude, eccentricity, velocity, or body selector), loads its setup into the main lab and resets the clock, and shows live calculated results for comparison against its own initial conditions. Expected relationship and interpretation are collapsed in `<details>` so learners predict first. Experiments call the same UI transforms/engine; no separate calculation path exists.
- **Concepts and model notes** (`ConceptExplanations.tsx`, `ModelNotes.tsx`): six collapsed concept entries (what an orbit is, why satellites stay up, gravity and velocity, circular vs elliptical, escape velocity, orbital energy) with formulas and plain-language explanations; model notes list equations, constants, ranges, and ignored effects (drag, J2, third-body, radiation pressure, thrust, relativity, mass loss), bound-orbit limits, and display/enlargement caveats.
- **Tests** (`tests/orbitalMechanics.test.ts`, `tests/orbitalLab.test.ts`) cover the engine, inputs, propagation, UI model functions, experiments, and explanations; see section 5.7.

### 9.6 Resources index (`/resources`)

- **Content** (`content/resources.ts`): `RESOURCE_CATEGORIES` has four ordered collections (books, courses, references, research) and 14 items; each item has `id`, `title`, `source`, `description`, `access`, `topics`, `url`, `linkLabel`, and `related` internal links. `RESOURCE_COUNT` and `RESOURCES_REVIEWED` are exported for the page and tests. Every URL is HTTPS on the provider's domain and was checked for reachability in December 2026; no external content is hosted or copied.
- **Page** (`app/resources/page.tsx`, server component): header with count and review note, three curation-note cards, category sections with external-link article cards (`target="_blank"`, `rel="noreferrer"`, hidden "(opens in a new tab)" text), related internal links to the orbital lab, Lesson 03, circular lab, or Discover, and a closing "what this page does and does not do" section with an aside of actions. External link styling reuses `buttonClasses`, `Badge`, and `ArrowUpRightIcon`; internal links use Next `Link`.
- **Tests** (`tests/resources.test.ts`, 6 tests): four ordered categories, nonempty copy, unique ids and URLs, HTTPS non-localhost URLs, complete fields with free access labels and topic counts, valid known internal related routes, required provider coverage, all six sections live, and exact availability summary with no planned-sections sentence.

## 10. Accessibility

- Semantic landmarks: `header`, `nav` (desktop, mobile, footer), `main` with skip link, `footer`. Each page has one `h1`; info panel sections use headings and description lists.
- All controls are native `<button>`, `<select>`, `<a>`, and `<details>` elements with visible text or explicit `aria-label`s. The mobile navigation button uses `aria-expanded`/`aria-controls`, closes on Escape, returns focus to the toggle, locks background scroll while open, and closes when a link is chosen.
- Focus is always visibly outlined with the cyan accent (`:focus-visible`), including on dark overlays.
- The 3D canvas is labelled as an image-equivalent scene through `role="img"`, `aria-label`, and `aria-describedby`, with a separate screen-reader-only help paragraph. Selection announcements use `role="status" aria-live="polite"`. The Explore view-switch button has a descriptive `aria-label`; manual-2D and automatic-fallback notices use `role="status"`.
- The information panel is a full non-visual alternative for the satellite data. The 2D fallback is the alternative for devices without WebGL 2, and the manual 2D view gives any user a schematic path that needs no pointer gestures.
- Experiment: number inputs and range sliders are labelled with units; sliders expose `aria-valuetext`; invalid drafts set `aria-invalid` and point to the error text with `aria-describedby`; preset buttons include their values in `aria-label`; the schematic is `role="img"` with a dynamic title that includes the current values. Charts and the comparison table have captions; Recharts uses `accessibilityLayer`; chart cards and the ground-track map include `<details>` sample data tables. The comparison `<select>` has a visible label.
- Ground-track map: `role="img"` with a `<title>` and `aria-label` that describe both tracks, their periods, peak latitudes, and the dashed/solid and start/end conventions. A visible legend names each colour, and the caption explains dashed/solid lines, circles, grid lines, and latitude/longitude ranges on small screens where axis labels are hidden. Lines break at 180° longitude so tracks do not run across the map.
- Ellipse schematic: `role="img"` with a `<title>` and `aria-label` that state perigee, apogee, eccentricity, period, and that Earth is at one focus. Perigee and apogee colours are named in the visible HTML legend, which stays on all screen sizes; small in-diagram labels hide below `sm`. The caption explains the ellipse equation, fitting, and not-to-scale Earth symbol. Both the Lesson 03 lab and Experiment extension state the same geometry in text and tables.
- Learn: all lesson sliders are labelled and expose `aria-valuetext`; the plane lab states the orbit type, peak-latitude rule, and constant period in text; the ellipse lab states the shape, speeds, and circular comparison in text. Knowledge-check questions use `fieldset`/`legend` and native radios; feedback uses icons and text, not colour alone; the score uses a polite live region; "Try again" resets the check.
- Challenge: altitude and inclination sliders are labelled with `aria-valuetext`; each requirement is a list item with an icon, explicit requirement text, a screen-reader status phrase, calculated value, and margin text. Reset and example buttons are native buttons; the map has a descriptive title; model limits and the no-saving note are visible text.
- Discover: labelled native selects control orbit regime, purpose, and sort order; Reset explorer is disabled when nothing is filtered; the visible result count is a polite live region. Mission cards use article headings and definition lists, the comparison table has a caption and scoped headers, and the empty state explains how to recover. Source links and dataset buttons state in hidden text that they open in a new tab. Status and categories use text, not colour alone.
- Orbital mechanics lab: sliders expose `aria-valuetext` with units; numeric inputs are labelled with units, use `aria-invalid`, and point to help/error text with `aria-describedby`; invalid drafts keep the last valid orbit. The 3D canvas has `role="img"`, a dynamic `aria-label`, and `aria-describedby` pointing to the hidden viewport help; the SVG fallback has `role="img"` with a state-specific label. Results and classifications are text, not colour-only; charts use `accessibilityLayer` and each has a caption and sample data table inside a `<details>` element. Guided experiment setup buttons are native buttons, and expected/interpretation content is in native `<details>`. Play/pause, reset clock, experiment setup, and lab reset are native buttons. Reduced motion leaves the lab paused until Play is pressed, with a visible explanation.
- Resources: each category is a labelled section with an `h2`; resource cards are `article` elements with `h3` titles, visible provider/access text, and topic lists. External links use `target="_blank"`, `rel="noreferrer"`, and hidden "(opens in a new tab)" text; internal related links are standard Next links. Access labels and curation notes use text, not colour alone.
- Reduced motion: the simulation starts paused, a visible note explains why, the user can still press Play, CSS animation/transition durations collapse under `prefers-reduced-motion`, and paused canvas rendering drops to demand mode.
- Colour pairs use light text on near-black/navy backgrounds; secondary text (`#a8b8cb`) and tertiary labels (`#8194ab`) were chosen to keep useful contrast on panels. Labels are not the only status cue: badges and text also state "Selected", "Available now", and "In development".

## 11. Design system and branding

- Tokens live in `app/globals.css` under `@theme`: near-black/navy backgrounds, line colors, frost/mist/dim text, cyan signal accent, solar amber for planned/warning states, green for open/live indicators, plus Geist Sans/Mono.
- `components/ui` provides reusable `Button` (with exported `buttonClasses` for Next `Link`), `Badge`, `Panel`, `SectionLabel`, `Logo`/`LogoMark`, and inline SVG icons. Icons are hand-written to avoid an icon dependency. Experiment, Learn, Challenges, Discover, Resources, and the orbital mechanics lab use the same tokens with native form, fieldset, table, and details patterns; Recharts axes and tooltips use the same palette. `components/orbits/GroundTrackMap.tsx` is the shared SVG ground-track map used by Experiment, Lesson 02, and Challenge 01; its inline colours match the theme accents (cyan signal and amber comparison). `components/orbits/EllipticalOrbitSchematic.tsx` is the shared ellipse schematic used by Lesson 03 and Experiment; it uses the same cyan orbit stroke and cyan/amber perigee and apogee markers. `components/discover/MissionExplorer.tsx` builds its cards, filter selects, and comparison table from the shared `Badge`, `Button`, and panel tokens. The orbital mechanics lab reuses `ChartCard` from `components/experiment/ChartCard.tsx` for its four graphs and uses `Badge`, `SectionLabel`, and button/link tokens elsewhere; periapsis is green, apoapsis amber, trajectory cyan. The Resources page uses `Badge`, `buttonClasses`, and `ArrowUpRightIcon` for external links.
- Brand name, tagline, description, and mission are in `lib/brand.ts`; nav labels, summaries, status, and capabilities are in `content/sections.ts`; the reference scenario is in `content/referenceMission.ts`; lab ranges and presets are in `content/experiment.ts`; lesson metadata, question sets and path items are in `content/lessons.ts`; challenge briefs and requirement limits are in `content/challenges.ts`; mission profiles and public dataset links are in `content/missions.ts`; Phase 2 lab limits/defaults/experiments/concepts and visuals are in `content/orbitalLab.ts`; the free-resource index is in `content/resources.ts`. The provisional ASTRION name can be changed in one file.
- Visual direction: restrained borders, fine technical labels, mono telemetry, low-contrast blueprint grid in the hero, one cyan accent, no large glow effects or gradients beyond subtle radial lighting and the orbital schematic.
- Global utility classes in `globals.css`: `.hero-grid`, `.space-backdrop`, `.page-glow`, plus reduced-motion rules. `lib/format.ts` adds `formatNumber()` for grouped fixed-decimal display.

## 12. Development conventions

1. Keep scientific calculations in `modules/*` with explicit units, JSDoc comments, input validation, and tests. Components must not contain physics. UI-only ranges can be narrower than module bounds; they live in `content/` or the interactive component and are validated again by the module. Requirement checks use `modules/orbits/constraints.ts`; numeric requirement limits live in `content/challenges.ts` and are covered by `tests/challenge.test.ts`. Ellipse geometry, energy, and burns for the existing pages belong in `modules/orbits/ellipticalOrbit.ts` and are covered by `tests/ellipticalOrbit.test.ts`. Phase 2 lab calculations belong in the SI `modules/orbital-mechanics/` engine and are covered by `tests/orbitalMechanics.test.ts`; lab UI transforms and explanations in `lib/orbitalLab.ts` are covered by `tests/orbitalLab.test.ts`.
2. Label every simplification and every unimplemented feature. Do not present a planned page or nonfunctional control as complete.
3. Use Server Components by default. Add `"use client"` only for interactivity, and keep Three.js inside `components/3d` behind `next/dynamic` with `ssr: false`. Recharts belongs in client chart components only.
4. Client hooks follow the current React Hooks lint rules: no ref reads/writes or synchronous `setState` in effect bodies. Use event callbacks, `useLayoutEffect`, and `useSyncExternalStore` for external preferences as in `lib/hooks`. Validate raw text drafts separately from the last valid numeric parameters (see `useExperimentControls.ts`).
5. Use Tailwind theme tokens instead of hard-coded color values where practical; keep class joins through `lib/cn.ts`.
6. Prefer reusable components and data-driven rendering (e.g., `PlatformMap` maps `SECTIONS`; the reference mission data feeds hero, Explore, and the homepage; Experiment presets, lesson questions and path items, challenge limits, Discover profiles and datasets, lab experiments/concepts, and Resources categories come from `content/`; `GroundTrackMap` is shared by Experiment, Lesson 02, and Challenge 01; `EllipticalOrbitSchematic` is shared by Lesson 03 and Experiment; `ChartCard` is shared by Experiment and the orbital lab).
7. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before calling a change complete. Verify changed pages in a browser when interaction, charts, or WebGL behavior change.
8. Keep assets lightweight and credit their source in `public/` docs.
9. Do not add persistence or accounts to Learn, Experiment, Challenges, Discover, or the orbital lab without an explicit later requirement; lesson answers, lab inputs, comparison selection, challenge design, Discover filters, and orbital lab parameters/simulation state currently stay in component memory only.
10. Keep Discover content static and sourced. Store mission facts and dataset links in `content/missions.ts` with official `https://` sources and notes on model limits. Show published altitude and inclination separately from calculated values, keep orbit calculations in `modules/orbits`, and do not fetch, mirror, or store external datasets at runtime. Update and run `tests/missions.test.ts` when the catalogues change.
11. Keep Resources static and source-checked. Store categories and items in `content/resources.ts` with publisher/official HTTPS URLs, access labels, topics, and valid internal `related` routes; verify URLs before changing them. External items open in a new tab with hidden new-tab text. Do not fetch, mirror, or copy external content, add tracking, or imply affiliation with providers. Update and run `tests/resources.test.ts` when the index changes.

## 13. Known limitations and open issues

- **Model scope**: the original `modules/orbits` pages use two-body motion around a spherical Earth: circular orbits plus bound, planar ellipses (0 ≤ e < 1). No J2, drag, third-body effects, thrust, finite-burn losses, plane changes, unbound orbits, or GMST/epoch alignment. Latitude/longitude and ground tracks are simulation-relative, and Earth has no axial tilt. Ground tracks wrap at 180° longitude and are drawn over two orbits. Burn estimates are ideal, instantaneous, tangential, and in-plane. The Phase 2 `modules/orbital-mechanics` lab uses an idealized two-body model with spherical Earth/Moon/Mars, bound circular/elliptical orbits (lab `e ≤ 0.9`), and no drag, J2, third-body perturbations, radiation pressure, thrust, relativity, or mass loss; escape speed is calculated for comparison only. All these limits are shown in the interfaces.
- **Not a real mission prediction**: ASTRION-1 is a reference scenario inspired by ISS-like orbital parameters. Experiment presets are teaching examples, not live mission data. The ellipse extension calculates ideal two-burn estimates, not an operational transfer plan. The Challenge example solution (680 km, 90°) is a calculated teaching example, not a design review.
- **Texture and maps**: static day-side Blue Marble image, no cloud layer, normal/bump/specular maps, or night lights; 2048 × 1024 JPEG (downloaded from three-globe's NASA Blue Marble example and resized). Ground-track maps reuse this image at reduced opacity with a simple grid; they do not add vector coastlines, night shading, or a navigational projection. Axis labels are hidden on narrow screens, where the caption gives the orientation.
- **Explore remains fixed to one orbit**: Explore uses the ASTRION-1 reference orbit and satellite; changing orbit parameters happens in the Experiment labs, not in Explore's 3D scene. The orbital mechanics lab gives a separate 3D circular/elliptical workstation for Earth, Moon, and Mars. Explore also lacks keyboard camera rotation/zoom, though the manual 2D view gives keyboard users a schematic with all simulation controls.
- **Experiment scope**: one circular-orbit lab plus one elliptical extension; UI altitude is limited to 160–36,000 km for usable sliders. The ellipse extension fixes perigee at 420 km, varies only apogee (420–36,000 km), ignores inclination, and fits the whole orbit to the frame, so the diagram is not to scale. The comparison select overlays one of the fixed presets on the current design; arbitrary saved runs, snapshots, and export are not available. The ground-track map shows two orbits and does not zoom or pan. Charts offer Recharts hover/keyboard inspection but no zoom or pan, and data tables show sampled rows, not every plotted point.
- **Orbital mechanics lab scope**: one two-body laboratory for Earth, Moon, and Mars with circular and bound elliptical orbits, planar motion, and a single spacecraft at a time. The lab altitude ranges (Earth 160–2,000 km, Moon 50–1,000 km, Mars 150–2,000 km) and `e ≤ 0.9` are UI limits inside the engine's validated domain. There is no inclination, RAAN, body rotation, ground track, epoch, drag, perturbation, thrust, or maneuver planning; escape speed is not flown. The 3D view and 2D schematic draw orbit distances to scale relative to body radius but enlarge the spacecraft and markers. Body radius is a single mean value, not an ellipsoid. State is not saved, and the clock resets only through Reset clock, a guided experiment setup, or Reset all (parameter changes keep elapsed time). Chart sweeps show circular orbits over the lab altitude range, and the orbit-speed graph uses the live orbit sampled in mean anomaly. Guided experiments are fixed content; custom experiment presets cannot be saved.
- **Learn scope**: three lessons are live; more lessons and additional learning paths are planned only. Knowledge-check answers are not saved, and there is no user progress tracking.
- **Challenge scope**: one brief is live. Its four requirements cover only altitude, peak latitude, period, and daily cadence in the simplified circular model; it does not model drag, J2, swath geometry, power, thermal limits, launch, or communications. Designs are not saved, compared, or submitted, and the example solution is deterministic rather than a personalised review.
- **Discover scope**: eight static mission profiles and six external dataset links; not live tracking, no data ingestion, and no saved comparisons. Profiles use rounded published parameters and circular approximations; real eccentricities, J2, drag, station-keeping, constellation geometry, and station longitudes are omitted and noted per card. GOES-19 uses an ideal 0° inclination, and the ISS altitude is a representative value within NASA's range. External sites may need free accounts and can change.
- **Resources scope**: a static index of 14 free external links reviewed in December 2026; links can move or change access terms after review. ASTRION does not host, fetch, mirror, or track them, and is not affiliated with or endorsed by providers. Many resources cover topics beyond orbital mechanics, and descriptions summarize rather than reproduce content; related links point only to current ASTRION routes.
- **Testing scope**: Vitest covers the circular and elliptical models, Phase 2 engine and lab model, constraint helpers, challenge requirements, 2D projection, and the Discover and Resources catalogues (156 tests). The suite is Node-only: there is no checked-in browser test suite for UI validation, chart/map/ellipse rendering, quiz behavior, challenge interactions, Discover filtering, Resources presentation, WebGL scenes, camera controls, or fallback behavior, so those need browser verification after UI changes.
- **Dependency note**: Recharts is used by Experiment and orbital lab charts; the Phase 2 lab reuses existing Three.js/R3F/Drei and adds no dependencies. With three 0.187, the R3F runtime can log a `THREE.Clock` deprecation warning (originating in `@react-three/fiber`, not project code) when canvases mount.
- **Framework note**: Next.js 16 is configured with `cacheComponents` and `partialPrefetching` as generated by the current `create-next-app`. Route segment config such as `dynamicParams` is not compatible with `cacheComponents`; routes therefore use explicit static files rather than a catch-all, so unknown paths return a direct 404.
- **Content**: `content/` has the reference mission, section metadata, experiment presets, three lessons, one challenge brief, the Discover mission and dataset catalogues, the orbital lab limits/defaults/experiments/concepts/visuals, and the 14-item free resource index.

## 14. Extension points

- **New scientific domain**: add `modules/<domain>/` with constants, pure functions, validation, and `tests/<domain>.test.ts`; never import React or Three.js there.
- **New Explore objects**: add entries to `content/`, create scene components in `components/3d/`, and extend `OrbitInfoPanel` or introduce a registry of selectable objects.
- **Experiments**: add a new lab under `components/experiment/` or `components/lab/` and a route page; reuse `modules/orbits`, `modules/orbital-mechanics`, or a new `modules/<domain>` and keep Recharts in client chart components with data tables and disabled animation. For new lab experiments or concepts, add data in `content/orbitalLab.ts` and pure support in `lib/orbitalLab.ts`; keep every displayed value engine-derived.
- **Lessons**: add questions/path metadata in `content/lessons.ts` with an `href`, create a route such as `app/learn/<slug>/page.tsx` using `LearningPath` with its `currentLessonId`, pass the lesson's questions to `KnowledgeCheck`, and update the path status. Reuse `GroundTrackMap`, `EllipticalOrbitSchematic`, and the `modules/orbits` helpers for orbital visuals.
- **Challenges**: add brief data and numeric limits under `content/` (see `content/challenges.ts`), add requirement tests that call `modules/orbits/constraints.ts`, and build a client workspace under `components/challenges/`. Update `/challenges` when a challenge index page replaces Challenge 01 directly. Header and footer navigation read from `SECTIONS` automatically.
- **Discover**: add mission profiles and dataset entries in `content/missions.ts` with official HTTPS sources, published-orbit notes, and model-limit notes; update `tests/missions.test.ts`. Keep calculations in `modules/orbits` and keep dataset links external unless a later requirement explicitly adds data ingestion.
- **Resources updates**: edit `content/resources.ts` after re-checking URLs, keep `related` routes valid, and update `tests/resources.test.ts`; `app/resources/page.tsx` renders the data and needs no per-item edits. If a future section starts as a placeholder, give it an explicit static route that states it is not built, update `content/sections.ts`, and keep the availability copy helpers in sync.
- **Accounts/persistence later**: keep the core experiences working without an account; add optional storage only around them.
