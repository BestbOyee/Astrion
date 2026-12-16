import type { Metadata } from "next";
import Link from "next/link";
import { POLAR_OBSERVER_CHALLENGE } from "@/content/challenges";
import { ChallengeDesigner } from "@/components/challenges/ChallengeDesigner";
import { Badge } from "@/components/ui/Badge";
import { ArrowUpRightIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Polar climate observer challenge",
  description:
    "Choose a circular orbit for a polar climate satellite. Check altitude, coverage, period, and daily cadence against four mission requirements with calculated margins.",
};

const MODEL_POINTS = [
  "Design variables: altitude and inclination. RAAN does not change coverage, period, or orbits per day, so it stays fixed at 0°.",
  "Four requirements: altitude window, peak latitude, orbital period, and orbits per day. Each check shows the calculated value and its margin.",
  "Every value comes from the same validated circular-orbit module used by Learn and Experiment. The orbit is circular around a spherical Earth.",
  "This is a simplified educational design check. Real missions also study drag, Earth's oblateness (J2), power, thermal limits, launch, and communications.",
] as const;

export default function ChallengesPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <header className="mb-7 flex flex-col gap-5 lg:mb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-signal">
              04 / Challenges
              <span className="px-2 text-dim" aria-hidden="true">
                /
              </span>
              <span className="text-mist">
                Mission design brief · Challenge {POLAR_OBSERVER_CHALLENGE.index}
              </span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
              <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.7rem]">
                {POLAR_OBSERVER_CHALLENGE.title}
              </h1>
              <Badge tone="signal">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-signal"
                />
                Interactive brief
              </Badge>
            </div>
            <p className="mt-4 max-w-2xl text-base leading-7 text-mist">
              {POLAR_OBSERVER_CHALLENGE.summary}
            </p>
          </div>

          <div className="flex max-w-lg flex-col items-start gap-2 lg:items-end lg:text-right">
            <Badge tone="signal">4 mission requirements</Badge>
            <p className="text-xs leading-5 text-dim">
              Calculated margins update as you move the sliders. Nothing is
              saved.
            </p>
          </div>
        </header>

        <div className="mb-6 grid gap-5 lg:grid-cols-2">
          <section
            aria-labelledby="brief-heading"
            className="rounded-2xl border border-line/80 bg-panel/60 p-5 sm:p-6"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
              Mission brief
            </p>
            <h2
              id="brief-heading"
              className="mt-2.5 text-xl font-semibold tracking-[-0.025em] text-frost"
            >
              Your task
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-6 text-mist">
              <p>{POLAR_OBSERVER_CHALLENGE.mission}</p>
              <p className="text-dim">{POLAR_OBSERVER_CHALLENGE.context}</p>
            </div>
          </section>

          <section
            aria-labelledby="model-heading"
            className="rounded-2xl border border-line/80 bg-panel/60 p-5 sm:p-6"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
              Model and limits
            </p>
            <h2
              id="model-heading"
              className="mt-2.5 text-xl font-semibold tracking-[-0.025em] text-frost"
            >
              What the check includes
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-6 text-mist marker:text-dim">
              {MODEL_POINTS.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        </div>

        <ChallengeDesigner />

        <section
          aria-labelledby="approach-heading"
          className="mt-8 rounded-2xl border border-line/80 bg-panel/60 p-5 sm:p-6"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
            Design notes
          </p>
          <h2
            id="approach-heading"
            className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost"
          >
            How to approach it
          </h2>
          <ol className="mt-4 grid gap-3 text-sm leading-6 text-mist lg:grid-cols-2">
            <li className="rounded-xl border border-line/70 bg-abyss/50 px-4 py-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                01
              </span>
              <p className="mt-1.5">
                Set inclination first. Peak latitude depends only on
                inclination: it equals inclination up to 90°, then 180° −
                inclination. Inclination does not change the period.
              </p>
            </li>
            <li className="rounded-xl border border-line/70 bg-abyss/50 px-4 py-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                02
              </span>
              <p className="mt-1.5">
                Next adjust altitude. Higher altitude gives a longer period and
                fewer orbits per day, while lower altitude gives a shorter
                period and more passes.
              </p>
            </li>
            <li className="rounded-xl border border-line/70 bg-abyss/50 px-4 py-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                03
              </span>
              <p className="mt-1.5">
                Read each margin. A positive margin is inside the limit, zero is
                on the limit, and a negative margin is outside. Aim for positive
                margins on every requirement.
              </p>
            </li>
            <li className="rounded-xl border border-line/70 bg-abyss/50 px-4 py-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                04
              </span>
              <p className="mt-1.5">
                Check the ground-track map. A near-polar orbit covers every
                longitude as Earth turns, and each orbit starts about 24°–25°
                west of the last at these altitudes.
              </p>
            </li>
          </ol>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/learn/orbit-planes"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
            >
              Review orbit planes and ground tracks
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/experiment"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-mist transition-colors hover:text-frost"
            >
              Compare in the circular orbit lab
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
