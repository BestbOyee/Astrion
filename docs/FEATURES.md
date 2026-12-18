# ASTRION feature guide

ASTRION organizes its tools into three primary destinations: **Explore**
(Earth orbit, mission profiles, aerospace database, resources), **Experiment**
(circular orbit lab, orbital mechanics lab, guided experiments), and **Learn**
(lessons, guided pathways, challenges). Specialist pages keep their own routes.
All seven underlying sections in `content/sections.ts` are live. There are no
placeholder pages.

## Homepage (`/`)

The homepage presents the ASTRION headline (“Explore the engineering behind
space.”), a short explanation, one primary **Start Exploring** action
(`/explore`), and one secondary **Try an Experiment** action
(`/experiment/orbital-mechanics`). It includes a small interactive reference
orbit model that starts paused, a short optional first-visit tour with four
stops (Explore, the orbital mechanics lab, a guided pathway, and Challenge 01),
three destination cards linking to every specialist tool, a strip linking the
three guided pathways, and a short access and model statement. The copy makes
clear that ASTRION is free, needs no account, runs on school laptops and
phones, and provides a 2D alternative for every 3D view.

Larger screens show a secondary bar with the tools of the active primary
destination. Mobile uses a grouped menu that lists specialist tools without
repeating each main entry.

## Explore

**Route:** `/explore`

- Interactive 3D Earth with five satellites: the ASTRION-1 reference satellite
  plus Hubble, Landsat 9, Sentinel-2A, and NOAA-20. The real spacecraft use
  model orbits built from their published Discover altitude and inclination
  values.
- A keyboard-accessible satellite picker and 3D clicks select any satellite.
- Opening `/explore?satellite=<id>` pre-selects a valid satellite; an invalid
  ID falls back to the default view.
- Focused 3D views rotate with the arrow keys and zoom with `+` or `−`.
- The information panel shows orbit parameters and simulated state, with
  learning connections to the matching lesson and guided pathway, plus links
  to the published Discover profile and both labs where applicable.
- Simulation speed control, pause/reset, camera reset, and model assumptions
  are included.
- A **2D view** button switches to a schematic showing all five satellites.

## Experiment

### Circular orbit lab (`/experiment`)

- Validated altitude (160–36,000 km), inclination (0–180°), and RAAN
  (0–360°) inputs with error messages.
- LEO/MEO/GEO example presets.
- Calculated orbit schematic and calculated period, speed, orbits per day, and
  peak latitude.
- Three Recharts graphs (period vs altitude, speed vs altitude, and latitude
  through one orbit) with sample data tables, kept in a collapsed
  **Calculated graphs** section.
- A **ground-track map** showing two orbits on an equirectangular Earth with an
  optional comparison preset and side-by-side table.
- An **elliptical extension** that fixes perigee at 420 km, raises apogee, and
  shows the ellipse, period, specific energy, ideal perigee and apogee burns,
  and a circular-vs-ellipse comparison table.
- A collapsible **Model, units, and assumptions** panel.
- Opening `/experiment?mission=<id>` loads a Discover profile's published
  altitude and inclination as inputs. RAAN stays at the lab's illustrative
  default because it is not published. A banner separates the static profile
  from the recalculated results.
- A **Guided pathways** block links this lab to the three pathways as a
  concept connection; pathway steps also return to the pathway through the
  shared context banner.

### Orbital mechanics lab (`/experiment/orbital-mechanics`)

The lab uses a separate SI engine in `modules/orbital-mechanics/`.

- **3D/2D viewport:** central body (Earth, Moon, or Mars), orbiting spacecraft,
  calculated trajectory, periapsis and apoapsis markers for ellipses,
  current-position telemetry, drag/touch or keyboard camera rotation and zoom
  (arrow keys rotate, `+` and `−` zoom), view reset, and a manual **2D view**
  toggle that shares the same clock and results. A 2D SVG fallback appears
  automatically when WebGL 2 is unavailable or the scene fails. Orbit distances
  are drawn to scale relative to the body radius; spacecraft and marker icons
  are enlarged.
