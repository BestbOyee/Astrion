# ASTRION

ASTRION is an accessible, interactive aerospace engineering education platform. Its mission is to make meaningful engineering exploration available to everyone, regardless of financial resources, geographical location, or educational background.

This repository contains the responsive homepage, the 3D **Explore** viewport, the **Circular orbit lab** and **Orbital mechanics lab** (with transfer planning and local saved investigations) in Experiment, three interactive lessons in Learn, the first interactive design brief in Challenges, a sourced mission-profile explorer with a public dataset index in Discover, a connected aerospace database with unified search, sourced profiles and a lightweight 2D object explorer in Aerospace, and a curated free-resource index in Resources. The interface groups every tool into three primary destinations: **Explore** (Earth orbit, Discover, Aerospace, Resources), **Experiment** (the two labs and guided experiments), and **Learn** (lessons, learning path, Challenges). Specialist pages keep their existing routes. Discover, Aerospace, and Explore profiles can hand their published orbit to the labs through a small validated interface in [`lib/missionTransfer.ts`](lib/missionTransfer.ts). All branding lives in [`lib/brand.ts`](lib/brand.ts), with shared copy in [`content/`](content).

## What works now

- **Homepage (`/`)** — concise headline and explanation, one primary **Start exploring** action (`/explore`) and one secondary **Open the lab** action (`/experiment/orbital-mechanics`), one small interactive reference-orbit model, three destination cards linking to every specialist tool, and a short access/model statement. Each destination has a consistent secondary bar for its tools on larger screens and a grouped menu on mobile.
- **Explore (`/explore`)** — interactive 3D Earth with five satellites: the ASTRION-1 reference satellite plus Hubble, Landsat 9, Sentinel-2A, and NOAA-20 on model orbits built from their published Discover altitude and inclination values. A keyboard-accessible satellite picker and 3D clicks select any satellite; the information panel shows its orbit parameters and simulated state, with links to the published Discover profile and both labs. Includes simulation speed control, pause/reset, camera reset, and clear model assumptions. A **2D view** button switches to a schematic that shows all five satellites.
- **Learn (`/learn`, `/learn/orbit-planes`, and `/learn/elliptical-orbits`)** — three interactive lessons in the Orbital mechanics path:
  - **Lesson 01, How a circular orbit works (`/learn`)**: formulas and units, a playable 3D Earth view with the orbit drawn to scale, an altitude slider and presets with a 2D schematic, calculated substituted equations for radius, period, and speed, a computed LEO-vs-geostationary comparison, and a three-question knowledge check.
  - **Lesson 02, Orbit planes, inclination, and ground tracks (`/learn/orbit-planes`)**: inclination, RAAN, and latitude/longitude formulas, a 3D view with the equator ring, polar axis, and ascending node, a table of example inclinations, an inclination/RAAN slider and presets with a two-orbit ground-track map, calculated substituted equations, and a three-question knowledge check.
  - **Lesson 03, Elliptical orbits and energy (`/learn/elliptical-orbits`)**: perigee, apogee, eccentricity, semi-major axis, vis-viva speed, specific orbital energy, a playable 3D ellipse with the satellite following Kepler's equation at varying speed, perigee/apogee sliders and presets, a 2D schematic, calculated substituted equations and simulated satellite readouts, a circular-vs-elliptical comparison table, and a three-question knowledge check.
  - All three lessons are linked from the learning path; more lessons and paths are in development.
