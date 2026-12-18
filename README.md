# ASTRION — Explore. Experiment. Engineer.

ASTRION is an interactive aerospace engineering education platform that makes the science and engineering behind space accessible through 3D exploration, real-world aerospace data, and virtual engineering experiments.

Its mission is access: students should be able to explore aerospace engineering regardless of cost, location, prior experience, or equipment. It runs in a browser with no account, backend, or live-data subscription.

## Visual Preview

| Explore | Experiment |
| --- | --- |
| ![Explore 3D Earth orbit viewport with ASTRION-1 and four spacecraft on model orbits](docs/screenshots/explore.png) | ![Orbital mechanics lab showing Earth, an orbit, and parameter controls](docs/screenshots/orbital-lab.png) |
| **Explore Earth orbit.** Compare ASTRION-1 with four real spacecraft on model orbits; select one for calculated state and links to profiles and labs. | **Orbital mechanics lab.** Change body, altitude, velocity, and eccentricity; the 3D viewport, results, and explanations update from one SI model. |

| Learn | Aerospace database |
| --- | --- |
| ![Lesson 03 elliptical orbit with 3D view, 2D schematic, and learning path](docs/screenshots/learn-ellipse-3d.png) | ![Aerospace object explorer showing a labeled Orion spacecraft schematic and specifications](docs/screenshots/aerospace-explorer.png) |
| **Learn.** Lesson 03 pairs a 3D ellipse with a 2D schematic, substituted equations, and calculated values from one model. | **Aerospace database.** Inspect spacecraft, missions, components, and organizations through sourced specifications and labeled 2D schematics that need no WebGL. |

## What You Can Do

**Explore**

- Explore Earth and satellite models in interactive 3D.
- Inspect satellite details, orbits, and simulated telemetry.
- Switch to a 2D view when 3D graphics are unavailable or a simpler diagram is preferred.

**Experiment**

- Investigate circular and elliptical orbital mechanics around Earth, the Moon, and Mars.
- Change orbital parameters and observe the effects on orbits, calculated results, and graphs.
- Compare orbits and investigate Hohmann and bi-elliptic transfers, burns, and plane-change costs.
- Work through five guided experiments connecting controls to physics.

**Learn**

- Understand orbital mechanics through three interactive lessons with visual demos and knowledge checks.
- Progress from circular orbits and orbit planes to ellipses and energy.
- See equations evaluated live alongside the 3D and 2D views.
- Follow three guided pathways that connect each lesson to labs, Explore, and an engineering question or challenge. Application checks complete automatically; progress stays in your browser and can be backed up.

**Discover** adds eight sourced mission profiles and public NASA dataset links; the **Aerospace database** connects 45 objects, 35 missions, 22 components, 43 organizations, and 78 sources; **Challenges** has a constraint-checked polar-orbit challenge; and **Resources** indexes 14 free textbooks, courses, datasets, and reports.

## Why ASTRION Matters

ASTRION is built for learners without a laboratory, specialist software, or a tutor. Lessons and labs pair plain-language controls with the equation, units, and result, so beginners see why an orbit changes instead of memorizing a formula.

Browser experiments replace expensive hardware: learners can raise an orbit, switch bodies, compare transfer plans, test a polar-orbit design, and read ground tracks without a ground station. 2D fallbacks, keyboard controls, touch-friendly sliders, and responsive layouts keep the core usable without WebGL 2 or high-end devices. Simulations pause when offscreen or in a hidden tab, and a short first-visit tour on the homepage links the main tools in four stops.

## Technology

| Layer | Verified stack |
| --- | --- |
| Framework | Next.js 16.5.2 (App Router, Turbopack), React 19.3.1, TypeScript 5.9.3 |
| Styling | Tailwind CSS 4.3.3, shared design tokens and components, Geist and Geist Mono |
| Visualization | Three.js 0.187.0, React Three Fiber 9.8.2, Drei 10.7.9, Recharts 3.11.3 |
| Testing and tooling | Vitest 5.1.2 (212 tests), ESLint 10.17.0 |

All data and calculations are local and static; there is no backend, database, auth service, or runtime API fetch. Saved progress stays in browser storage.

## Running Locally

Prerequisites: Node.js 22.13 or newer on the 22.x line, or Node.js 24.x (verified on Node.js 24.21.0 with npm 12.2.1), and Git. No environment variables are required.

```bash
git clone https://github.com/BestbOyee/Astrion.git
cd Astrion
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Verify and build the project with:

```bash
npm test          # Vitest unit tests
npm run typecheck # TypeScript check
npm run lint      # ESLint
npm run build     # production build
npm run start     # serve the production build
```

## Scientific Accuracy and Limitations

ASTRION uses educational two-body models. It is not flight software, a live tracking service, or a high-fidelity mission simulator.

- **Simulated telemetry vs live telemetry:** state readouts, clocks, and results are calculated locally from the model; ASTRION receives no live satellite telemetry.
- **Illustrative orbits vs real-time data:** Explore and Discover draw simplified circular model orbits from published altitude and inclination values, with illustrative RAAN and starting positions; they are not live ephemerides.
- **Idealized calculations vs full mission simulations:** spherical-body models omit drag, Earth oblateness, third-body gravity, thrust, and relativity; transfers use instantaneous planar impulses.
- **Curated snapshots vs live databases:** the Aerospace database and Resources index are static cited snapshots (Aerospace retrieved through December 2026); external sites change, and ASTRION mirrors neither.

2D schematics are simplified and not to scale. [Scientific models and assumptions](docs/SCIENTIFIC_MODEL.md) lists equations, constants, input bounds, data caveats, and source-link verification notes.

## Documentation

- [Feature guide](docs/FEATURES.md) — every section, lab, lesson, database, and accessibility feature.
- [Scientific models and assumptions](docs/SCIENTIFIC_MODEL.md) — equations, mechanics, data limits, and approximations.
- [Technical architecture](docs/ARCHITECTURE.md) — structure, modules, data flow, design system, and rendering.
- [Testing and verification](docs/TESTING.md) — coverage, procedures, and gaps.
- [Screenshots](docs/screenshots) — existing captures of major views.
- [Earth texture provenance](public/textures/README.md) — NASA Blue Marble source and processing notes.
