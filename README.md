# ASTRION

ASTRION is an accessible, interactive aerospace engineering education platform. Its mission is to make meaningful engineering exploration available to everyone, regardless of financial resources, geographical location, or educational background.

This repository contains the application foundation, the responsive homepage, the 3D **Explore** viewport, the **Circular orbit lab** and **Orbital mechanics lab** in Experiment, three interactive lessons in Learn, the first interactive design brief in Challenges, a sourced mission-profile explorer with a public dataset index in Discover, and a curated free-resource index in Resources. The name ASTRION is provisional. All branding lives in [`lib/brand.ts`](lib/brand.ts), with shared copy in [`content/`](content).

## What works now

- **Homepage (`/`)** — hero with a live 2D orbital schematic driven by the same model as Explore, featured experience, platform map with live status for every section, and mission statement.
- **Explore (`/explore`)** — interactive 3D Earth, the ASTRION-1 reference satellite on a documented circular orbit, selectable satellite information panel, live telemetry, simulation speed control, pause/reset, camera reset, and clear model assumptions. A **2D view** button switches to the schematic at any time.
- **Learn (`/learn`, `/learn/orbit-planes`, and `/learn/elliptical-orbits`)** — three interactive lessons in the Orbital mechanics path:
  - **Lesson 01, How a circular orbit works (`/learn`)**: formulas and units, an altitude slider that recalculates radius, period, and speed, a computed LEO-vs-geostationary comparison, and a three-question knowledge check.
  - **Lesson 02, Orbit planes, inclination, and ground tracks (`/learn/orbit-planes`)**: inclination, RAAN, and latitude/longitude formulas, a table of example inclinations, an inclination/RAAN slider with a two-orbit ground-track map, and a three-question knowledge check.
  - **Lesson 03, Elliptical orbits and energy (`/learn/elliptical-orbits`)**: perigee, apogee, eccentricity, semi-major axis, vis-viva speed, specific orbital energy, a perigee/apogee slider with an ellipse schematic, a calculated circular-vs-elliptical comparison table, and a three-question knowledge check.
  - All three lessons are linked from the learning path; more lessons and paths are in development.
- **Experiment (`/experiment`)** — **Circular orbit lab**: validated altitude (160–36,000 km), inclination (0–180°), and RAAN (0–360°) inputs with error messages, LEO/MEO/GEO example presets, live orbit schematic, calculated period, speed, orbits per day, and peak latitude, plus three Recharts graphs (period vs altitude, speed vs altitude, latitude through one orbit) with sample data tables. A **ground-track map** shows two orbits on an equirectangular Earth and can overlay a comparison preset with a side-by-side table. An **elliptical extension** fixes perigee at 420 km, raises apogee, and shows the ellipse, period, specific energy, ideal perigee and apogee burns, and a circular-vs-ellipse comparison table. A collapsible panel lists the model and assumptions. A prominent link opens the orbital mechanics lab.
- **Orbital mechanics lab (`/experiment/orbital-mechanics`)** — a dedicated Phase 2 laboratory built on a separate SI engine in `modules/orbital-mechanics/`:
  - **3D/2D viewport** with a central body (Earth, Moon, or Mars), an orbiting spacecraft, the visible calculated trajectory, periapsis and apoapsis markers for ellipses, current-position beacon and telemetry, drag/touch camera rotation and zoom, camera reset, and an SVG fallback when WebGL 2 is unavailable or the scene fails.
  - **Synchronized controls** for central body, periapsis altitude, eccentricity, semi-major axis, periapsis velocity, spacecraft mass, simulation speed, and visualization toggles (trajectory, apsides markers, radius line). Sliders and number inputs display units, validate drafts, and keep derived fields synchronized through the engine.
  - **Keplerian propagation** using a bracketed Newton solution of Kepler's equation; play/pause, speed (1–600 simulated seconds per real second), and clock reset are managed by a separate simulation hook. The spacecraft animation follows the selected orbit, not a fixed circular path.
  - **Live results**: orbital velocity, period in seconds/minutes/hours, escape velocity, specific orbital energy, periapsis and apoapsis altitude/radius/speed, semi-major axis, classification, and gravitational force at periapsis.
  - **Dynamic explanations** that describe the current orbit and latest parameter change with actual calculated values, plus four Recharts graphs (period vs altitude, velocity vs altitude, gravitational force vs distance, and velocity through one orbit) with sample data tables.
  - **Four guided experiments** (altitude vs period, increasing orbital velocity, changing the central body, and eccentricity vs apsides), each with a question, initial conditions, instructions, a synchronized interactive control, live results, and collapsed expected-relationship and interpretation sections.
  - **Collapsible concepts and model notes** covering orbits, why satellites stay up, gravity and velocity, circular vs elliptical orbits, escape velocity, energy, equations, constants, and limitations.
