import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExperimentExperience } from "@/components/experiment/ExperimentExperience";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { Badge } from "@/components/ui/Badge";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getCircularMissionTransfer } from "@/lib/missionTransfer";

export const metadata: Metadata = {
  title: "Circular orbit lab",
  description:
    "Change altitude, inclination, and RAAN in a validated circular orbit model, explore ground tracks and preset comparisons, and raise the apogee to calculate an elliptical transfer."
};

async function ExperimentLabWithTransfer({
  searchParams,
}: {
  searchParams: Promise<{ mission?: string | string[] }>;
}) {
  const query = await searchParams;
  const missionId = Array.isArray(query.mission) ? query.mission[0] : query.mission;
  const transfer = getCircularMissionTransfer(missionId);
  return <ExperimentExperience transfer={transfer} />;
}

export default function ExperimentPage({
  searchParams,
}: {
  searchParams: Promise<{ mission?: string | string[] }>;
}) {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <header className="mb-7 flex flex-col gap-5 lg:mb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-signal">
              Experiment
              <span className="px-2 text-dim" aria-hidden="true">
                /
              </span>
              <span className="text-mist">Circular orbit lab</span>
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.7rem]">
              Circular orbit lab
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-mist">
              Change altitude, inclination, and RAAN. The model recalculates
              period, speed, and path from the same documented equations used
              in Explore.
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

        <Suspense
          fallback={
            <p
              role="status"
              className="rounded-2xl border border-line/80 bg-panel/60 p-5 text-sm text-mist"
            >
              Loading the lab parameters…
            </p>
          }
        >
          <ExperimentLabWithTransfer searchParams={searchParams} />
        </Suspense>

        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-line/80 bg-panel/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
          <p className="max-w-2xl text-sm leading-6 text-mist">
            <span className="font-medium text-frost">Need elliptical orbits?</span>{" "}
            Change eccentricity, central body, and transfer plans in the full
            orbital mechanics lab.
          </p>
          <Link
            href="/experiment/orbital-mechanics"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-signal/50 bg-signal/[0.12] px-4 py-2.5 text-sm font-medium text-signal transition-colors hover:border-signal hover:bg-signal/[0.18] hover:text-signal-strong"
          >
            Open orbital mechanics lab
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <JourneyNav current="experiment" />
      </div>
    </div>
  );
}
