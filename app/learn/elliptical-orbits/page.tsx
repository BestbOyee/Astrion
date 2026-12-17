import type { Metadata } from "next";
import Link from "next/link";
import {
  ELLIPTICAL_ORBIT_LESSON,
  ELLIPTICAL_ORBIT_QUESTIONS,
} from "@/content/lessons";
import {
  apogeeCircularizationDeltaVKmPerSecond,
  apogeeRaiseTotalDeltaVKmPerSecond,
  createEllipticalOrbit,
  perigeeBurnDeltaVKmPerSecond,
} from "@/modules/orbits";
import {
  formatFixed,
  formatNumber,
  formatPeriodMinutes,
} from "@/lib/format";
import { KnowledgeCheck } from "@/components/learn/KnowledgeCheck";
import { LearningPath } from "@/components/learn/LearningPath";
import { LessonEllipseLab } from "@/components/learn/LessonEllipseLab";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: ELLIPTICAL_ORBIT_LESSON.title,
  description: ELLIPTICAL_ORBIT_LESSON.summary,
};

const CIRCULAR_REFERENCE = createEllipticalOrbit({
  perigeeAltitudeKm: 420,
  apogeeAltitudeKm: 420,
});

const ELLIPTICAL_EXAMPLE = createEllipticalOrbit({
  perigeeAltitudeKm: 420,
  apogeeAltitudeKm: 20200,
});

const EXAMPLE_PERIGEE_BURN = perigeeBurnDeltaVKmPerSecond(ELLIPTICAL_EXAMPLE);
const EXAMPLE_APOGEE_BURN =
  apogeeCircularizationDeltaVKmPerSecond(ELLIPTICAL_EXAMPLE);
const EXAMPLE_TOTAL_BURN =
  apogeeRaiseTotalDeltaVKmPerSecond(ELLIPTICAL_EXAMPLE);

const COMPARISON_ROWS = [
  {
    label: "Semi-major axis a",
    circular: `${formatNumber(CIRCULAR_REFERENCE.semiMajorAxisKm, 0)} km`,
    ellipse: `${formatNumber(ELLIPTICAL_EXAMPLE.semiMajorAxisKm, 0)} km`,
  },
  {
    label: "Eccentricity e",
    circular: formatFixed(CIRCULAR_REFERENCE.eccentricity, 3),
    ellipse: formatFixed(ELLIPTICAL_EXAMPLE.eccentricity, 3),
  },
  {
    label: "Orbital period T",
    circular: `${formatPeriodMinutes(CIRCULAR_REFERENCE.periodSeconds)} min`,
    ellipse: `${formatPeriodMinutes(ELLIPTICAL_EXAMPLE.periodSeconds)} min`,
  },
  {
    label: "Speed at perigee",
    circular: `${formatFixed(CIRCULAR_REFERENCE.perigeeSpeedKmPerSecond, 2)} km/s`,
    ellipse: `${formatFixed(ELLIPTICAL_EXAMPLE.perigeeSpeedKmPerSecond, 2)} km/s`,
  },
  {
    label: "Speed at apogee",
    circular: `${formatFixed(CIRCULAR_REFERENCE.apogeeSpeedKmPerSecond, 2)} km/s`,
    ellipse: `${formatFixed(ELLIPTICAL_EXAMPLE.apogeeSpeedKmPerSecond, 2)} km/s`,
  },
  {
    label: "Specific energy ε",
    circular: `${formatFixed(CIRCULAR_REFERENCE.specificEnergyKm2S2, 2)} MJ/kg`,
    ellipse: `${formatFixed(ELLIPTICAL_EXAMPLE.specificEnergyKm2S2, 2)} MJ/kg`,
  },
] as const;

const META_PILLS = [
  "Intermediate",
  "About 14 minutes",
  "Interactive 3D ellipse",
  "Calculated equations",
  "Knowledge check",
] as const;