- **Challenges (`/challenges`)** — **Challenge 01, Design a polar climate observer**: altitude and inclination sliders, four mission requirements checked live with calculated values and margins, a two-orbit ground-track map, reset, and an example solution. No design is saved.
- **Discover (`/discover`)** — a static, sourced explorer of eight real mission profiles and six links to public NASA datasets and archives. Filter by orbit regime or purpose, sort the list, and compare published altitude and inclination with calculated circular-model period, speed, orbits per day, and peak latitude. Each profile names its official sources and model limits. Dataset cards explain where to start and what access is needed; external links open in a new tab, and no data is fetched.
- **Resources (`/resources`)** — a curated index of 14 free resources in four collections: open textbooks and course notes, courses and guided learning, reference data and tools, and NASA research reports. Every card lists the provider, a short description, an access label, topic tags, an external HTTPS link (new tab), and related ASTRION lessons or labs. Links were checked in December 2026; ASTRION does not host, mirror, fetch, or track the external resources.
- **Shared SVG diagrams** — `GroundTrackMap` is used by Experiment, Lesson 02, and Challenge 01. It uses the existing reduced-opacity NASA Blue Marble image, latitude/longitude grid lines, breaks at 180° longitude, dashed first-orbit and solid second-orbit passes, and start/end markers. `EllipticalOrbitSchematic` is used by Lesson 03 and the Experiment elliptical extension. It shows Earth at one focus, perigee and apogee markers, and the full orbit fitted to the frame; the diagram is not to scale.
- **2D fallback and manual 2D view** — devices without WebGL 2, or scenes that fail at runtime, show a 2D schematic that keeps running from the same simulation clock. On capable devices the view toggle switches between 3D and the 2D schematic without stopping the simulation.
- **Reduced-motion support** — Explore starts paused when the device requests reduced motion, and graph animations are disabled. Learn lessons and the ellipse diagram have no automatic motion.
- **All six sections are live** — no placeholder pages remain. Planned-status handling stays in the section map and navigation so future sections can be labeled honestly.

## Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack), React 19.3 |
| Language | TypeScript 5.9 (strict) |
| Styling | Tailwind CSS 4.3 |
| 3D | Three.js 0.187, React Three Fiber 9.8, Drei 10.7 |
| Testing | Vitest 5.1 |
| Charts | Recharts 3.11 (used by the Experiment and orbital mechanics lab graphs; client components only, animation disabled) |

No backend, database, authentication, or payment system is included. Core exploration works without an account.

## Getting started

Requirements: Node.js 22.12+ or 24+ (developed on Node 24.21) and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Create an optimized production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint (including React Hooks rules). |
| `npm run typecheck` | Run `tsc --noEmit`. |
| `npm test` | Run the Vitest suite once. |
| `npm run test:watch` | Run Vitest in watch mode. |

## Scientific model at a glance

Two pure scientific modules exist. [`modules/orbits`](modules/orbits) is the original km-based circular and planar-elliptical model used by Explore, Learn, Challenges, Discover, and the circular lab; it is unchanged by Phase 2. [`modules/orbital-mechanics`](modules/orbital-mechanics) is the SI engine built for `/experiment/orbital-mechanics`, with no React, Three.js, formatting, or simulation-clock dependency.

For a circular orbit of radius `r = R⊕ + h` around a spherical Earth:

- Orbital period: `T = 2π √(r³ / μ)`
- Orbital speed: `v = √(μ / r)`
- Mean motion: `n = √(μ / r³)`
- Position: rotate the in-plane argument of latitude `u = u₀ + n t` by inclination `i` and RAAN `Ω`.

Constants: `μ = 398600.4418 km³/s²`, `R⊕ = 6371.0 km`, `ω⊕ = 7.2921159 × 10⁻⁵ rad/s`.

For the reference orbit (420 km altitude, 51.6° inclination) the model calculates:

