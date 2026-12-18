import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrbitalLab } from "@/components/lab/OrbitalLab";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { PathwayConnections } from "@/components/pathways/PathwayConnections";
import { Badge } from "@/components/ui/Badge";
import { getLabMissionTransfer } from "@/lib/missionTransfer";
import { resolveGuidedExperimentId } from "@/lib/pathwayLinks";

export const metadata: Metadata = {
  title: "Orbital mechanics lab",
  description:
    "Interactive orbital mechanics laboratory with a validated SI calculation engine, Keplerian propagation, circular and elliptical orbits around Earth, the Moon, and Mars, synchronized 3D and 2D views, contextual results, scientific graphs, transfer planning, local saved investigations, and five guided experiments.",
};

async function OrbitalLabWithTransfer({
  searchParams,
}: {
  searchParams: Promise<{
    mission?: string | string[];
    experiment?: string | string[];
  }>;
}) {
  const query = await searchParams;
  const experimentId = resolveGuidedExperimentId(query.experiment);
  const missionId = Array.isArray(query.mission) ? query.mission[0] : query.mission;
  const transfer = experimentId ? null : getLabMissionTransfer(missionId);
  return (
    <OrbitalLab transfer={transfer} initialExperimentId={experimentId} />
  );
}

export default function OrbitalMechanicsLabPage({
  searchParams,
}: {
  searchParams: Promise<{
    mission?: string | string[];
    experiment?: string | string[];
  }>;
}) {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="page-shell">
        <header className="mb-6 flex flex-col gap-5 lg:mb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
              <Link
                href="/experiment"
                className="transition-colors hover:text-signal-strong"
              >
                Experiment
              </Link>
              <span className="px-2 text-dim" aria-hidden="true">
                /
              </span>
              <span className="text-mist">Orbital mechanics lab</span>
            </p>
            <h1 className="mt-4 page-title">
              Orbital mechanics lab
            </h1>
            <p className="page-lede">
              Change altitude, velocity, eccentricity, or the central body.
              Watch the orbit, calculated results, and graphs update together.
              Each value comes from the same validated SI two-body engine.
            </p>
          </div>

          <div className="flex max-w-lg flex-col items-start gap-2 lg:items-end lg:text-right">
            <Badge tone="signal">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-signal"
              />
              SI engine · validated inputs
            </Badge>
            <p className="text-xs leading-5 text-dim">
              <span className="sm:hidden">
                Idealized two-body model. Not live tracking.
              </span>
              <span className="hidden sm:inline">
                Idealized two-body model. Bound orbits only; atmospheric drag,
                oblateness, third-body effects, and thrust are omitted. Not a
                full real-world mission simulation.
              </span>
            </p>
          </div>
        </header>

        <Suspense
          fallback={
            <p
              role="status"
              className="surface-card p-5 text-sm text-mist"
            >
              Loading the lab…
            </p>
          }
        >
          <OrbitalLabWithTransfer searchParams={searchParams} />
        </Suspense>

        <PathwayConnections
          pathwayIds={[
            "understanding-orbital-mechanics",
            "elliptical-orbits-and-energy",
          ]}
          concepts={[
            "circular and elliptical orbits",
            "vis-viva speed and orbital energy",
            "periapsis and apoapsis",
            "escape speed and transfers",
          ]}
        />

        <JourneyNav current="experiment" />
      </div>
    </div>
  );
}
