# Scientific models and assumptions

ASTRION contains two scientific engines, kept separate so that units, inputs,
and assumptions stay explicit:

- `modules/orbits` uses kilometres and degrees. It powers Explore, the circular
  and elliptical experiments, Lesson 01–03, Challenge 01, and Discover's
  calculated comparisons.
- `modules/orbital-mechanics` uses SI units (metres, seconds, kilograms,
  radians) with a validated public API. It powers the orbital mechanics lab,
  guided experiments, scientific graphs, maneuver planner, and saved
  investigations.

Both are educational models built from standard textbook orbital mechanics.
Neither is operational flight software, a live tracking service, or a
high-fidelity mission simulator.

## Circular orbit model (`modules/orbits`)

The reference Earth orbit uses a spherical Earth with:

| Quantity | Value |
| --- | --- |
| Earth gravitational parameter `μ` | `3.986004418 × 10^14 m³/s²` |
| Earth mean radius | `6,371 km` |
| Earth sidereal rotation rate | `7.2921159 × 10⁻⁵ rad/s` |
| Reference orbit (ASTRION-1) | 420 km altitude, 51.6° inclination, 40° RAAN, starting argument of latitude 300° |
| Reference orbital speed | ≈ `7.661 km/s` |
| Reference orbital period | ≈ `92.8 min` |

For a circular orbit of radius `r = R + h`:

- Speed: `v = √(μ / r)`.
- Period: `T = 2π √(r³ / μ)`.
- Orbits per day: `86400 / T`.
- Angular rate: `n = √(μ / r³)`.
- Inertial position at argument of latitude `u` is rotated by RAAN `Ω`,
  inclination `i`, and `u`, then converted to a Y-up Three.js frame at
  Earth-radius scale.
- Peak latitude is `min(i, 180° − i)` for inclination `0° ≤ i ≤ 180°`.
- A ground point is the inertial position rotated into the Earth-fixed frame at
  simulated time `t = 0`, then converted to latitude and longitude. The orbital
  argument advances at rate `n`; peaking latitude equals the inclination for a
  prograde orbit. The model does not include Earth oblateness (`J2`, which would
  make ground tracks drift) or atmospheric drag.
- Altitude sweeps use evenly spaced radius samples; each point is calculated
  with the same validated inputs.

### Elliptical orbits

The elliptical orbit utilities share the same two-body model:

- Radius at true anomaly `ν`: `r(ν) = a(1 − e²) / (1 + e cos ν)`.
- Ellipse position: `x = r cos ν`, `y = r sin ν`, rotated by argument of
  periapsis. The SVG schematic is illustrative, not to scale.
- Perigee and apogee radii: `r_p = a(1 − e)`, `r_a = a(1 + e)`. Raising apogee
  from the 420 km circular orbit keeps perigee fixed and increases `a` and `e`.
- Vis-viva speed: `v² = μ(2/r − 1/a)`.
- Specific orbital energy: `ε = −μ / (2a) = v²/2 − μ/r`.
- Ideal impulsive tangential burns from a circular parking orbit use
  `v_p² − v_circ²` at perigee and `v_circ,target² − v_a²` at apogee.
- The Lesson 03 3D ellipse advances mean anomaly linearly in time, converts it
  to eccentric anomaly with Kepler's equation, and derives the orbiting
  satellite's true anomaly, so speed varies along the orbit. Its 2D schematic
  is labeled “not to scale”.
- A separate plane-change estimate uses `Δv = 2 v sin(Δi / 2)`, shown for
  comparison with a single circular orbit.

Input ranges are narrower than the science modules' validation bounds
(`100–100,000 km` altitude in `modules/orbits`): the circular lab accepts
`160–36,000 km`, the elliptical extension keeps perigee at 420 km and accepts
apogee from `420–36,000 km`, and the orbital mechanics lab accepts periapsis
altitude `160–2,000 km` for Earth, `50–1,000 km` for the Moon, and
`150–2,000 km` for Mars, with spacecraft mass `100–10,000 kg`. Inputs reject
non-finite values, negative radii, and unsupported bodies. In the orbital
mechanics lab, bound orbits are supported for `0 ≤ e ≤ 0.9`; the guided
escape-velocity experiment compares the bound limit with escape speed instead
of displaying an unbound trajectory.

