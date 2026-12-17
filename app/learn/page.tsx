import type { Metadata } from "next";
import Link from "next/link";
import { JourneyNav } from "@/components/journey/JourneyNav";
import {
  CIRCULAR_ORBIT_LESSON,
  CIRCULAR_ORBIT_QUESTIONS,
} from "@/content/lessons";
import { REFERENCE_ORBIT } from "@/content/referenceMission";
import {
  createCircularOrbit,
  geostationaryAltitudeKm,
  orbitsPerDay,
} from "@/modules/orbits";
import {
  formatFixed,
  formatNumber,
} from "@/lib/format";
import { KnowledgeCheck } from "@/components/learn/KnowledgeCheck";
import { LearningPath } from "@/components/learn/LearningPath";
import { LessonOrbitLab } from "@/components/learn/LessonOrbitLab";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
} from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: CIRCULAR_ORBIT_LESSON.title,
  description: CIRCULAR_ORBIT_LESSON.summary,
};

const GEOSTATIONARY_ORBIT = createCircularOrbit({
  altitudeKm: geostationaryAltitudeKm(),
  inclinationDeg: 0,
  initialArgumentOfLatitudeDeg: 0,
});

const COMPARISON_ROWS = [
  {
    label: "Altitude above the surface",
    leo: `${formatNumber(REFERENCE_ORBIT.altitudeKm, 0)} km`,
    geo: `${formatNumber(GEOSTATIONARY_ORBIT.altitudeKm, 0)} km`,
  },
  {
    label: "Orbit radius r",
    leo: `${formatNumber(REFERENCE_ORBIT.radiusKm, 0)} km`,
    geo: `${formatNumber(GEOSTATIONARY_ORBIT.radiusKm, 0)} km`,
  },
  {
    label: "Orbital speed v",
    leo: `${formatFixed(REFERENCE_ORBIT.speedKmPerSecond, 2)} km/s`,
    geo: `${formatFixed(GEOSTATIONARY_ORBIT.speedKmPerSecond, 2)} km/s`,
  },
  {
    label: "Orbital period T",
    leo: `${formatNumber(REFERENCE_ORBIT.periodSeconds / 60, 1)} min`,
    geo: `${formatNumber(GEOSTATIONARY_ORBIT.periodSeconds / 60, 1)} min (${formatFixed(GEOSTATIONARY_ORBIT.periodSeconds / 3600, 2)} h)`,
  },
  {
    label: "Orbits per day",
    leo: formatFixed(orbitsPerDay(REFERENCE_ORBIT), 2),
    geo: formatFixed(orbitsPerDay(GEOSTATIONARY_ORBIT), 2),
  },
] as const;

const META_PILLS = [
  "Introductory",
  "About 10 minutes",
  "Interactive 3D example",
  "Calculated equations",
  "Knowledge check",
] as const;