- **Experiment (`/experiment`)** — **Circular orbit lab**: validated altitude (160–36,000 km), inclination (0–180°), and RAAN (0–360°) inputs with error messages, LEO/MEO/GEO example presets, calculated orbit schematic, calculated period, speed, orbits per day, and peak latitude, plus three Recharts graphs (period vs altitude, speed vs altitude, latitude through one orbit) with sample data tables, kept in a collapsed **Calculated graphs** section. A **ground-track map** shows two orbits on an equirectangular Earth and can overlay a comparison preset with a side-by-side table. An **elliptical extension** fixes perigee at 420 km, raises apogee, and shows the ellipse, period, specific energy, ideal perigee and apogee burns, and a circular-vs-ellipse comparison table. A collapsible panel lists the model and assumptions. A compact link to the orbital mechanics lab sits below the workspace. Opening `/experiment?mission=<id>` loads a Discover profile's published altitude and inclination as inputs (RAAN stays at the lab's illustrative default because it is not published) and shows a banner that separates the static profile from the recalculated results.
- **Orbital mechanics lab (`/experiment/orbital-mechanics`)** — a dedicated Phase 2 laboratory built on a separate SI engine in `modules/orbital-mechanics/`:
  - **3D/2D viewport** with a central body (Earth, Moon, or Mars), an orbiting spacecraft, the visible calculated trajectory, periapsis and apoapsis markers for ellipses, current-position beacon and telemetry, drag/touch camera rotation and zoom, camera reset, and an SVG fallback when WebGL 2 is unavailable or the scene fails.
  - **Beginner-friendly controls** for central body, periapsis altitude, eccentricity, semi-major axis, periapsis velocity, spacecraft mass, simulation speed, and visualization toggles (trajectory, apsides markers, radius line). Periapsis altitude and eccentricity stay visible first; semi-major axis/velocity and mass/speed/view toggles sit in two collapsed **Advanced** groups. A **Start here** strip points to the guided experiments and Lesson 03. Opening `/experiment/orbital-mechanics?mission=<id>` loads a LEO Discover profile's published altitude as a circular Earth orbit (e = 0) and explains that inclination is not an input to this planar lab. Sliders and number inputs display units, validate drafts, and keep derived fields synchronized through the engine. The maneuver planner, scientific graphs, concept explanations, and saved investigations sit in collapsed sections, opened on demand; guided experiments stay visible.
  - **Keplerian propagation** using a bracketed Newton solution of Kepler's equation; play/pause, speed (1–600 simulated seconds per real second), and clock reset are managed by a separate simulation hook. The spacecraft animation follows the selected orbit, not a fixed circular path.
  - **Calculated results**: orbital velocity, period in seconds/minutes/hours, escape velocity, specific orbital energy, periapsis and apoapsis altitude/radius/speed, semi-major axis, classification, and gravitational force at periapsis.
  - **Maneuver planner**: compare a two-burn Hohmann transfer with a three-burn bi-elliptic transfer from the current periapsis radius to a chosen circular target altitude. Controls set the target altitude, the bi-elliptic intermediate apoapsis, and a separate plane-change angle. The panel lists every burn with location, direction, delta-v, and speed before/after, transfer time, a side-by-side transfer comparison, plane-change costs at the parking and target orbits, and a toggle to overlay the transfer and target orbits on the 3D or 2D viewport.
  - **Saved investigations**: optional, account-free snapshots of the body, periapsis altitude, eccentricity, and spacecraft mass, with a title, note, and timestamp. Snapshots are stored only in this browser's local storage, can be loaded back into the lab or deleted, and are never uploaded.
  - **Dynamic explanations** with **What changed and why** headings, separating current calculated values from the physical relationship and comparing the latest change with the previous orbit. A **Why this next step** strip links the current circular or elliptical state to the matching lesson, the maneuver planner, and Discover. Plus four Recharts graphs (period vs altitude, velocity vs altitude, gravitational force vs distance, and velocity through one orbit) with sample data tables.
  - **Four guided experiments** (altitude vs period, increasing orbital velocity, changing the central body, and eccentricity vs apsides), each with a question, initial conditions, instructions, a synchronized interactive control, calculated results, and collapsed expected-relationship and interpretation sections.
  - **Collapsible concepts and model notes** covering orbits, why satellites stay up, gravity and velocity, circular vs elliptical orbits, escape velocity, energy, equations, constants, and limitations.