- **Primary controls:** central body, orbital altitude (periapsis altitude for
  ellipses), orbital velocity (periapsis velocity for ellipses), and
  eccentricity. Semi-major axis, spacecraft mass, simulation speed, and
  visualization toggles sit in two collapsed **Advanced** groups. Sliders and
  number inputs display units, use touch-friendly hit areas, validate drafts,
  and keep derived fields synchronized through the engine.
- **Mission handoff:** opening
  `/experiment/orbital-mechanics?mission=<id>` loads a LEO Discover profile's
  published altitude as a circular Earth orbit (`e = 0`) and explains that
  inclination is not an input to this planar lab.
- **Pathway and experiment links:** opening
  `/experiment/orbital-mechanics?experiment=<id>` loads that guided
  experiment's starting conditions and selects it. The lab lists the concepts
  it demonstrates, links to the relevant guided pathways, and each guided
  experiment card links to its matching pathway step when one exists.
- **Keplerian propagation:** a bracketed Newton solution of Kepler's equation;
  play/pause, speed (1–600 simulated seconds per real second), and clock reset
  use a separate simulation hook. The spacecraft follows the selected orbit,
  not a fixed circular path.
- **Adaptive calculated results:** circular orbits show orbital period, orbital
  velocity, one shared **Periapsis / apoapsis altitude** card, eccentricity,
  and specific orbital energy. Elliptical orbits show orbital period, periapsis
  velocity, separate periapsis and apoapsis altitudes, eccentricity, and
  specific orbital energy. Each core card explains its meaning, equation,
  units, and effect on the orbit. **More calculated values** adds semi-major
  axis, escape velocity, and gravitational force at periapsis.
- **Maneuver planner:** compare a two-burn Hohmann transfer with a three-burn
  bi-elliptic transfer from the current periapsis radius to a chosen circular
  target altitude. Controls set the target altitude, the bi-elliptic
  intermediate apoapsis, and a separate plane-change angle. The panel lists
  every burn with location, direction, delta-v, and speed before/after,
  transfer time, a side-by-side transfer comparison, and plane-change costs at
  the parking and target orbits. A toggle overlays the transfer and target
  orbits on the 3D or 2D viewport; it is off by default.
- **Saved investigations:** optional, account-free snapshots of the body,
  periapsis altitude, eccentricity, and spacecraft mass, with a title (up to 60
  characters), note (up to 400 characters), and timestamp. Up to 20 snapshots
  stay in this browser's local storage, can be loaded back or deleted, and are
  never uploaded.
- **Dynamic explanations:** **What changed and why** headings separate current
  calculated values from the physical relationship and compare the latest
  change with the previous orbit. A **Why this next step** strip links the
  current state to the matching lesson, maneuver planner, and Discover.
- **Scientific graphs:** two primary charts (orbital velocity through one orbit
  and orbital period vs altitude) plus two optional comparison charts (circular
  velocity vs altitude and gravitational force vs distance) behind **More
  graphs**. Each chart has a title, labeled axes with units, tooltips, a note
  tied to the current orbit, and a sample data table.
- **Five guided experiments:** create a circular orbit and investigate altitude,
  increase orbital velocity, change the central body, compare eccentricity with
  periapsis and apoapsis, and approach escape velocity. Choosing an experiment
  loads its starting conditions. Each has a learning objective, initial
  conditions, steps, synchronized live results, a restart button, and collapsed
  expected-observations and physics-explanation sections. Experiment 05
  compares the lab's bound limit (`e ≤ 0.9`) with escape speed.
- **Concepts and model notes:** collapsible explanations cover orbits, why
  satellites stay up, gravity and velocity, circular vs elliptical orbits,
  escape velocity, energy, equations, constants, and limitations. The lab
  notes that it is not live spacecraft tracking.

The maneuver planner, scientific graphs, concept explanations, and saved
investigations sit in collapsed sections, opened on demand. Guided experiments
stay visible.

## Learn

**Routes:** `/learn`, `/learn/orbit-planes`, `/learn/elliptical-orbits`

Three interactive lessons form the Orbital mechanics path:

- **Lesson 01, How a circular orbit works (`/learn`):** formulas and units, a
  playable 3D Earth view with the orbit drawn to scale, an altitude slider and
  presets with a 2D schematic, calculated substituted equations for radius,
  period, and speed, a computed LEO-vs-geostationary comparison, and a
  three-question knowledge check.
- **Lesson 02, Orbit planes, inclination, and ground tracks
  (`/learn/orbit-planes`):** inclination, RAAN, and latitude/longitude formulas,
  a 3D view with the equator ring, polar axis, and ascending node, a table of
  example inclinations, an inclination/RAAN slider and presets with a two-orbit
  ground-track map, calculated substituted equations, and a three-question
  knowledge check.
- **Lesson 03, Elliptical orbits and energy (`/learn/elliptical-orbits`):**
  perigee, apogee, eccentricity, semi-major axis, vis-viva speed, specific
  orbital energy, a playable 3D ellipse with the satellite following Kepler's
  equation at varying speed, perigee/apogee sliders and presets, a 2D
  schematic, calculated substituted equations and simulated satellite readouts,
  a circular-vs-elliptical comparison table, and a three-question knowledge
  check.

All three lessons are linked from the learning path, and each lesson links to
its matching guided pathway with a matching sidebar link.

### Guided pathways (`/learn/pathways`, `/learn/pathways/[slug]`)

The **Guided pathways** tool in Learn is the hub for three account-free
pathways:

- **Understanding Orbital Mechanics** (about 20 minutes): Lesson 01, the
  circular lab, Guided experiment 01, ASTRION-1 in Explore, and an engineering
  question about choosing an altitude for at least 15 daily passes.
- **Designing an Orbit** (about 25 minutes): Lesson 02, the circular lab with
  Landsat 9 and the ground track, Landsat 9 in Explore, the Landsat 9 mission
  profile in Discover, and Challenge 01 as the final design brief.
- **Elliptical Orbits and Energy** (about 30 minutes): Lesson 03, Guided
  experiments 04 and 02, the circular lab's ellipse extension, and a perigee
  burn application question with a link to the orbital mechanics lab.

Each pathway shows a title and summary, level, estimated time, objectives, a
plain-language model note, a visual five-step progression, a per-step task and
investigation prompt, the reason changing a parameter produces that result, a
model note, and links to the existing activity. Exploration steps use a manual
**Mark complete** control. Engineering check steps have no manual complete
button: a correct answer marks the step complete automatically. The
**Designing an Orbit** final step completes automatically when all four
Challenge 01 requirements are met while the challenge is opened from the
pathway context; plain `/challenges` visits do not write pathway progress. The
next incomplete step stays highlighted. Completion is saved per step in this
browser under `astrion:pathways:progress:v1`; there is no account or server. A
reset control clears only the current pathway. Progress is read safely after
page load and invalid stored entries are ignored. If browser storage is
blocked or full, the session keeps progress in memory so steps and the
progress bar still work; a failed backup download shows a message instead of
throwing an error.

A collapsible **Back up or transfer progress** control on the hub downloads a
JSON backup of completed steps and loads a backup file. Loading merges valid
steps into current progress without erasing existing marks, rejects invalid
files, and keeps all work in the browser. This gives learners a manual backup
or device transfer without an account or backend.

Lesson, lab, Explore, Discover, and Challenge pages keep a **Back to pathway**
context bar when opened from a pathway step (`?pathway=<id>&step=<id>`). The
banner preserves unrelated query parameters and anchors and returns to the
specific step on the pathway page. Pathways add no physics of their own; they
reuse existing lessons, simulations, mission data, and Challenge 01.

## Challenges

**Route:** `/challenges`

**Challenge 01, Design a polar climate observer:** altitude and inclination
sliders, four mission requirements checked with calculated values and margins,
a two-orbit ground-track map, reset, and a loadable example solution. Designs
are not saved. A callout links the challenge to the knowledge and tools needed
(Lesson 01, Lesson 02, and the circular lab), and notes that this brief is the
final step of **Designing an Orbit**. When opened with valid pathway context,
meeting all four requirements completes that step automatically in local
pathway progress and shows a completion status; the challenge itself does not
save the design.

