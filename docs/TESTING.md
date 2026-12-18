# Testing and verification

## Commands

These commands match `package.json`:

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suite once (`vitest run`) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:browser` | Run the checked-in guided-pathway browser smoke test (needs Chrome and a production server on port 3100) |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm run lint` | Lint with ESLint and the Next.js config |
| `npm run build` | Create the production build |
| `npm run start` | Serve the production build after `npm run build` |

Vitest uses the Node environment, the `@` path alias, and
`tests/**/*.test.ts` (see `vitest.config.mts`).

## Latest verified results

Verified on 17 December 2026 with Node.js 24.21.0 and npm 12.2.1:

- `npm test`: **212 passed**, 0 failed, across 16 test files.
- `npm run typecheck`: passed with no TypeScript errors.
- `npm run lint`: passed with no ESLint errors or warnings.
- `npm run build`: passed and generated 180 pages/routes.
- `npm run test:browser`: **15/15 checks passed** with the checked-in guided
  pathway smoke test (`scripts/verify-pathways.mjs`) against the production
  server, covering automatic application completion, Challenge 01 completion,
  backup download/load/merge, invalid backup rejection, and mobile widths.
- Phase 5 headless-Chrome audit passed **135/135 route and width
  combinations** (27 routes at 360, 390, 768, 1024, and 1440 px): 0 px maximum
  horizontal overflow; no console errors; no broken ARIA references, duplicate
  IDs, unnamed controls or links, unlabeled inputs, missing alt text,
  placeholder links, missing local anchor targets, tiny text under 11 px, or
  `target="_blank"` links without `rel="noopener noreferrer"`. All 258 unique
  internal link targets resolved, and all 35 chart instances passed caption,
  hidden-plot, and data-table checks. Homepage tour, mobile navigation ARIA and
  focus, and focus-visible checks also passed.
- Targeted Phase 5 headless-Chrome checks passed **30/30**: Aerospace search
  combobox ARIA and options; chart data tables and live result summaries;
  maneuver-planner cross-link opening a collapsed panel; visibility pause and
  resume for Explore, orbital lab, and lesson clocks; the 2D schematic staying
  live while the lesson 3D scene is offscreen; reduced motion; invalid lab
  input keeping valid results; invalid stored pathway data; blocked
  `localStorage` with in-memory step progress; keyboard-focusable Explore
  canvas and manual 2D switch; and WebGL-disabled fallbacks on Explore, the
  orbital lab, and all three lessons with no runtime errors.
- Temporary screenshots of the homepage at 1440 and 390 px, Explore at 1440 px,
  and Lesson 01 at 1440 px were reviewed and showed no visible clipping or
  overlap.
- Known console warnings observed in headless Chrome: `THREE.Clock`
  deprecation messages from library internals, and SwiftShader `GPU stall due
  to ReadPixels` notices during the software-rendered fallback run. No console
  errors were observed.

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
| `tests/navigation.test.ts` | 5 | Three primary destinations, coverage of all seven sections, route mapping, active destination detection, guided-pathway navigation, and path order |
| `tests/orbitalLab.test.ts` | 14 | Lab parameter validation and clamping, derived results, body switching, graph sweeps, explanations, guided experiments, and planner limit defaults |
| `tests/pathways.test.ts` | 11 | Three pathway definitions and five-step order, step destinations and query values, lesson/satellite/experiment mappings, application questions, validated pathway context, and local progress parsing, backup merge, toggling, reset, and completion |
| `tests/orbitalManeuvers.test.ts` | 9 | Hohmann and bi-elliptic maneuver values, burn sequences, plane-change costs, transfer times, and invalid-input errors |
| `tests/orbitalMechanics.test.ts` | 19 | SI constants and units, circular/escape speed, period, gravitational force, specific energy, bound-orbit construction, Kepler solver residuals, propagation, orbit paths, and speed profiles for `e` up to 0.9 |
| `tests/orbitalProjection.test.ts` | 10 | 2D view-basis creation and projection of orbit positions for the lab fallback/view |
| `tests/resources.test.ts` | 6 | Resources schema, HTTPS links, category structure, topics, related ASTRION links, review statement, and all-live section availability copy |
| `tests/savedInvestigations.test.ts` | 4 | Saved-investigation validation, invalid-record rejection, JSON parsing/serialization, and storage edge cases |

These tests cover pure logic and content integrity. They do not render every
React component or simulate pointer/touch interactions.

## Browser and visual verification scope

Layout, navigation, focus appearance, reduced motion, offscreen pausing, and
WebGL fallback verification uses temporary headless-Chrome scripts that are
not committed to the repository. Guided pathway flows have a checked-in
raw-Chrome smoke script (`npm run test:browser`). During the latest pass, the
temporary Phase 5 scripts and the checked-in smoke script were run against a
production build served with `PORT=3100 npm run start`.