- **Challenges (`/challenges`)** — **Challenge 01, Design a polar climate observer**: altitude and inclination sliders, four mission requirements checked with calculated values and margins, a two-orbit ground-track map, reset, and an example solution. No design is saved.
- **Discover (`/discover`)** — a static, sourced explorer of eight real mission profiles and six links to public NASA datasets and archives. Filter by orbit regime or purpose, sort the list, and compare published altitude and inclination with calculated circular-model period, speed, orbits per day, and peak latitude. Each profile names its official sources and model limits, and a **Why experiment next** block links the profile into the circular lab (all eight profiles) or the orbital mechanics lab (LEO profiles whose altitude is inside its Earth range). Dataset cards explain where to start and what access is needed; external links open in a new tab, and no data is fetched.
- **Aerospace (`/aerospace`)** — the Phase 3 connected database of **45 objects** across five categories (spacecraft, launch vehicles, aircraft, stations and orbital infrastructure, planetary systems), **35 missions**, **22 engineering components**, **43 organizations**, and **78 registered sources**:
  - **Unified search (`/aerospace/search`)** covers objects, missions, components, organizations, and the five satellite-only Discover profiles that are not already object records. It includes suggestions, quick queries, content-type tabs, category, status, era, manufacturer, operator, country, mission-category and sort controls, advanced filters, result cards, and a show-more list.
  - **Object explorer (`/aerospace/explorer`)** switches between the five categories with tabs, a select menu, previous/next buttons, and numbered subsystem markers on clearly labeled 2D SVG schematics. No WebGL is required; mouse, touch, and keyboard paths all work.
  - **Object profiles (`/aerospace/objects/[slug]`)** have Overview, Technical Specifications, Engineering Systems, Mission History, and References sections, plus linked components, missions and organizations, related objects, and an explicit data-gaps list. Unavailable fields are labeled "Not verified in cited sources" instead of being guessed.
  - **Category catalogs (`/aerospace/category/[category]`)**, **mission database (`/aerospace/missions`)** with launch dates, objectives, spacecraft, instruments, milestones, results, datasets and references, **component database (`/aerospace/components`)** with function, operating principle, specifications, linked objects and manufacturers, **organization directory (`/aerospace/organizations`)**, and **satellite profiles (`/aerospace/satellites`)** that preserve all eight existing Discover orbital profiles, link back to them, and load published profiles into the labs where valid, with full object profiles for ISS, Hubble and Landsat 9. Those three object profiles also include a **Take this further** panel that hands the published orbit to the labs.
  - Every record carries a verification status, last-updated date, data-gap notes and registered sources with retrieval date and usage notes. Historical, operational, in-development and planned systems are labeled and filtered separately. No verified 3D models or licensed photographs are bundled; generic models are not used, and all visuals are simplified 2D schematics or glyphs.
- **Resources (`/resources`)** — a curated index of 14 free resources in four collections: open textbooks and course notes, courses and guided learning, reference data and tools, and NASA research reports. Every card lists the provider, a short description, an access label, topic tags, an external HTTPS link (new tab), and related ASTRION lessons or labs. Links were checked in December 2026; ASTRION does not host, mirror, fetch, or track the external resources.
- **Shared SVG diagrams** — `GroundTrackMap` is used by Experiment, Lesson 02, and Challenge 01. It uses the existing reduced-opacity NASA Blue Marble image, latitude/longitude grid lines, breaks at 180° longitude, dashed first-orbit and solid second-orbit passes, and start/end markers. `EllipticalOrbitSchematic` is used by Lesson 03 and the Experiment elliptical extension. It shows Earth at one focus, perigee and apogee markers, and the full orbit fitted to the frame; the diagram is not to scale.
- **2D fallback and manual 2D view** — devices without WebGL 2, or scenes that fail at runtime, show a 2D schematic that keeps running from the same simulation clock. On capable devices the view toggle switches between 3D and the 2D schematic without stopping the simulation.
- **Reduced-motion support** — Explore starts paused when the device requests reduced motion, and graph animations are disabled. Learn lesson 3D views start paused and move only when the user presses Play; the 2D schematics have no automatic motion.
- **All specialist pages are available** — no placeholder pages remain. The seven underlying page groups stay in `content/sections.ts`; `content/navigation.ts` groups them into Explore, Experiment, and Learn for the visible navigation. Planned-status handling stays for future sections.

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
- **Maneuver planning** (`maneuvers.ts`): `planHohmannTransfer` raises a circular parking orbit from `r₁` to target radius `r₂ > r₁` with a transfer ellipse of semi-major axis `a_t = (r₁ + r₂)/2`, two prograde burns `Δv₁ = v_p,trans − √(μ/r₁)` and `Δv₂ = √(μ/r₂) − v_a,trans`, and coast time `π√(a_t³/μ)`. `planBiEllipticTransfer` adds a third, retrograde burn after two half-ellipse coasts through an intermediate apoapsis above `r₂`, using `a₁ = (r₁ + r_b)/2` and `a₂ = (r₂ + r_b)/2`. `planeChangeDeltaVMps` and `planPlaneChange` evaluate a pure plane rotation on a circular orbit with `Δv = 2v·sin(Δi/2)`. All radii must lie above the body surface; invalid or non-raising inputs throw `RangeError`. Transfers are coplanar, ideal, and impulsive; plane changes are separate estimates rather than combined burns.
- **Lab and planner model** (`lib/orbitalLab.ts`): pure helpers for UI ranges and defaults (`content/orbitalLab.ts`), synchronized parameter transforms, draft parsing/validation with units, circular altitude/force sweeps for graphs, and dynamic explanations built from actual engine results. `components/lab/useOrbitalLab.ts` holds validated parameters and text drafts; `components/lab/useManeuverPlanner.ts` clamps target/intermediate altitudes into valid ranges for the current body and periapsis radius; `lib/hooks/useLabClock.ts` owns simulation time, play/pause, speed, reset, and reduced-motion behavior separately from the engine.
- **Saved investigations** (`lib/savedInvestigations.ts`, `lib/hooks/useSavedInvestigations.ts`): pure validation, parsing, serialization, and snapshot creation helpers plus a `useSyncExternalStore` local-storage hook. Snapshots are capped at 20 entries, with title up to 60 characters and note up to 400 characters. Invalid stored JSON or out-of-range parameter entries are dropped safely; no network or server code is involved.
- **Tests** (`tests/orbitalMechanics.test.ts`, 19 tests; `tests/orbitalManeuvers.test.ts`, 9 tests; `tests/orbitalLab.test.ts`, 13 tests; `tests/savedInvestigations.test.ts`, 4 tests): reference values for Earth, Moon, and Mars, physical identities, conic geometry, force and energy, Kepler residuals at eccentricities up to 0.9, periapsis/apoapsis and closure timing, conservation of energy and angular momentum, orbit path and speed-profile sampling, Hohmann and bi-elliptic transfer values, plane-change values, planner limit defaults, input validation, unit conversions, synchronized controls, graph sweeps, dynamic explanations, guided-experiment data, and saved-investigation validation and storage edge cases. `tests/missionTransfer.test.ts` (4 tests) checks that every Discover profile preserves its published altitude and inclination in the circular hand-off, that RAAN stays at the default and is flagged illustrative, that only the five LEO profiles enter the orbital mechanics lab (as circular Earth orbits with e = 0), that missing/unknown ids return null instead of guessing, and that internal link builders stay consistent.