## SI orbital mechanics engine (`modules/orbital-mechanics`)

The engine combines a validated public API, pure functions for each formula,
and lab helpers for controls, graphs, explanations, experiments, maneuver
planning, and saved states.

### Central bodies

| Body | `μ` (`m³/s²`) | Mean radius (`km`) | Mass (`kg`) |
| --- | --- | --- | --- |
| Earth | `3.986004418 × 10^14` | 6,371 | `5.9722 × 10^24` |
| Moon | `4.902800118 × 10^12` | 1,737.4 | `7.346 × 10^22` |
| Mars | `4.2828375214 × 10^13` | 3,389.5 | `6.4169 × 10^23` |

`μ = G M` uses `G = 6.6743 × 10⁻¹¹ m³/(kg·s²)`. The spherical-body model
ignores shape, rotation, and non-uniform gravity.

### Mechanics and units

- Unit helpers cover length (km/m), speed (km/s, m/s), time (s, min, h), energy
  (J/kg, MJ/kg), force (N, kN), and angle (degrees/radians). They reject
  non-finite values and convert malformed or unsupported body IDs into
  `RangeError`.
- Circular speed `√(μ/r)`, period `2π √(r³/μ)`, and escape speed `√(2μ/r)`
  match Kepler's third law and the expected relation `v_esc = √2 v_circ`.
- Gravitational force `F = G M m / r²` is calculated with the inverse-square
  law.
- Specific orbital energy `ε = v²/2 − μ/r` is in J/kg; `ε = 0` is the escape
  boundary, `ε < 0` is bound, and `ε > 0` is unbound.
- Vis-viva speed, periapsis speed for a given eccentricity, and conversion
  between periapsis radius, semi-major axis, and eccentricity use the standard
  two-body relations.
- A bound state is created from periapsis radius and velocity or from
  semi-major axis and eccentricity, then propagated by solving Kepler's
  equation with a bracketed Newton iteration and checking residuals.

### Maneuver planning

The planner compares ideal impulsive maneuvers in a coplanar, two-body model:

- **Hohmann transfer** (two prograde burns): the transfer ellipse has
  `a_t = (r_parking + r_target) / 2`, with burns at transfer periapsis
  (parking orbit) and transfer apoapsis (target orbit):
  `Δv₁ = |v_transfer,p − v_parking|`, `Δv₂ = |v_target − v_transfer,a|`.
  Transfer time is half the transfer ellipse period.
- **Bi-elliptic transfer** (three burns): two transfer ellipses meet at the
  intermediate apoapsis `r_b`. Its apogee burns and total delta-v are calculated
  from the vis-viva relation.
- **Plane change:** `Δv = 2 v sin(Δi / 2)` at the parking orbit or target orbit
  for a pure rotation, shown for comparison. The lab is planar, so plane change
  is calculated but not drawn or combined with the transfer sequence.
- Results show total delta-v, transfer time, parking and target circular radii,
  burn sequence, and valid input errors.

## Assumptions and limitations

### Circular and elliptical model

- Uses a spherical Earth with constant gravity and a fixed simulation epoch.
  It omits `J2` and higher gravity harmonics, atmospheric drag, solar radiation
  pressure, third-body gravity, thrust, mass change, relativity, and Earth
  axial tilt/nutation.
- The circular lab treats orbits as ideal circles. The elliptical extension
  treats burns as instantaneous and tangential, and does not model finite burn
  duration or inclination geometry.
- Explore, Discover comparisons, Lessons 01–03, and Challenge 01 use the same
  km-based model. Explore's five orbits are therefore simplified model orbits,
  not live satellite tracking.
- The 2D ground-track map shows two orbits. Ground tracks ignore Earth
  oblateness and assume the satellite begins at the modeled state.
