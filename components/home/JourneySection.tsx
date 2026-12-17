import Link from "next/link";
import { JOURNEY_STEPS } from "@/content/journey";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";

/**
 * Homepage overview of the recommended four-step learning loop. Each card
 * links straight into a working experience, so a first-time visitor can see
 * what the platform does and start in one click.
 */
export function JourneySection() {
  return (
    <section
      aria-labelledby="journey-heading"
      className="border-b border-line/60 bg-[#050a12]/60"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-end lg:gap-14">
          <div>
            <SectionLabel>How ASTRION works</SectionLabel>
            <h2
              id="journey-heading"
              className="mt-5 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-frost sm:text-4xl"
            >
              Explore. Discover. Experiment. Understand.
            </h2>
          </div>
          <p className="max-w-2xl text-[15px] leading-7 text-mist">
            Four connected steps take you from a 3D orbit to the physics behind
            it. Start anywhere, or follow the path in order. Each step runs in
            the browser and needs no account.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {JOURNEY_STEPS.map((step) => (
            <li key={step.id} className="min-w-0">
              <Link
                href={step.href}
                className="group flex h-full flex-col rounded-2xl border border-line/80 bg-panel/70 p-5 transition-colors hover:border-signal/45 hover:bg-panel-raised/70 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] tabular-nums text-signal">
                    {step.index}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong text-dim transition-colors group-hover:border-signal/50 group-hover:text-signal"
                  >
                    <ArrowRightIcon className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-frost">
                  {step.verb}
                </h3>
                <p className="mt-1 text-sm font-medium text-signal">
                  {step.title}
                </p>
                <p className="mt-3 flex-1 text-sm leading-6 text-mist">
                  {step.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-signal">
                  {step.action}
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