The Phase 2 lab still uses an **idealized two-body model**: the central body is fixed and spherically symmetric, and drag, J2/oblateness, third-body gravity, solar radiation pressure, thrust, relativity, and mass loss are omitted. Only bound circular and elliptical orbits are simulated; escape speed is calculated for comparison only. The maneuver planner adds ideal, instantaneous, coplanar circular-to-circular Hohmann and bi-elliptic raising transfers and separate pure plane-change estimates; it does not model inclination geometry, finite burns, or combined plane-change transfers. Saved investigations are optional local-browser snapshots and are not synced or uploaded. The 3D viewport draws orbit distances to scale relative to the body radius, but spacecraft and marker icons are enlarged. These limits are stated in the page header and the lab's model notes.

## Project structure

```text
app/                  Routes, layout, metadata, global styles
components/3d/        React Three Fiber scene, WebGL error boundary
components/aerospace/ Unified search, 2D schematic explorer, category glyphs, object profile
components/explore/   Explore page UI (controls, info panel, fallback)
components/journey/   Shared three-step path bar for the primary pages
components/challenges/ Challenge designer workspace
components/discover/  Mission profile explorer for Discover
components/experiment/ Circular orbit lab, ground track, comparison, elliptical extension, and Recharts charts
components/home/      Homepage hero, three-destination overview, and access note
components/lab/       Orbital mechanics lab: coordinator, controls, viewport, 3D scene, 2D fallback, results, charts, maneuver planner, saved investigations, experiments, concepts, hooks
components/layout/    Site header, active-group tool bar, and footer
components/learn/     Lesson 3D scene frame, calculated equation rows, sliders, plane/ground-track lab, ellipse lab, knowledge check, learning path
components/orbits/    Shared 2D orbital schematic, ground-track map, and ellipse schematic
components/ui/        Buttons, badges, panel, labels, icons, logo
content/              Primary navigation groups, section metadata, three-step path, reference mission, Explore satellite list, experiment presets, lessons, challenge, missions/datasets, lab and planner content, aerospace database (objects, missions, components, organizations, sources), and free resources
lib/                  Brand config, formatting, hooks (including lab clock and saved investigations), projection, WebGL check, orbital lab model, validated mission-to-lab transfer helpers, aerospace search index, and saved-investigation helpers
modules/orbits/       Original km-based circular and elliptical models and constraint checks (unchanged by Phase 2)
modules/orbital-mechanics/  Phase 2 SI engine: constants, units, mechanics, Kepler propagation, maneuvers
public/textures/      Earth texture and its credits
tests/                Vitest tests for orbital models, lab engine/model, maneuvers, saved investigations, constraints, challenge, projection, Discover, Resources, navigation grouping, and the aerospace database/search/profiles
```