| Quantity | Calculated value | Shown as |
| --- | --- | --- |
| Radius | 6791 km | — |
| Period | 5569.44 s | 92.8 min |
| Speed | 7.6613 km/s | 7.66 km/s |
| Mean motion | 0.00112815 rad/s | — |

Additional derived functions support the lab and lessons: `orbitsPerDay`, `maxLatitudeDeg` (latitude range from inclination), `geostationaryAltitudeKm` (radius where mean motion equals Earth's sidereal rotation rate), `altitudeSweep` (period and speed across an altitude range), `groundTrackSamples` (Earth-fixed latitude and longitude over one orbit), `groundTrackOverOrbits` (one to ten orbits with an orbit index for ground-track maps), and `earthRotationDuringOrbitDeg` (Earth's sidereal rotation during one period). `modules/orbits/constraints.ts` adds pure numeric checks `checkMinimum`, `checkMaximum`, and `checkRange` that return `{ meets, margin }` for the challenge requirements. With the model's spherical mean radius of 6371.0 km, the geostationary altitude is about 35,793 km; the commonly quoted 35,786 km uses the equatorial radius 6378.137 km.

For a bound elliptical orbit with semi-major axis `a`, eccentricity `e`, perigee radius `r_p`, and apogee radius `r_a` (`0 ≤ e < 1`):

- Geometry: `r_p = a(1 − e)`, `r_a = a(1 + e)`, `a = (r_p + r_a) / 2`, `e = (r_a − r_p) / (r_a + r_p)`
- Period: `T = 2π √(a³ / μ)`
- Vis-viva speed: `v(r) = √(μ (2 / r − 1 / a))`
- Specific orbital energy: `ε = v² / 2 − μ / r = −μ / (2a)` (km²/s², numerically MJ/kg)

`modules/orbits/ellipticalOrbit.ts` builds validated elliptical orbits from perigee and apogee altitudes. It provides `createEllipticalOrbit`, `speedAtRadiusKm`, `ellipsePlanePoints` (points in the orbital plane with Earth at one focus), `perigeeBurnDeltaVKmPerSecond` (ideal tangential perigee burn to raise apogee from a circular orbit), `apogeeCircularizationDeltaVKmPerSecond`, and `apogeeRaiseTotalDeltaVKmPerSecond`.

The model is an **educational simplification**, not a full orbit propagator. It omits Earth oblateness (J2), drag, solar radiation pressure, third-body gravity, and thrust. Latitude and longitude use a spherical Earth and a simulation epoch (no GMST or axial tilt). The elliptical model is planar; its burn estimates are ideal, instantaneous, tangential, in-plane impulses and ignore finite-burn losses and plane changes. Elliptical orbits are limited to bound ellipses (0 ≤ e < 1). The satellite and orbit spacing are exaggerated for visibility. These limits are also shown in the Explore information panel, the Experiment lab's "Model, units, and assumptions" panel, and the elliptical extension note.

### Orbital mechanics laboratory engine (Phase 2)

`modules/orbital-mechanics/` stores everything in SI units (m, s, kg, N, J/kg) and converts only at the display boundary (`units.ts`: km, km/min/h, MJ/kg, kN, degrees/radians). It validates finite inputs and ranges, throwing `RangeError` for invalid operations.