export default function LearnPage() {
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
              Orbital mechanics · Lesson {CIRCULAR_ORBIT_LESSON.index}
            </span>
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.7rem]">
              {CIRCULAR_ORBIT_LESSON.title}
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
            {CIRCULAR_ORBIT_LESSON.summary}
          </p>
          <ul
            aria-label="Lesson details"
            className="mt-5 flex flex-wrap gap-2"
          >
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
            <section aria-labelledby="balance-heading" className="scroll-mt-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                01 / The idea
              </p>
              <h2
                id="balance-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Start with the balance
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-7 text-mist">
                <p>
                  A satellite in a circular orbit never lands. It is always
                  falling toward Earth, but it moves sideways fast enough that
                  the ground curves away beneath it. In the two-body model,
                  Earth&apos;s gravity is the only force. It supplies the inward
                  acceleration that keeps the path circular; this is called
                  centripetal acceleration.
                </p>
                <p>
                  For a circle of radius r, that inward acceleration is a = v²
                  / r. Gravity pulls with μ / r². Setting the two equal gives
                  the one speed that a circular orbit at radius r must have.
                </p>
              </div>

              <div className="mt-5 space-y-2 rounded-xl border border-line/80 bg-panel/70 p-4 font-mono text-[13px] leading-6 text-frost sm:p-5">
                <p>a = v² / r = μ / r²</p>
                <p>
                  v = √(μ / r)
                </p>
                <p>
                  T = 2πr / v = 2π √(r³ / μ)
                </p>
              </div>

              <p className="mt-3 text-xs leading-5 text-dim">
                r is the distance from Earth&apos;s centre (km), v is speed
                (km/s), and T is the orbital period in seconds. Earth&apos;s
                gravitational parameter is μ = G · M⊕ = 398,600.4418 km³/s².
                The orbit radius is r = R⊕ + h, where R⊕ = 6,371.0 km is
                Earth&apos;s mean radius and h is altitude above the surface.
              </p>

              <p className="mt-5 rounded-xl border border-signal/25 bg-signal/[0.05] px-4 py-3.5 text-sm leading-6 text-mist">
                <span className="font-medium text-frost">Key idea:</span> one
                speed works for each orbit radius. Move farther out, and the
                required speed drops.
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
                Try the relationship
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-mist">
                Move the altitude slider or pick a preset. The 3D Earth view,
                the 2D schematic, and the calculated equations all update together.
                Press Play to send the satellite around the orbit. The range
                covers low Earth orbit, from 160 km to 2,000 km.
              </p>
              <div className="mt-5">
                <LessonOrbitLab />
              </div>
            </section>

            <section aria-labelledby="higher-heading" className="scroll-mt-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                03 / Compare
              </p>
              <h2
                id="higher-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Higher orbits are slower and longer
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-7 text-mist">
                <p>
                  Both equations depend on r. When r increases, v = √(μ / r)
                  gets smaller, so the satellite moves more slowly. Its path
                  2πr also gets longer. A longer path at a lower speed takes
                  much more time, so T = 2π √(r³ / μ) rises quickly.
                </p>
                <p>
                  Inclination does not appear in either equation. Tilting the
                  orbital plane changes the direction of the path and the
                  highest latitude reached, but not the period or speed.{" "}
                  <Link
                    href="/learn/orbit-planes"
                    className="rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
                  >
                    Lesson 02
                  </Link>{" "}
                  shows what inclination and RAAN do change on a ground track.
                </p>
              </div>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-line/80 bg-panel/60">
                <table className="w-full border-collapse text-left text-[13px] sm:text-sm">
                  <caption className="sr-only">
                    Calculated values for the ASTRION-1 reference orbit and a
                    geostationary orbit.
                  </caption>
                  <thead className="border-b border-line/70 bg-abyss/50">
                    <tr>
                      <th
                        scope="col"
                        className="w-[38%] px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:w-auto sm:px-5 sm:tracking-[0.14em]"
                      >
                        Quantity
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
                      >
                        <span className="whitespace-nowrap">ASTRION-1</span>
                        <span className="mt-1 block font-sans text-[11px] normal-case tracking-normal text-mist">
                          {formatNumber(REFERENCE_ORBIT.altitudeKm, 0)} km ·{" "}
                          {formatFixed(REFERENCE_ORBIT.inclinationDeg, 1)}°
                        </span>
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
                      >
                        Geostationary example
                        <span className="mt-1 block font-sans text-[11px] normal-case tracking-normal text-mist">
                          {formatNumber(GEOSTATIONARY_ORBIT.altitudeKm, 0)} km ·{" "}
                          {formatFixed(GEOSTATIONARY_ORBIT.inclinationDeg, 1)}°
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
                        <td className="px-3 py-3 align-top font-mono text-[12px] leading-5 tabular-nums text-mist sm:px-5 sm:text-[13px]">
                          {row.leo}
                        </td>
                        <td className="px-3 py-3 align-top font-mono text-[12px] leading-5 tabular-nums text-mist sm:px-5 sm:text-[13px]">
                          {row.geo}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-3 text-xs leading-5 text-dim">
                All values are calculated by the same model used in Explore and
                the lab. Earth is treated as a sphere of mean radius 6,371.0
                km; drag, Earth&apos;s oblateness (J2), and third-body effects
                are omitted. The familiar geostationary altitude of 35,786 km
                assumes the equatorial radius (6,378.137 km); this spherical
                model gives about 35,793 km.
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
                <KnowledgeCheck questions={CIRCULAR_ORBIT_QUESTIONS} />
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
                Continue to Lesson 02 to tilt the orbital plane and read its
                ground track. Then use the lab for a two-orbit comparison, or
                open Explore to see the reference satellite in 3D. Remember
                that this is a simplified circular model, not a full
                orbit-propagation tool.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/learn/orbit-planes"
                  className={buttonClasses()}
                >
                  Next lesson: Orbit planes and ground tracks
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/experiment"
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Open the circular orbit lab
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/explore"
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Open the 3D Earth viewport
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </section>
          </article>

          <LearningPath currentLessonId="circular-orbits" />
        </div>

        <JourneyNav current="understand" />
      </div>
    </div>
  );
}