Screenshots of the main views live in [`docs/screenshots/`](docs/screenshots).

Run `npm run dev` and open `/`, `/explore`, `/learn`, `/learn/orbit-planes`, `/learn/elliptical-orbits`, `/experiment`, `/experiment/orbital-mechanics`, `/challenges`, `/discover`, `/aerospace`, `/aerospace/search`, `/aerospace/explorer`, `/aerospace/missions`, `/aerospace/components`, `/aerospace/organizations`, `/aerospace/satellites`, and `/resources`. `npm test` runs 195 tests.

## Known limitations and incomplete features

- All seven specialist section pages are available through the three primary destinations. Discover has eight static mission profiles and six external dataset links; Learn has three lessons; Experiment has the circular lab plus one elliptical extension and the orbital mechanics lab; Challenges has one brief; Aerospace has 45 objects, 35 missions, 22 components, 43 organizations and 78 registered sources; Resources has 14 curated free external links checked in December 2026.
- The Aerospace database is a static, curated snapshot retrieved in December 2026, not live tracking or a complete catalog. Planned and in-development statuses reflect the cited sources on 16 December 2026 (for example, Gateway is marked paused in its current form and Starliner crewed certification is marked pending). Five satellite-only Discover profiles appear in unified search, while ISS, Hubble and Landsat 9 use their full object records to avoid duplicate entries. Some records have partial verification or missing fields, shown as unavailable; no values are invented. No verified 3D models or licensed photographs are bundled: all object visuals are simplified 2D SVG schematics, and component records have no visual diagram or 3D model. Source URLs were checked in December 2026: 76 of 78 returned HTTP 200, and two official pages (National Museum of the USAF and Rocket Lab) returned HTTP 403 to automated requests and remain linked. The explorer and search store no progress or filters outside component memory.
- The `modules/orbits` pages use two-body motion around a spherical Earth: circular orbits plus bound planar ellipses (0 ≤ e < 1). They ignore J2, drag, third-body effects, thrust, finite-burn losses, plane changes, unbound orbits, GMST, and axial tilt. The elliptical extension ignores inclination and fixes perigee at 420 km while only apogee changes. Latitude/longitude and ground tracks are simulation-relative.
- The orbital mechanics lab uses a separate SI two-body engine for Earth, Moon, and Mars. It omits atmospheric drag, oblateness (J2), third-body perturbation, solar radiation pressure, thrust, relativity, and mass loss; it simulates bound orbits only (lab `e ≤ 0.9`) and calculates escape speed only for comparison. The maneuver planner covers coplanar circular-to-circular Hohmann and bi-elliptic raising transfers and pure circular plane-change estimates only: burns are impulsive, the overlay is planar, and plane changes are not combined with transfers. Spacecraft and apsis markers are enlarged relative to the orbit; the 2D SVG view is a schematic. It does not include ground tracks, body rotation, inclination/RAAN geometry, epoch alignment, or unbound trajectories. Saved investigations are optional local-browser snapshots (up to 20) with no account, sync, export, or server storage; other lab state stays in memory.
- Explore shows five satellites on fixed model orbits (ASTRION-1 plus four real missions); its 3D view cannot change orbit parameters. Real-satellite altitude and inclination come from the published Discover profiles, while RAAN and starting position are illustrative scene phases, not live tracking data. The orbital mechanics lab provides a 3D view with adjustable circular and elliptical orbits, while Explore remains unchanged.
- Experiment has no saved runs, snapshots, or export. Its comparison select overlays a preset orbit on the current design; it does not save snapshots. The elliptical extension estimates ideal two-burn transfers, not an optimized trajectory. Challenge designs and example-solution state are not saved. Learn's knowledge check and Discover's filters keep state in local component memory only.
- Discover profiles are static snapshots of rounded published parameters, approximated as circular orbits. They are not live tracking. GOES-19 is modeled as an ideal equatorial orbit, and the ISS uses a 420 km representative altitude inside NASA's published range. The page does not fetch, mirror, or ingest datasets: dataset cards link to external sites that may need free accounts and can change.
- Mission-to-lab links copy only published profile values (altitude and inclination in the circular lab; altitude only as a circular Earth orbit in the orbital mechanics lab). RAAN, eccentricity, and spacecraft mass stay at documented lab defaults because they are not part of the profile, and MEO/GEO profiles open only the circular lab because their altitudes are above the orbital mechanics lab's 160–2,000 km Earth range. Lab outputs are recalculated by the models, not copied from the snapshot. The hand-off is local query state (`?mission=<id>`) resolved by the route server component; there is no global store or backend.
- Ground-track maps use the existing equirectangular texture with reduced opacity and a simple grid, not vector coastlines or a navigational projection. They show two orbits; axis labels hide on narrow screens, and the caption explains the orientation. Ellipse schematics fit the whole orbit to the frame, draw Earth as a fixed-size symbol, and hide small in-diagram labels on narrow screens, where the visible legend and caption give the marker values. The Challenge example solution is a calculated example, not a saved design review.
- The 3D viewport requires WebGL 2 and uses a static 2048 × 1024 texture. Keyboard users can switch to the 2D schematic, select the satellite, and use all simulation controls, but the 3D camera itself has no keyboard rotation or zoom.
- The 2D schematic enlarges orbit spacing for clarity and is not a scale drawing.
- No accounts, saved progress, or backend services exist.
- Resources is a static, curated, external index: ASTRION does not host, mirror, fetch, or track the linked resources; access conditions can change after the December 2026 review. One optional free-account note is given where relevant, and the page is not affiliated with or endorsed by providers. Related links cover the current internal routes only.
- Automated tests cover the circular, elliptical, and Phase 2 SI orbital models, maneuver planning, saved-investigation helpers, lab parameter transforms and validation, graph sweeps, dynamic explanations, guided-experiment data, constraint checks, challenge requirements, 2D projection, the Discover catalogues, the Resources index and availability copy, and the Aerospace schema validation, cross-record links, search/filtering/suggestions, profile rendering with missing fields, source-failure fallback, and non-3D schematic fallback, plus ellipse position at time, mission-to-lab transfer validation, and primary navigation grouping (195 tests). Browser interaction, visual layout, WebGL rendering, charts, maps, ellipse diagrams, and fallback behavior are not covered by a checked-in browser test suite; the rendered app was verified in headless Chrome at desktop and phone widths, including mission transfer, lab controls, mobile overflow, and WebGL-disabled 2D fallbacks.