## Discover

**Route:** `/discover`

A static, sourced explorer of eight real mission profiles and six links to
public NASA datasets and archives. Filter by orbit regime or purpose, sort the
list, and compare published altitude and inclination with calculated
circular-model period, speed, orbits per day, and peak latitude. Each profile
names its official sources and model limits. A **Why experiment next** block
links profiles into the circular lab (all eight) or the orbital mechanics lab
(LEO profiles whose altitude is inside its Earth range), and an aside links to
the guided pathways. Dataset cards explain where to start and what access is
needed; external links open in a new tab, and no data is fetched.

## Aerospace

**Routes:** `/aerospace`, `/aerospace/search`, `/aerospace/explorer`,
`/aerospace/category/[category]`, `/aerospace/objects/[slug]`,
`/aerospace/missions`, `/aerospace/missions/[slug]`,
`/aerospace/components`, `/aerospace/components/[slug]`,
`/aerospace/organizations`, `/aerospace/organizations/[slug]`,
`/aerospace/satellites`

The connected aerospace database contains **45 objects** across five
categories (spacecraft, launch vehicles, aircraft, stations and orbital
infrastructure, planetary systems), **35 missions**, **22 engineering
components**, **43 organizations**, and **78 registered sources**:

- **Unified search (`/aerospace/search`):** objects, missions, components,
  organizations, and the five satellite-only Discover profiles that are not
  already object records. Includes suggestions, quick queries, content-type
  tabs, category, status, era, manufacturer, operator, country,
  mission-category and sort controls, advanced filters, result cards, and a
  show-more list.
- **Object explorer (`/aerospace/explorer`):** switch between the five
  categories with tabs, a select menu, previous/next buttons, and numbered
  subsystem markers on labeled 2D SVG schematics. No WebGL is required; mouse,
  touch, and keyboard paths work.
- **Object profiles (`/aerospace/objects/[slug]`):** Overview, Technical
  Specifications, Engineering Systems, Mission History, and References sections,
  plus linked components, missions, organizations, related objects, and an
  explicit data-gaps list. Unavailable fields are labeled "Not verified in
  cited sources" instead of being guessed.
- **Category catalogs:** `/aerospace/category/[category]`.
- **Mission database:** launch dates, objectives, spacecraft, instruments,
  milestones, results, datasets, and references.
- **Component database:** function, operating principle, specifications,
  linked objects, and manufacturers.
- **Organization directory:** `/aerospace/organizations`.
- **Satellite profiles (`/aerospace/satellites`):** preserve all eight existing
  Discover orbital profiles, link back to them, and load published profiles
  into the labs where valid. ISS, Hubble, and Landsat 9 have full object
  profiles with a **Take this further** panel that hands the published orbit to
  the labs and links to the matching guided pathway.

Every record carries a verification status, last-updated date, data-gap notes,
and registered sources with retrieval date and usage notes. Historical,
operational, in-development, and planned systems are labeled and filtered
separately. No verified 3D models or licensed photographs are bundled; all
object visuals are simplified 2D schematics or glyphs.

## Resources

**Route:** `/resources`

A curated index of 14 free resources in four collections: open textbooks and
course notes, courses and guided learning, reference data and tools, and
research reports and deeper reading. Every card lists the provider, a short
description, an access label, topic tags, an external HTTPS link (new tab), and
related ASTRION lessons or labs. Links were checked in December 2026. ASTRION
does not host, mirror, fetch, or track the external resources.

## Shared diagrams, visual system, and accessibility

- **`GroundTrackMap`** is used by Experiment, Lesson 02, and Challenge 01. It
  uses the reduced-opacity NASA Blue Marble image, latitude/longitude grid
  lines, breaks at 180° longitude, dashed first-orbit and solid second-orbit
  passes, and start/end markers.
- **`EllipticalOrbitSchematic`** is used by Lesson 03 and the Experiment
  elliptical extension. It shows Earth at one focus, perigee and apogee
  markers, and the full orbit fitted to the frame. It is not to scale.
