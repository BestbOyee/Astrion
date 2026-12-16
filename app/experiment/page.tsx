import type { Metadata } from "next";
import { ExperimentExperience } from "@/components/experiment/ExperimentExperience";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Circular orbit lab",
  description:
    "Change altitude, inclination, and RAAN in a validated circular orbit model and watch period, speed, peak latitude, and orbit graphs update live.",
};

export default function ExperimentPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <header className="mb-7 flex flex-col gap-5 lg:mb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-signal">
              03 / Experiment
              <span className="px-2 text-dim" aria-hidden="true">
                /
              </span>
              <span className="text-mist">Circular orbit lab</span>
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.7rem]">
              Circular orbit lab
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-mist">
              Change altitude, inclination, and RAAN. Read the calculated
              period, speed, and path from the same documented model used in
              Explore.
            </p>
          </div>

          <div className="flex max-w-lg flex-col items-start gap-2 lg:items-end lg:text-right">
            <Badge tone="signal">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-signal"
              />
              Validated inputs
            </Badge>
            <p className="text-xs leading-5 text-dim">
              Simplified circular two-body model. Every value is calculated,
              not stored.
            </p>
          </div>
        </header>

        <ExperimentExperience />
      </div>
    </div>
  );
}