- **Bodies** (`constants.ts`): gravitational constant `G = 6.67430e-11 m³ kg⁻¹ s⁻²`; Earth `μ = 3.986004418e14 m³/s²`, mean radius `6.371e6 m`; Moon `μ = 4.902800118e12 m³/s²`, mean radius `1.7374e6 m`; Mars `μ = 4.2828375214e13 m³/s²`, mean radius `3.3895e6 m`. Each body's mass is derived as `μ / G` so `F = G m₁ m₂ / r²` agrees with every μ-based formula.
- **Mechanics** (`mechanics.ts`): circular speed `v = √(μ/r)`; period `T = 2π√(a³/μ)`; escape speed `v_esc = √(2μ/r)`; gravitational force `F = G m₁ m₂ / r²`; specific orbital energy `ε = v²/2 − μ/r = −μ/(2a)`; bound-orbit geometry from periapsis `a = r_p/(1−e)`, `r_p = a(1−e)`, `r_a = a(1+e)`; periapsis/apoapsis speeds; vis-viva speed; and inverse conversions from periapsis speed or semi-major axis to eccentricity. Only bound orbits (`0 ≤ e < 1`, with periapsis above the spherical surface) are constructed; the UI restricts the lab to `e ≤ 0.9`.
- **Propagation** (`kepler.ts`): each state solves Kepler's equation `M = E − e sin E` with a bracketed Newton iteration (bisection fallback, residual under 1e-13), computes eccentric/true anomaly, position and velocity in the orbital plane, radius, altitude, and speed from `M = n t` with `n = √(μ/a³)`. The function takes elapsed seconds as an argument and holds no clock. `orbitPlanePointsM` samples the closed path evenly in eccentric anomaly so highly eccentric trajectories stay smooth; `orbitSpeedProfile` samples speed and radius evenly in mean anomaly for plotting.
- **Lab model** (`lib/orbitalLab.ts`): pure helpers for UI ranges and defaults (`content/orbitalLab.ts`), synchronized parameter transforms, draft parsing/validation with units, circular altitude/force sweeps for graphs, and dynamic explanations built from actual engine results. `components/lab/useOrbitalLab.ts` holds validated parameters and text drafts; `lib/hooks/useLabClock.ts` owns simulation time, play/pause, speed, reset, and reduced-motion behavior separately from the engine.
- **Tests** (`tests/orbitalMechanics.test.ts`, 19 tests; `tests/orbitalLab.test.ts`, 13 tests): reference values for Earth, Moon, and Mars, physical identities, conic geometry, force and energy, Kepler residuals at eccentricities up to 0.9, periapsis/apoapsis and closure timing, conservation of energy and angular momentum, orbit path and speed-profile sampling, input validation, unit conversions, synchronized controls, graph sweeps, dynamic explanations, and guided-experiment data.

The Phase 2 lab still uses an **idealized two-body model**: the central body is fixed and spherically symmetric, and drag, J2/oblateness, third-body gravity, solar radiation pressure, thrust, relativity, and mass loss are omitted. Only bound circular and elliptical orbits are simulated; escape speed is calculated for comparison only. The 3D viewport draws orbit distances to scale relative to the body radius, but spacecraft and marker icons are enlarged. These limits are stated in the page header and the lab's model notes.

## Project structure

```text
app/                  Routes, layout, metadata, global styles
components/3d/        React Three Fiber scene, WebGL error boundary
components/explore/   Explore page UI (controls, info panel, fallback)
components/challenges/ Challenge designer workspace
components/discover/  Mission profile explorer for Discover
components/experiment/ Circular orbit lab, ground track, comparison, elliptical extension, and Recharts charts
components/home/      Homepage sections and hero visual
components/lab/       Orbital mechanics lab: coordinator, controls, viewport, 3D scene, 2D fallback, results, charts, experiments, concepts, hooks
components/layout/    Site header and footer
components/learn/     Lesson sliders, plane/ground-track lab, ellipse lab, knowledge check, learning path
components/orbits/    Shared 2D orbital schematic, ground-track map, and ellipse schematic
components/ui/        Buttons, badges, panel, labels, icons, logo
content/              Section map, reference mission, experiment presets, lessons, challenge, missions/datasets, lab content/experiments, and free resources
lib/                  Brand config, formatting, hooks (including lab clock), projection, WebGL check, and orbital lab model helpers
modules/orbits/       Original km-based circular and elliptical models and constraint checks (unchanged by Phase 2)
modules/orbital-mechanics/  Phase 2 SI engine: constants, units, mechanics, Kepler propagation
public/textures/      Earth texture and its credits
tests/                Vitest tests for orbital models, lab engine/model, constraints, challenge, projection, Discover, and Resources
```

Read [`architecture.md`](architecture.md) for the data flow, rendering design, and technical decisions. [`AGENTS.md`](AGENTS.md) contains project rules for future coding agents.

Run `npm run dev` and open `/`, `/explore`, `/learn`, `/learn/orbit-planes`, `/learn/elliptical-orbits`, `/experiment`, `/experiment/orbital-mechanics`, `/challenges`, `/discover`, and `/resources`. `npm test` runs 156 tests.

## Known limitations and incomplete features

