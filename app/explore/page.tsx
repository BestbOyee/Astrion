import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreExperience } from "@/components/explore/ExploreExperience";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { Badge } from "@/components/ui/Badge";
import { resolveExploreSatelliteId } from "@/lib/pathwayLinks";

export const metadata: Metadata = {
  title: "Explore Earth orbit",
  description:
    "Explore a 3D Earth with the ASTRION-1 reference satellite and four real satellites on documented circular model orbits.",
};

async function ExploreWithSelection({
  searchParams,
}: {
  searchParams: Promise<{ satellite?: string | string[] }>;
}) {
  const query = await searchParams;
  const initialSelectedId = resolveExploreSatelliteId(query.satellite);
  return <ExploreExperience initialSelectedId={initialSelectedId} />;
}

export default function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ satellite?: string | string[] }>;
}) {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="page-shell">
        <header className="mb-7 flex flex-col gap-5 lg:mb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
              Explore
              <span className="px-2 text-dim" aria-hidden="true">
                /
              </span>
              <span className="text-mist">Earth orbit</span>
            </p>
            <h1 className="mt-4 page-title">
              Earth orbit viewport
            </h1>
            <p className="page-lede">
              Compare the ASTRION-1 reference satellite with four real
              spacecraft on model orbits built from published data. Select any
              satellite, rotate or zoom the Earth, and read model-calculated
              state from a documented orbital model.
            </p>
          </div>

          <div className="flex max-w-md flex-col items-start gap-2 lg:items-end lg:text-right">
            <Badge tone="signal">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-signal"
              />
              Documented model
            </Badge>
            <p className="text-xs leading-5 text-dim">
              Simplified circular orbit. Not a full orbit-propagation tool.
            </p>
          </div>
        </header>

        <Suspense
          fallback={
            <p role="status" className="surface-card p-5 text-sm text-mist">
              Loading the Earth orbit viewport…
            </p>
          }
        >
          <ExploreWithSelection searchParams={searchParams} />
        </Suspense>

        <JourneyNav current="explore" />
      </div>
    </div>
  );
}
