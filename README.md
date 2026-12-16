# ASTRION

ASTRION is an accessible, interactive aerospace engineering education platform. Its mission is to make meaningful engineering exploration available to everyone, regardless of financial resources, geographical location, or educational background.

This repository contains the application foundation, the responsive homepage, the 3D **Explore** viewport, the **Circular orbit lab** in Experiment, two interactive lessons in Learn, and the first interactive design brief in Challenges. The name ASTRION is provisional. All branding lives in [`lib/brand.ts`](lib/brand.ts), with shared copy in [`content/`](content).

## What works now

- **Homepage (`/`)** — hero with a live 2D orbital schematic driven by the same model as Explore, featured experience, platform map with live and planned status, and mission statement.
- **Explore (`/explore`)** — interactive 3D Earth, the ASTRION-1 reference satellite on a documented circular orbit, selectable satellite information panel, live telemetry, simulation speed control, pause/reset, camera reset, and clear model assumptions. A **2D view** button switches to the schematic at any time.
- **Learn (`/learn` and `/learn/orbit-planes`)** — two interactive lessons in the Orbital mechanics path:
  - **Lesson 01, How a circular orbit works (`/learn`)**: formulas and units, an altitude slider that recalculates radius, period, and speed, a computed LEO-vs-geostationary comparison, and a three-question knowledge check.
  - **Lesson 02, Orbit planes, inclination, and ground tracks (`/learn/orbit-planes`)**: inclination, RAAN, and latitude/longitude formulas, a table of example inclinations, an inclination/RAAN slider with a two-orbit ground-track map, and a three-question knowledge check.
  - Both lessons show a learning path with Lesson 03 clearly marked as planned.
- **Experiment (`/experiment`)** — **Circular orbit lab**: validated altitude (160–36,000 km), inclination (0–180°), and RAAN (0–360°) inputs with error messages, LEO/MEO/GEO example presets, live orbit schematic, calculated period, speed, orbits per day, and peak latitude, plus three Recharts graphs (period vs altitude, speed vs altitude, latitude through one orbit) with sample data tables. A **ground-track map** shows two orbits on an equirectangular Earth and can overlay a comparison preset with a side-by-side table. A collapsible panel lists the model and assumptions.
- **Challenges (`/challenges`)** — **Challenge 01, Design a polar climate observer**: altitude and inclination sliders, four mission requirements checked live with calculated values and margins, a two-orbit ground-track map, reset, and an example solution. No design is saved.
- **Ground-track map** — shared SVG map used by Experiment, Lesson 02, and Challenge 01. It uses the existing reduced-opacity NASA Blue Marble image, latitude/longitude grid lines, breaks at 180° longitude, dashed first-orbit and solid second-orbit passes, and start/end markers.
- **2D fallback and manual 2D view** — devices without WebGL 2, or scenes that fail at runtime, show a 2D schematic that keeps running from the same simulation clock. On capable devices the view toggle switches between 3D and the 2D schematic without stopping the simulation.
- **Reduced-motion support** — Explore starts paused when the device requests reduced motion, and graph animations are disabled. The Learn lesson has no automatic motion.
- **Planned section pages** — `/discover` and `/resources` exist only as clearly labeled "in development" pages so navigation is complete and scope stays honest.

## Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack), React 19.3 |
| Language | TypeScript 5.9 (strict) |
| Styling | Tailwind CSS 4.3 |
| 3D | Three.js 0.187, React Three Fiber 9.8, Drei 10.7 |
| Testing | Vitest 5.1 |
| Charts | Recharts 3.11 (used by the Experiment graphs; client components only, animation disabled) |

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

The orbital model lives in [`modules/orbits`](modules/orbits) and has no React, Three.js, or formatting dependency.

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

The model is an **educational simplification**, not a full orbit propagator. It omits Earth oblateness (J2), drag, solar radiation pressure, third-body gravity, and thrust. Latitude and longitude use a spherical Earth and a simulation epoch (no GMST or axial tilt). The satellite and orbit spacing are exaggerated for visibility. These limits are also shown in the Explore information panel and the Experiment lab's "Model, units, and assumptions" panel.

## Project structure

```text
app/                  Routes, layout, metadata, global styles
components/3d/        React Three Fiber scene, WebGL error boundary
components/explore/   Explore page UI (controls, info panel, fallback)
components/challenges/ Challenge designer workspace
components/experiment/ Circular orbit lab inputs, preview, ground track, and Recharts charts
components/home/      Homepage sections and hero visual
components/layout/    Site header, footer, planned-section view
components/learn/     Lesson sliders, plane/ground-track lab, knowledge check, learning path
components/orbits/    Shared 2D orbital schematic and ground-track map
components/ui/        Buttons, badges, panel, labels, icons, logo
content/              Section map, reference mission, experiment presets, lesson and challenge data
lib/                  Brand config, formatting, hooks, projection, WebGL check
modules/orbits/       Pure orbital mechanics: circular orbit helpers and constraint checks
public/textures/      Earth texture and its credits
tests/                Vitest tests for the orbital model, constraints, challenge, and projection
```

Read [`architecture.md`](architecture.md) for the data flow, rendering design, and technical decisions. [`AGENTS.md`](AGENTS.md) contains project rules for future coding agents.

Run `npm run dev` and open `/`, `/explore`, `/learn`, `/learn/orbit-planes`, `/experiment`, and `/challenges`. `npm test` runs 94 tests.

## Known limitations and incomplete features

- Discover and Resources are still planned placeholders. Learn has two lessons (Lesson 03 is marked planned), Experiment has one lab, and Challenges has one brief.
- The orbital model is circular two-body motion around a spherical Earth. It ignores J2, drag, third-body effects, thrust, eccentric orbits, GMST, and axial tilt. Latitude/longitude and ground tracks are simulation-relative.
- Explore has one fixed reference orbit and satellite; orbit parameters can be changed only in the Experiment lab, which uses the 2D schematic, not the 3D scene.
- Experiment has no saved runs, snapshots, or export. Its comparison select overlays a preset orbit on the current design; it does not save snapshots. Challenge designs and example-solution state are not saved. Learn's knowledge check keeps answers in local component state only.
- Ground-track maps use the existing equirectangular texture with reduced opacity and a simple grid, not vector coastlines or a navigational projection. They show two orbits; axis labels hide on narrow screens, and the caption explains the orientation. The Challenge example solution is a calculated example, not a saved design review.
- The 3D viewport requires WebGL 2 and uses a static 2048 × 1024 texture. Keyboard users can switch to the 2D schematic, select the satellite, and use all simulation controls, but the 3D camera itself has no keyboard rotation or zoom.
- The 2D schematic enlarges orbit spacing for clarity and is not a scale drawing.
- No accounts, saved progress, or backend services exist.
- Automated tests cover the scientific module, constraint checks, challenge requirements, and 2D projection (94 tests). Browser interaction, visual layout, WebGL rendering, charts, maps, and fallback behavior are not covered by a checked-in browser test suite.

## Recommended next milestone

**Elliptical orbits and energy**: add a pure `modules/orbits/ellipticalOrbit.ts` model (eccentricity, perigee and apogee, vis-viva speed, specific energy, orbital period), Lesson 03 with an interactive ellipse comparison, and a matching Experiment or Challenge extension. This continues the learning path beyond circular orbits without adding a backend.

## Credits

- Earth imagery: NASA Blue Marble, as distributed in the `three-globe` examples; resized locally. See [`public/textures/README.md`](public/textures/README.md).
- Fonts: Geist and Geist Mono via `next/font/google`.
