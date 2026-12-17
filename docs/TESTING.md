# Testing and verification

## Commands

These commands match `package.json`:

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suite once (`vitest run`) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm run lint` | Lint with ESLint and the Next.js config |
| `npm run build` | Create the production build |
| `npm run start` | Serve the production build after `npm run build` |

Vitest uses the Node environment, the `@` path alias, and
`tests/**/*.test.ts` (see `vitest.config.mts`).

## Latest verified results

Verified on 17 December 2026 with Node.js 24.21.0 and npm 12.2.1:

- `npm test`: **201 passed**, 0 failed, across 15 test files.
- `npm run typecheck`: passed with no TypeScript errors.
- `npm run lint`: passed with no ESLint errors or warnings.
- `npm run build`: passed and generated 175 pages/routes.
- Manual headless-Chrome checks passed **65/65 checks** across two temporary
  scripts (24 visual-system checks and 41 orbital-lab regression checks), plus
  a focused reduced-motion check of the homepage and Explore. They covered all
  20 desktop routes, 14 responsive routes at 390 px, 768 px, and 320 px,
  WebGL/2D fallbacks, keyboard focus, reduced motion, form controls, search,
  sliders, lab error states, panels, and the mobile menu. See “Browser
  verification scope” below for what is not automated.

Re-run the commands after changing application code; do not copy these
results as current if the code has changed.

## Test suite coverage

| Test file | Tests | Coverage |
| --- | --- | --- |
| `tests/aerospaceDatabase.test.ts` | 15 | Database schema and record counts (45 objects, 35 missions, 22 components, 43 organizations, 78 sources), cross-record links, source fallback, unified search/filter/suggestions, category grouping, satellite-profile merge, and adaptive profile rendering with missing fields |
| `tests/cameraKeyboard.test.ts` | 4 | Arrow-key rotation and `+`/`−` zoom mapping for 3D camera controls |
| `tests/challenge.test.ts` | 4 | Polar climate observer input limits, requirement calculations, margins, and example solution |
| `tests/circularOrbit.test.ts` | 71 | Circular two-body model, reference values, airless/Earth-fixed ground track, 3D scene projection, altitude sweeps, presets, and validation |
| `tests/constraints.test.ts` | 9 | Requirement helpers returning met/unmet status, margins, and boundary behavior |
| `tests/ellipticalOrbit.test.ts` | 21 | Ellipse geometry, perigee/apogee constraints, vis-viva speeds, specific energy, ideal transfer burns, plane-change estimate, orbit-plane points, and Kepler position at time |
| `tests/missionTransfer.test.ts` | 4 | Discover-to-lab handoff values and illustrative defaults, valid LEO-only orbital-lab links, missing mission IDs, and lab URLs |
| `tests/missions.test.ts` | 6 | Discover mission-profile schema, at least eight sourced profiles, six external dataset links, and valid source/dataset URLs |
| `tests/navigation.test.ts` | 5 | Three primary destinations, coverage of all seven sections, route mapping, active destination detection, and path order |
| `tests/orbitalLab.test.ts` | 14 | Lab parameter validation and clamping, derived results, body switching, graph sweeps, explanations, guided experiments, and planner limit defaults |
| `tests/orbitalManeuvers.test.ts` | 9 | Hohmann and bi-elliptic maneuver values, burn sequences, plane-change costs, transfer times, and invalid-input errors |
| `tests/orbitalMechanics.test.ts` | 19 | SI constants and units, circular/escape speed, period, gravitational force, specific energy, bound-orbit construction, Kepler solver residuals, propagation, orbit paths, and speed profiles for `e` up to 0.9 |
| `tests/orbitalProjection.test.ts` | 10 | 2D view-basis creation and projection of orbit positions for the lab fallback/view |
| `tests/resources.test.ts` | 6 | Resources schema, HTTPS links, category structure, topics, related ASTRION links, review statement, and all-live section availability copy |
| `tests/savedInvestigations.test.ts` | 4 | Saved-investigation validation, invalid-record rejection, JSON parsing/serialization, and storage edge cases |

These tests cover pure logic and content integrity. They do not render every
React component or simulate pointer/touch interactions.

## Browser and visual verification scope

Verification of layout, navigation, focus appearance, reduced motion, and
WebGL fallbacks is manual. During the latest pass, temporary headless-Chrome
scripts (not committed to the repository) were run against a production build
served with `PORT=3100 npm run start`.

Checked in that pass:

- Desktop routes (20), primary and secondary navigation, mobile menu, and
  layouts at 390 px, 768 px tablet, and 320 px widths (14 responsive routes per
  width), with no horizontal overflow or browser console errors.
- Keyboard focus visibility (skip link and shared cyan focus outline), shared
  design tokens and radii, button sizing, touch-friendly range controls, form
  field styling, filter chips, and mobile search input sizing.
- Manual 2D view and no-WebGL fallback in the orbital mechanics lab, including
  a live simulation clock in the 2D view and no runtime errors in fallback mode.
- Reduced-motion behavior: CSS transitions and animations are shortened or
  disabled; with `prefers-reduced-motion: reduce`, Explore starts paused at
  `T+ 00:00:00` with a Play button and the homepage orbit starts paused. Chart
  animations are disabled in code (`isAnimationActive={false}`).
- Lab validation error state, search behavior, Challenge 01 slider, and
  collapsible panels on Resources, Discover, and the orbital mechanics lab.
- Orbital mechanics lab calculations, five guided experiments, charts, result
  cards, and responsive order at 390 px and 320 px.
- Contrast of the declared text and surface color tokens; see
  [`ARCHITECTURE.md`](ARCHITECTURE.md) for the token definitions.

Not covered by a checked-in browser suite:

- There is no Playwright, Cypress, or other end-to-end/component DOM test
  suite in the repository. Keyboard camera mapping is unit-tested in
  `tests/cameraKeyboard.test.ts`; pointer/keyboard 3D camera movement was not
  exercised in the final browser pass.
- No real screen-reader audit (VoiceOver, NVDA, or JAWS) has been performed.
- No physical phone or tablet testing; narrow layouts were checked in desktop
  Chrome at emulated widths.
- No visual-regression screenshots in CI. The repository screenshots in
  [`screenshots/`](screenshots) document major views and may lag the latest
  visual polish.
- External links and sources are validated for URL format and content schemas
  in tests, not fetched during tests. The December 2026 Aerospace source check
  (76 of 78 HTTP 200, two HTTP 403) was a one-time manual check; there is no
  scheduled link checker or CI job.
- No performance benchmarks, Lighthouse scores, or bundle budgets are
  measured by the test suite.

## Known test and verification limitations

- Orbital calculations are checked for internal consistency and against
  textbook reference values within the two-body assumptions, not against
  flight dynamics software or live ephemerides.
- Mission, database, and resource facts are checked for schema completeness,
  required source links, and known counts, not independently re-verified
  against each source on every run.
- The source-link HTTP check cannot guarantee future availability, and two
  official pages returned HTTP 403 in the snapshot check.
- Interactive browser checks require a running production server and Chrome;
  they are not run by `npm test`.
