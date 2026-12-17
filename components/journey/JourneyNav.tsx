import Link from "next/link";
import { JOURNEY_STEPS, type JourneyStepId } from "@/content/journey";
import { cn } from "@/lib/cn";

interface JourneyNavProps {
  current: JourneyStepId;
}

/**
 * Compact "guided journey" bar shown at the end of the four core pages. It
 * marks the current step and names the next one so learners can move through
 * Explore, Discover, Experiment, and Understand in order.
 */
export function JourneyNav({ current }: JourneyNavProps) {
  const currentIndex = JOURNEY_STEPS.findIndex((step) => step.id === current);
  const next = JOURNEY_STEPS[currentIndex + 1];
  const returnStep = JOURNEY_STEPS[0];

  return (
    <nav
      aria-label="Guided journey"
      className="mt-12 rounded-2xl border border-line/80 bg-panel/60 p-5 sm:mt-14 sm:p-6"
    >
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-signal">
          Explore → Discover → Experiment → Understand
        </p>
        <p className="text-xs text-dim">
          {next ? (
            <>
              Next step:{" "}
              <Link
                href={next.href}
                className="font-medium text-signal underline decoration-signal/40 underline-offset-4 transition-colors hover:text-signal-strong"
              >
                {next.verb}
              </Link>
            </>
          ) : (
            <>
              Start again:{" "}
              <Link
                href={returnStep.href}
                className="font-medium text-signal underline decoration-signal/40 underline-offset-4 transition-colors hover:text-signal-strong"
              >
                {returnStep.verb}
              </Link>
            </>
          )}
        </p>
      </div>

      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {JOURNEY_STEPS.map((step) => {
          const active = step.id === current;
          return (
            <li key={step.id} className="min-w-0">
              <Link
                href={step.href}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex h-full items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors",
                  active
                    ? "border-signal/50 bg-signal/[0.08]"
                    : "border-line/70 bg-white/[0.015] hover:border-signal/35 hover:bg-white/[0.03]",
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[10px] tabular-nums",
                    active ? "text-signal" : "text-dim",
                  )}
                >
                  {step.index}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-sm font-medium",
                      active ? "text-frost" : "text-mist",
                    )}
                  >
                    {step.verb}
                    {active ? (
                      <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.14em] text-signal">
                        You are here
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-dim">
                    {step.short}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