- 2D schematics (`EllipticalOrbitSchematic`, the 2D Lab fallback, and object
  schematics) are simplified line drawings and are not to scale.

### Orbital mechanics lab

- Uses a point-mass body with a spherical mean radius. It supports only bound
  two-body orbits in the lab (`0 ≤ e ≤ 0.9`); atmospheric drag, `J2`, third-body
  effects, solar radiation pressure, relativity, and thrust are omitted.
- The lab is planar in its controls: inclination is not an input, and orbital
  planes are not rotated. The maneuver planner uses ideal impulsive burns and
  circular starting/target orbits; it does not simulate finite burn losses,
  combined plane changes, or mass change.
- 3D orbit distances are to scale relative to the central body's radius;
  spacecraft and periapsis/apoapsis markers are enlarged for visibility.
- The simulation clock is a visual playback aid (default 60 simulated seconds
  per real second, range 1–600), not a mission clock. Explore's five satellite
  markers share one simulation clock for comparison; they are not a single
  mission scenario.

### Data and telemetry limits

- **ASTRION is static and account-free.** There is no backend, database,
  authentication, telemetry service, live orbital data feed, or external
  fetch for mission data. Every value shown as telemetry or calculated state is
  simulated from the local model and clock.
- **Explore satellites:** ASTRION-1 is an educational reference satellite
  inspired by the ISS orbit (≈420 km, 51.6°), not a real mission or an ISS
  position prediction. The four real spacecraft use simplified circular orbits
  built from published Discover altitude and inclination values; RAAN and
  starting position are illustrative.
- **Discover mission profiles:** eight static, sourced snapshots with rounded
  published orbit parameters approximated as circular orbits. The ISS profile
  uses 420 km as a representative value inside NASA's 370–460 km range. GOES-19
  is modeled as an ideal equatorial geostationary orbit. The model treats every
  profile that way, including inclined or slightly non-circular real orbits,
  and real missions change altitude (for example, ISS drag and reboosts). The
  dataset cards link out; external sites may change or require accounts.
- **Mission-to-lab handoff:** opening a lab with `?mission=<id>` uses the
  profile's published altitude and inclination only. RAAN, eccentricity, and
  spacecraft mass are illustrative defaults. The orbital mechanics lab accepts
  only LEO profiles whose altitude is inside its Earth range; its planar model
  does not apply the profile's inclination. Discover shows only valid links.
- **Aerospace database:** a static curated snapshot retrieved through December
  2026. Statuses and examples reflect 16 December 2026 (for example, Gateway is
  shown with a paused-history/current-pause treatment and Starliner's crewed
  certification is labeled pending). It is not continuously updated. Tests
  confirmed the counts (45 objects, 35 missions, 22 components, 43
  organizations, 78 sources), schema completeness, cross-record links, and
  search/filter/suggestion behavior. The five satellite-only Discover profiles
  appear in search; ISS, Hubble, and Landsat 9 use full object records. Some
  records have partial specifications or explicitly empty history fields, shown
  as data gaps rather than invented facts. No verified 3D models or licensed
  photographs are bundled; visuals are simplified 2D schematics or glyphs.
- **Source-link check:** source URLs in the Aerospace database were tested in
  December 2026. 76 of 78 returned HTTP 200; two official pages — the National
  Museum of the U.S. Air Force and Rocket Lab — returned HTTP 403. Both remain
  linked because they are official pages; no claim is made that they will be
  reachable from every network.
- **Resources:** a static curated index reviewed in December 2026. Each item
  links externally; ASTRION does not host, mirror, fetch, or track access.
  Availability, sign-in requirements, and URLs can change, and one optional
  free-account note may apply. Listing is not an endorsement or affiliation,
  and descriptions summarize linked public pages rather than copying them.

These limitations do not affect the calculation engine's internal consistency
within the idealized two-body model, but they mean ASTRION results should not
be used for navigation, mission design, collision avoidance, or operational
decision-making.