- **2D fallback and manual 2D view:** devices without WebGL 2, or scenes that
  fail at runtime, show a 2D schematic running from the same simulation clock.
  Capable devices can toggle between 3D and the 2D schematic without stopping
  the simulation.
- **Reduced motion:** Explore starts paused when the device requests reduced
  motion, graph animations are disabled, and Learn 3D views move only when the
  user presses Play. The 2D schematics have no automatic motion. Global CSS also
  shortens transitions and animations for reduced-motion users.
- **Visibility-aware pausing:** simulation clocks and 3D scenes pause when
  their viewport is scrolled offscreen or the browser tab is hidden, then
  resume from the same state when visible again. On lesson pages, the 2D
  schematic clock stays live while only the 3D scene is offscreen.
- **Chart and result accessibility:** chart graphics are hidden from assistive
  technology, while every chart keeps a visible caption and a collapsible
  sample data table. Experiment, the orbital mechanics lab, and Challenge 01
  expose polite live result summaries; the lab and Explore announce loading
  and calculated states without moving focus.
- **ARIA and link hygiene:** mobile navigation and the Aerospace search
  combobox only point `aria-controls` at elements that exist, search options
  are not nested inside buttons, external links opened in a new tab include
  `rel="noopener noreferrer"`, schematic labels stay at 11 px or larger, and
  the Explore info badge reads “Default view” when no satellite is selected.
- **Visual system:** shared design tokens and component classes live in
  `app/globals.css`, with matching chart and SVG palette values in
  `lib/designTokens.ts`. Shared UI primitives are in `components/ui/`. Pages
  use consistent page shells, titles, cards, inset panels, form fields,
  touch-friendly sliders, filter chips, buttons, badges, and status colors
  (success, warning, and error).
- **Keyboard and focus:** a skip link jumps to main content, interactive
  elements share a visible cyan focus ring, and 3D views support arrow-key
  rotation and `+`/`−` zoom. Pathway progressbars expose numeric values and
  step toggles use `aria-pressed` with clear labels.
- **Mobile:** the primary destinations use a grouped menu, cards and controls
  adapt to narrow screens, and form controls keep usable touch heights. The
  pathway hub, progression track, step cards, and return banner reflow to a
  single column at 320–390 px.

## Data sources and credits

- Earth imagery: NASA Blue Marble, as distributed in the `three-globe`
  examples; resized locally. See [`../public/textures/README.md`](../public/textures/README.md).
- Mission facts and dataset links: official public pages from NASA, NOAA, ESA,
  Copernicus, GPS.gov, and the FAA, linked on each Discover card; summarized for
  education, not copied.
- Free resource links: universities, MIT OpenCourseWare, OpenStax, NASA/JPL,
  and NASA NTRS, linked on the Resources page; descriptions summarize the
  linked pages and reports, and no external content is copied.
- Aerospace database facts: official public pages and technical documents from
  NASA, ESA, JAXA, ISRO, NOAA, USGS, SpaceX, Airbus, Boeing, Rocket Lab,
  Arianespace/ArianeGroup, ULA, Northrop Grumman, the U.S. Space Force/GPS.gov,
  and museums, linked per record with retrieval dates and usage notes; no
  images or documents are copied.
- Guided pathway copy: concise summaries derived from the existing lessons,
  labs, Explore and Discover model notes, and mission profiles; no new external
  facts or sources are introduced.
- Fonts: Geist and Geist Mono via `next/font/google`.
- Screenshots of the main views live in [`screenshots/`](screenshots).

## Future directions

Planned improvements include a refresh workflow for Aerospace sources,
verification dates, and statuses; broader coverage for underrepresented
categories and components; documented, license-cleared diagrams or 3D assets
only where provenance and accuracy can be shown (keeping the labeled 2D
fallback); and expanding the guided pathways to connect more objects, missions,
and components to the existing lessons and labs without duplicating Discover.
The project keeps the database and pathways static and account-free unless a
later requirement adds a backend or live data feed.