## Recommended next milestone

**Phase 4: verified visual assets and guided aerospace study paths**: add a refresh workflow for Aerospace sources, verification dates and changed statuses; expand coverage for underrepresented categories and components; add documented, license-cleared diagrams or 3D assets only where provenance and accuracy can be shown (keeping the labeled 2D fallback); and connect objects, missions and components to guided lesson paths and the existing orbital labs without duplicating Discover. Keep the database static and account-free unless a later requirement adds a backend or live data feed.

## Credits

- Earth imagery: NASA Blue Marble, as distributed in the `three-globe` examples; resized locally. See [`public/textures/README.md`](public/textures/README.md).
- Mission facts and dataset links: official public pages from NASA, NOAA, ESA, Copernicus, GPS.gov, and the FAA, linked on each Discover card; summarized for education, not copied.
- Free resource links: universities, MIT OpenCourseWare, OpenStax, NASA/JPL, and NASA NTRS, linked on the Resources page; descriptions summarize the linked pages and reports, and no external content is copied.
- Aerospace database facts: official public pages and technical documents from NASA, ESA, JAXA, ISRO, NOAA, USGS, SpaceX, Airbus, Boeing, Rocket Lab, Arianespace/ArianeGroup, ULA, Northrop Grumman, the U.S. Space Force/GPS.gov, and museums, linked per record with retrieval dates and usage notes; no images or documents are copied.
- Fonts: Geist and Geist Mono via `next/font/google`.