Checked in that pass:

- All 27 routes at 360, 390, 768, 1024, and 1440 px: horizontal overflow,
  landmarks, headings, accessible names, form labels, images, IDs, ARIA
  references, target-blank safety, internal links and anchors, chart captions
  and data tables, minimum text size, and console output. Only the known
  library warnings listed above appeared.
- Homepage first-visit tour links and mobile navigation ARIA state, including
  focus-visible outlines and closing the menu from the logo.
- Explore, orbital lab, and lesson clocks advance while visible, stop when
  scrolled offscreen, and resume on return; the lesson 2D schematic keeps
  advancing while only the 3D scene is offscreen.
- Reduced motion: with `prefers-reduced-motion: reduce`, Explore starts paused
  at `T+ 00:00:00` and the orbital lab explains why it starts paused. Chart
  animations are disabled in code (`isAnimationActive={false}`).
- Error and storage handling: an invalid experiment input shows a linked
  error and keeps the last valid result; invalid stored pathway data falls
  back safely; blocked `localStorage` keeps pathway step progress in memory.
- Keyboard-focusable Explore 3D canvas with alternate instructions, manual 2D
  switch, and WebGL-disabled fallbacks for Explore, the orbital lab, and all
  three lessons, including a live fallback clock and no runtime errors.
- Search combobox ARIA and options, chart data tables and live result
  summaries, the orbital lab's maneuver-planner cross-link, and the 30/30
  targeted checks listed under “Latest verified results”.
- Guided pathways are covered by `npm run test:browser` (15/15 checks) and unit
  tests: hub cards, five-step progress, deep links, auto-completing
  engineering checks, Challenge 01 context, backup download/load/merge,
  invalid backup rejection, persistence, reset, and return banners.
- Earlier Phase 4 browser checks also covered design tokens, focus visibility,
  lab error states, panels, search, sliders, pathway step destinations, and
  responsive layouts at 390 px, 768 px, and 320 px; those areas touched by
  Phase 5 were rechecked in the Phase 5 pass above.

Not covered by the checked-in browser smoke test:

- The checked-in `scripts/verify-pathways.mjs` script uses raw Chrome DevTools
  protocol with no npm dependencies. It requires Chrome and a running
  production server and focuses on guided pathways and progress backup. Other
  layout, visual-system, WebGL fallback, offscreen pausing, and responsive
  checks remain manual temporary scripts. There is no Playwright, Cypress, or
  component DOM test suite in the repository. Keyboard camera mapping is
  unit-tested in `tests/cameraKeyboard.test.ts`; pointer/keyboard 3D camera
  movement was not exercised in the final browser pass.
- No real screen-reader audit (VoiceOver, NVDA, or JAWS) has been performed.
- No physical phone or tablet testing; widths were checked in desktop Chrome
  with emulated viewport sizes (360, 390, 768, 1024, and 1440 px). Browser
  behavior was checked only in Chrome, including a WebGL-disabled run with
  software flags; Safari, Firefox, and other engines were not tested.
- Offscreen pausing relies on `IntersectionObserver`; when that API is absent,
  the hook falls back to Page Visibility and pauses only in hidden tabs.
- No visual-regression screenshots in CI. The repository screenshots in
  [`screenshots/`](screenshots) document major views and may lag the latest
  visual polish. Phase 5 screenshots were temporary files outside the
  repository.
- External links and sources are validated for URL format and content schemas
  in tests, not fetched during tests. The December 2026 Aerospace source check
  (76 of 78 HTTP 200, two HTTP 403) was a one-time manual check; there is no
  scheduled link checker or CI job.
- No performance benchmarks, frame-rate measurements, Lighthouse scores, or
  bundle budgets are measured by the test suite. Offscreen pausing was verified
  by observing simulation clock values, not by profiling CPU or GPU use.
- Engineering check steps and the Challenge 01 final step complete
  automatically. The other pathway steps (lessons, labs, Explore, and Discover)
  remain self-declared because ASTRION cannot grade open-ended exploration.
  Progress stays in one browser's local storage; the JSON backup control moves
  progress between devices manually, but there is no automatic sync or cloud
  backup.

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
  they are not run by `npm test`. `npm run test:browser` runs the checked-in
  pathway smoke script separately against a served production build.
- The `THREE.Clock` deprecation warning comes from library internals, and the
  SwiftShader GPU stall notices occur only in the headless software-rendered
  fallback run; neither is an application exception. Local-storage failure
  handling was checked by overriding browser storage methods in Chrome, not on
  a browser with storage disabled by policy.
