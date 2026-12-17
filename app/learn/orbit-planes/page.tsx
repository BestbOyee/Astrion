import type { Metadata } from "next";
import Link from "next/link";
import { ORBIT_PLANES_LESSON, ORBIT_PLANES_QUESTIONS } from "@/content/lessons";
import { REFERENCE_ORBIT } from "@/content/referenceMission";
import {
  createCircularOrbit,
  earthRotationDuringOrbitDeg,
  maxLatitudeDeg,
} from "@/modules/orbits";
import {
  formatFixed,
  formatNumber,
  formatPeriodMinutes,
} from "@/lib/format";
import { KnowledgeCheck } from "@/components/learn/KnowledgeCheck";
import { LearningPath } from "@/components/learn/LearningPath";
import { LessonPlaneLab } from "@/components/learn/LessonPlaneLab";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: ORBIT_PLANES_LESSON.title,
  description: ORBIT_PLANES_LESSON.summary,
};

const TRACK_ORBIT = createCircularOrbit({
  altitudeKm: REFERENCE_ORBIT.altitudeKm,
  inclinationDeg: REFERENCE_ORBIT.inclinationDeg,
  raanDeg: REFERENCE_ORBIT.raanDeg,
  initialArgumentOfLatitudeDeg: 0,
});

const REFERENCE_PERIOD_MINUTES = formatPeriodMinutes(TRACK_ORBIT.periodSeconds);
const REFERENCE_PEAK_LATITUDE = formatFixed(maxLatitudeDeg(TRACK_ORBIT), 1);
const REFERENCE_EARTH_TURN = formatFixed(
  earthRotationDuringOrbitDeg(TRACK_ORBIT),
  1,
);

const INCLINATION_EXAMPLES = [
  { inclinationDeg: 0, type: "Equatorial" },
  { inclinationDeg: 51.6, type: "Prograde" },
  { inclinationDeg: 90, type: "Polar" },
  { inclinationDeg: 120, type: "Retrograde" },
  { inclinationDeg: 180, type: "Equatorial, retrograde" },
] as const;

const INCLINATION_ROWS = INCLINATION_EXAMPLES.map((example) => {
  const orbit = createCircularOrbit({
    altitudeKm: REFERENCE_ORBIT.altitudeKm,
    inclinationDeg: example.inclinationDeg,
    raanDeg: 0,
    initialArgumentOfLatitudeDeg: 0,
  });
  return {
    inclination: `${formatFixed(example.inclinationDeg, 1)}°`,
    type: example.type,
    peakLatitude: `${formatFixed(maxLatitudeDeg(orbit), 1)}°`,
  };
});

const META_PILLS = [
  "Introductory",
  "About 12 minutes",
  "Interactive 3D plane",
  "Calculated equations",
  "Knowledge check",
] as const;