export default function EllipticalOrbitsLessonPage() {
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
              Orbital mechanics · Lesson {ELLIPTICAL_ORBIT_LESSON.index}
            </span>
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.7rem]">
              {ELLIPTICAL_ORBIT_LESSON.title}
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
            {ELLIPTICAL_ORBIT_LESSON.summary}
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
            <section aria-labelledby="shape-heading" className="scroll-mt-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                01 / The shape
              </p>
              <h2
                id="shape-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                A circle is an ellipse with e = 0
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-7 text-mist">
                <p>
                  A bound orbit around Earth is an ellipse with Earth at one
                  focus. The closest point is called{" "}
                  <span className="font-medium text-frost">perigee</span>, and
                  the farthest point is{" "}
                  <span className="font-medium text-frost">apogee</span>. A
                  circular orbit is the special case where every point has the
                  same radius.
                </p>
                <p>
                  Two numbers describe the shape. The semi-major axis a is half
                  the longest diameter of the ellipse. The eccentricity e
                  measures how stretched the ellipse is: e = 0 is a circle, and
                  0 &lt; e &lt; 1 is an ellipse. Values of e at or above 1
                  describe unbound paths, which are outside this lesson. For a
                  circular orbit, a equals the orbit radius and e = 0.
                </p>
              </div>

              <div className="mt-5 space-y-2 rounded-xl border border-line/80 bg-panel/70 p-4 font-mono text-[13px] leading-6 text-frost sm:p-5">
                <p>r_p = R⊕ + h_p,  r_a = R⊕ + h_a</p>
                <p>a = (r_p + r_a) / 2,  e = (r_a − r_p) / (r_a + r_p)</p>
                <p>r_p = a(1 − e),  r_a = a(1 + e)</p>
              </div>

              <p className="mt-3 text-xs leading-5 text-dim">
                h_p and h_a are perigee and apogee altitudes above the
                spherical Earth surface (km). r_p and r_a are distances from
                Earth&apos;s centre (km), a is the semi-major axis (km), and e
                is dimensionless. R⊕ = 6,371.0 km is Earth&apos;s mean radius.
              </p>

              <p className="mt-5 rounded-xl border border-signal/25 bg-signal/[0.05] px-4 py-3.5 text-sm leading-6 text-mist">
                <span className="font-medium text-frost">Key idea:</span>{" "}
                eccentricity sets the shape, or how far perigee and apogee
                differ. Semi-major axis sets the size of the orbit.
              </p>
            </section>

            <section aria-labelledby="try-heading" className="scroll-mt-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                02 / Explore the model
              </p>
              <h2
                id="try-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Shape an ellipse
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-mist">
                Move the perigee and apogee sliders or pick a preset. The 3D
                view shows Earth at one focus and the full orbit to scale, and
                the calculated equations show every substituted value. Press Play to
                watch the satellite speed up near perigee and slow near
                apogee. The 2D schematic below the 3D view stays available.
              </p>
              <div className="mt-5">
                <LessonEllipseLab />
              </div>
            </section>

            <section
              aria-labelledby="energy-heading"
              className="scroll-mt-24"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                03 / Energy and speed
              </p>
              <h2
                id="energy-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Faster at perigee, bound by energy
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-7 text-mist">
                <p>
                  On an ellipse, the satellite does not keep one speed. It moves
                  fastest at perigee and slowest at apogee. This follows from
                  the vis-viva equation below and from Kepler&apos;s second law:
                  the line from Earth to the satellite sweeps out equal areas in
                  equal times, so the satellite covers more of its path when it
                  is closer to Earth.
                </p>
                <p>
                  Specific orbital energy is the total orbital energy per unit
                  mass. For a bound orbit it is always negative. Adding energy
                  raises the apogee and the semi-major axis, making the energy
                  less negative. Removing energy lowers them. Period and
                  specific energy depend on the semi-major axis a, not on
                  eccentricity.
                </p>
              </div>

              <div className="mt-5 space-y-2 rounded-xl border border-line/80 bg-panel/70 p-4 font-mono text-[13px] leading-6 text-frost sm:p-5">
                <p>v = √(μ (2 / r − 1 / a))</p>
                <p>ε = v² / 2 − μ / r = −μ / (2a)</p>
                <p>T = 2π √(a³ / μ)</p>
              </div>

              <p className="mt-3 text-xs leading-5 text-dim">
                v is speed (km/s), r is distance from Earth&apos;s centre (km),
                a is the semi-major axis (km), and μ = 398,600.4418 km³/s².
                Specific energy ε is in km²/s²; one km²/s² equals one MJ/kg. T
                is the orbital period in seconds. Inclination and RAAN rotate
                the orbital plane; they do not change period, speed, or
                specific energy in this two-body model.
              </p>

              <p className="mt-5 text-[15px] leading-7 text-mist">
                A circular orbit and an ellipse with the same semi-major axis
                have the same period and the same specific energy. Their
                eccentricities differ, but that changes how speed varies around
                the path, not how long one orbit takes. With perigee fixed,
                raising apogee increases a, so the period and specific energy
                both rise. The next table compares two calculated examples with
                the same 420 km perigee.
              </p>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-line/80 bg-panel/60">
                <table className="w-full border-collapse text-left text-[13px] sm:text-sm">
                  <caption className="sr-only">
                    Calculated values for a circular orbit at 420 kilometres
                    and an elliptical orbit with 420 kilometres perigee and
                    20,200 kilometres apogee.
                  </caption>
                  <thead className="border-b border-line/70 bg-abyss/50">
                    <tr>
                      <th
                        scope="col"
                        className="w-[34%] px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:w-auto sm:px-5 sm:tracking-[0.14em]"
                      >
                        Quantity
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
                      >
                        <span className="whitespace-nowrap">Circular</span>
                        <span className="mt-1 block font-sans text-[11px] normal-case tracking-normal text-mist">
                          420 km · e = 0
                        </span>
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
                      >
                        <span className="whitespace-nowrap">Ellipse</span>
                        <span className="mt-1 block font-sans text-[11px] normal-case tracking-normal text-mist">
                          420 × 20,200 km
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/60">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.label}>
                        <th
                          scope="row"
                          className="px-3 py-3 align-top font-medium leading-5 text-frost sm:px-5"
                        >
                          {row.label}
                        </th>
                        <td className="whitespace-nowrap px-3 py-3 align-top font-mono text-[12px] leading-5 tabular-nums text-mist sm:px-5 sm:text-[13px]">
                          {row.circular}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 align-top font-mono text-[12px] leading-5 tabular-nums text-mist sm:px-5 sm:text-[13px]">
                          {row.ellipse}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-xs leading-5 text-dim">
                All values come from the documented two-body model with Earth as
                a sphere. The model ignores drag, Earth&apos;s oblateness (J2),
                third-body gravity, and thrust. Ideas about finite burns and
                real transfer losses are outside this lesson.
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
                  questions={ELLIPTICAL_ORBIT_QUESTIONS}
                  completionMessage="All answers are correct. Try the apogee-raising extension in Experiment to calculate the burns for your own ellipse."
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
                The Experiment lab&apos;s elliptical extension starts from the
                420 km circular orbit and raises apogee. For the 420 × 20,200 km
                example above, the ideal perigee burn is +
                {formatFixed(EXAMPLE_PERIGEE_BURN, 2)} km/s, the apogee
                circularization burn is +
                {formatFixed(EXAMPLE_APOGEE_BURN, 2)} km/s, and the total is +
                {formatFixed(EXAMPLE_TOTAL_BURN, 2)} km/s. These burns are
                instantaneous and stay in the orbital plane.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/experiment#ellipse-lab"
                  className={buttonClasses()}
                >
                  Open the ellipse extension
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
                  href="/learn/orbit-planes"
                  className={buttonClasses({ variant: "secondary" })}
                >
                  <ArrowRightIcon className="h-4 w-4 rotate-180" />
                  Back to Lesson 02
                </Link>
              </div>
            </section>
          </article>

          <LearningPath currentLessonId="elliptical-orbits" />
        </div>
      </div>
    </div>
  );
}