- All six sections are live. Discover has eight static mission profiles and six external dataset links; Learn has three lessons; Experiment has the circular lab plus one elliptical extension and the orbital mechanics lab; Challenges has one brief; Resources has 14 curated free external links checked in December 2026.
- The `modules/orbits` pages use two-body motion around a spherical Earth: circular orbits plus bound planar ellipses (0 ≤ e < 1). They ignore J2, drag, third-body effects, thrust, finite-burn losses, plane changes, unbound orbits, GMST, and axial tilt. The elliptical extension ignores inclination and fixes perigee at 420 km while only apogee changes. Latitude/longitude and ground tracks are simulation-relative.
- The orbital mechanics lab uses a separate SI two-body engine for Earth, Moon, and Mars. It omits atmospheric drag, oblateness (J2), third-body perturbation, solar radiation pressure, thrust, relativity, and mass loss; it simulates bound orbits only (lab `e ≤ 0.9`) and calculates escape speed only for comparison. Spacecraft and apsis markers are enlarged relative to the orbit; the 2D SVG view is a schematic. It does not include ground tracks, body rotation, inclination, RAAN, or epoch alignment.
- Explore has one fixed reference orbit and satellite; its 3D view cannot change orbit parameters. The orbital mechanics lab provides a 3D view for circular and elliptical orbits, while Explore remains unchanged.
- Experiment has no saved runs, snapshots, or export. Its comparison select overlays a preset orbit on the current design; it does not save snapshots. The elliptical extension estimates ideal two-burn transfers, not an optimized trajectory. Challenge designs and example-solution state are not saved. Learn's knowledge check and Discover's filters keep state in local component memory only.
- Discover profiles are static snapshots of rounded published parameters, approximated as circular orbits. They are not live tracking. GOES-19 is modeled as an ideal equatorial orbit, and the ISS uses a 420 km representative altitude inside NASA's published range. The page does not fetch, mirror, or ingest datasets: dataset cards link to external sites that may need free accounts and can change.
- Ground-track maps use the existing equirectangular texture with reduced opacity and a simple grid, not vector coastlines or a navigational projection. They show two orbits; axis labels hide on narrow screens, and the caption explains the orientation. Ellipse schematics fit the whole orbit to the frame, draw Earth as a fixed-size symbol, and hide small in-diagram labels on narrow screens, where the visible legend and caption give the marker values. The Challenge example solution is a calculated example, not a saved design review.
- The 3D viewport requires WebGL 2 and uses a static 2048 × 1024 texture. Keyboard users can switch to the 2D schematic, select the satellite, and use all simulation controls, but the 3D camera itself has no keyboard rotation or zoom.
- The 2D schematic enlarges orbit spacing for clarity and is not a scale drawing.
- No accounts, saved progress, or backend services exist.
- Resources is a static, curated, external index: ASTRION does not host, mirror, fetch, or track the linked resources; access conditions can change after the December 2026 review. One optional free-account note is given where relevant, and the page is not affiliated with or endorsed by providers. Related links cover the current internal routes only.
- Automated tests cover the circular, elliptical, and Phase 2 SI orbital models, lab parameter transforms and validation, graph sweeps, dynamic explanations, guided-experiment data, constraint checks, challenge requirements, 2D projection, the Discover catalogues, and the Resources index and availability copy (156 tests). Browser interaction, visual layout, WebGL rendering, charts, maps, ellipse diagrams, and fallback behavior are not covered by a checked-in browser test suite.

## Recommended next milestone

**Orbital maneuvers and saved investigations**: extend the Phase 2 SI engine with ideal in-plane transfers (for example Hohmann and bi-elliptic transfers and simple plane changes) and let learners compare a planned burn sequence with the current orbit in the lab. Add optional, account-free local saving of experiment notes and parameter snapshots only after the calculation and visualization are solid, and keep every new equation in `modules/orbital-mechanics/` with reference-value tests.

## Credits

- Earth imagery: NASA Blue Marble, as distributed in the `three-globe` examples; resized locally. See [`public/textures/README.md`](public/textures/README.md).
- Mission facts and dataset links: official public pages from NASA, NOAA, ESA, Copernicus, GPS.gov, and the FAA, linked on each Discover card; summarized for education, not copied.
- Free resource links: universities, MIT OpenCourseWare, OpenStax, NASA/JPL, and NASA NTRS, linked on the Resources page; descriptions summarize the linked pages and reports, and no external content is copied.
- Fonts: Geist and Geist Mono via `next/font/google`.