export default function OrbitPlanesLessonPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <header className="max-w-3xl">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-signal">
            02 / Learn
            <span className="px-2 text-dim" aria-hidden="true">
              /
            </span>
            <span className="text-mist">
              Orbital mechanics · Lesson {ORBIT_PLANES_LESSON.index}
            </span>
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.7rem]">
              {ORBIT_PLANES_LESSON.title}
            </h1>
            <Badge tone="signal">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-signal"
              />
              Interactive lesson
            </Badge>
          </div>
          <p className="mt-4 max-w-2xl text-base leading-7 text-mist">
            {ORBIT_PLANES_LESSON.summary}
          </p>
          <ul aria-label="Lesson details" className="mt-5 flex flex-wrap gap-2">
            {META_PILLS.map((pill) => (
              <li
                key={pill}
                className="rounded-full border border-line-strong px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-dim"
              >
                {pill}
              </li>
            ))}
          </ul>
        </header>

        <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10 xl:gap-14">
          <article className="min-w-0 space-y-10">
            <section aria-labelledby="plane-heading" className="scroll-mt-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                01 / The plane
              </p>
              <h2
                id="plane-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Tilt the plane, not the path
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-7 text-mist">
                <p>
                  A circular orbit is a circle in space, but that circle can lie
                  at any angle to Earth&apos;s equator. The angle between the
                  orbital plane and the equatorial plane is the{" "}
                  <span className="font-medium text-frost">inclination</span>,
                  written i. At 0° the orbit lies over the equator. At 90° it
                  passes over both poles. Above 90° the satellite travels
                  against Earth&apos;s rotation; this is called a retrograde
                  orbit.
                </p>
                <p>
                  Two angles locate the plane and the satellite. RAAN (right
                  ascension of the ascending node) is the angle, measured
                  eastward along the equator, from the reference direction to
                  the point where the orbit crosses the equator heading north.
                  The argument of latitude u gives the satellite&apos;s position
                  along the orbit, measured from that ascending node. RAAN turns
                  the whole plane around Earth&apos;s polar axis; u moves the
                  satellite within the plane.
                </p>
              </div>

              <div className="mt-5 space-y-2 rounded-xl border border-line/80 bg-panel/70 p-4 font-mono text-[13px] leading-6 text-frost sm:p-5">
                <p>sin(latitude) = sin(u) · sin(i)</p>
                <p>
                  longitude = RAAN + atan2(cos i · sin u, cos u) − ω⊕ · t
                </p>
                <p>peak latitude = min(i, 180° − i)</p>
              </div>

              <p className="mt-3 text-xs leading-5 text-dim">
                Inclination i, RAAN, and argument of latitude u are in radians
                in the longitude equation. t is the time since the ascending
                node crossing (s), and ω⊕ = 7.2921159 × 10⁻⁵ rad/s is
                Earth&apos;s sidereal rotation rate. The model sets longitude
                relative to an epoch; it ignores axial tilt and Earth&apos;s
                oblateness.
              </p>

              <p className="mt-5 rounded-xl border border-signal/25 bg-signal/[0.05] px-4 py-3.5 text-sm leading-6 text-mist">
                <span className="font-medium text-frost">Key idea:</span>{" "}
                inclination sets how far north and south the ground track
                reaches. RAAN turns the whole track east or west around
                Earth&apos;s axis. Neither angle changes the orbit&apos;s
                period or speed in this model.
              </p>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-line/80 bg-panel/60">
                <table className="w-full border-collapse text-left text-[13px] sm:text-sm">
                  <caption className="sr-only">
                    Example inclinations at the ASTRION-1 altitude of 420
                    kilometres, with the type of orbit and the highest latitude
                    reached by the ground track.
                  </caption>
                  <thead className="border-b border-line/70 bg-abyss/50">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
                      >
                        Inclination
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
                      >
                        Orbit type
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
                      >
                        Peak latitude
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/60">
                    {INCLINATION_ROWS.map((row) => (
                      <tr key={row.inclination}>
                        <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px] tabular-nums text-frost sm:px-5 sm:text-[13px]">
                          {row.inclination}
                        </td>
                        <td className="px-3 py-3 text-mist sm:px-5">
                          {row.type}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px] tabular-nums text-frost sm:px-5 sm:text-[13px]">
                          {row.peakLatitude}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-5 text-dim">
                All five examples use a 420 km altitude and the same model. They
                share the same period ({REFERENCE_PERIOD_MINUTES} min) and speed
                because their orbit radius is the same.
              </p>
            </section>

            <section aria-labelledby="tilt-heading" className="scroll-mt-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                02 / Explore the model
              </p>
              <h2
                id="tilt-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Tilt the orbit and watch the track
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-mist">
                This example keeps the altitude at {formatNumber(REFERENCE_ORBIT.altitudeKm, 0)}{" "}
                km and moves inclination and RAAN. The 3D view shows the orbit
                against Earth&apos;s equator ring, polar axis, and ascending
                node. The map below shows the ground track over two orbits, so
                you can see both the latitude range and the westward shift.
                The calculated equations update with every slider move.
              </p>
              <div className="mt-5">
                <LessonPlaneLab />
              </div>
            </section>

            <section
              aria-labelledby="tracks-heading"
              className="scroll-mt-24"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                03 / Ground tracks
              </p>
              <h2
                id="tracks-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Why the track shifts west
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-7 text-mist">
                <p>
                  The orbital plane keeps its direction in inertial space in
                  this two-body model. Earth turns east beneath the satellite.
                  After one orbital period T, the satellite returns to the same
                  place in inertial space, but Earth has rotated east by an
                  angle ω⊕ · T. The next ground track therefore starts west of
                  the last one by that angle, until the track wraps at 180°
                  longitude.
                </p>
                <p>
                  For ASTRION-1 at {formatNumber(REFERENCE_ORBIT.altitudeKm, 0)}{" "}
                  km and {formatFixed(REFERENCE_ORBIT.inclinationDeg, 1)}°
                  inclination, the period is {REFERENCE_PERIOD_MINUTES} min and
                  Earth turns about {REFERENCE_EARTH_TURN}° during each orbit.
                  The track reaches {REFERENCE_PEAK_LATITUDE}° north and south
                  and begins each new orbit about {REFERENCE_EARTH_TURN}° farther
                  west.
                </p>
                <p>
                  Inclination decides how wide the latitude band is. RAAN
                  decides which longitudes the track crosses first. If the
                  period equals Earth&apos;s sidereal rotation period (about
                  86,164 s or 23 h 56 min), Earth turns a full 360° during one
                  orbit. This is a geostationary orbit; in this simplified model
                  its ground track stays at one point over the equator.
                </p>
              </div>

              <div className="mt-5 space-y-2 rounded-xl border border-line/80 bg-panel/70 p-4 font-mono text-[13px] leading-6 text-frost sm:p-5">
                <p>peak latitude = min(i, 180° − i)</p>
                <p>westward shift per orbit = ω⊕ · T</p>
                <p>T_geostationary = 2π / ω⊕ ≈ 86,164 s</p>
              </div>
              <p className="mt-3 text-xs leading-5 text-dim">
                The shift is shown before wrapping at 180°. Real orbits also
                feel Earth&apos;s oblateness (J2), which slowly turns the
                orbital plane and changes this simple picture. This lesson and
                the Experiment lab omit that effect.
              </p>
            </section>

            <section aria-labelledby="check-heading" className="scroll-mt-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                04 / Knowledge check
              </p>
              <h2
                id="check-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Check your understanding
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-mist">
                Answer all three questions, then check your answers. Each
                question has a short explanation. Your answers stay in this
                page only.
              </p>
              <div className="mt-5">
                <KnowledgeCheck
                  questions={ORBIT_PLANES_QUESTIONS}
                  completionMessage="All answers are correct. The Experiment lab lets you compare your own ground tracks and test the same rules."
                />
              </div>
            </section>

            <section aria-labelledby="next-heading" className="scroll-mt-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                05 / Continue
              </p>
              <h2
                id="next-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Keep exploring
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-mist">
                Lesson 03 moves from circular paths to ellipses and shows how
                semi-major axis, speed, and energy are linked. The Experiment
                lab also includes a ground-track map and a two-orbit
                comparison, and the polar climate observer challenge asks you
                to choose an altitude and inclination that meet four mission
                requirements.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/learn/elliptical-orbits"
                  className={buttonClasses()}
                >
                  Next lesson: Elliptical orbits and energy
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/experiment"
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Open the ground-track lab
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/challenges"
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Try the polar orbit challenge
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/learn"
                  className={buttonClasses({ variant: "secondary" })}
                >
                  <ArrowRightIcon className="h-4 w-4 rotate-180" />
                  Back to Lesson 01
                </Link>
              </div>
            </section>
          </article>

          <LearningPath currentLessonId="orbit-planes" />
        </div>
      </div>
    </div>
  );
}
