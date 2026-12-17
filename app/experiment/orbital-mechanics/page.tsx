import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrbitalLab } from "@/components/lab/OrbitalLab";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { Badge } from "@/components/ui/Badge";
import { getLabMissionTransfer } from "@/lib/missionTransfer";

export const metadata: Metadata = {
  title: "Orbital mechanics lab",
  description:
    "Interactive orbital mechanics laboratory with a validated SI calculation engine, Keplerian propagation, circular and elliptical orbits around Earth, the Moon, and Mars, transfer and plane-change planning, local saved investigations, calculated results, scientific graphs, and four guided experiments.",
};

async function OrbitalLabWithTransfer({
  searchParams,
}: {
  searchParams: Promise<{ mission?: string | string[] }>;
}) {
  const query = await searchParams;
  const missionId = Array.isArray(query.mission) ? query.mission[0] : query.mission;
  const transfer = getLabMissionTransfer(missionId);
  return <OrbitalLab transfer={transfer} />;
}

export default function OrbitalMechanicsLabPage({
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
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.7rem]">
              Orbital mechanics lab
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-mist">
              Change altitude, eccentricity, or the central body and watch the
              orbit respond. Try the guided experiments, plan a transfer, and
              see every result calculated from the same SI engine.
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
              Idealized two-body model. Bound orbits only; atmospheric drag,
              oblateness, third-body effects, and thrust are omitted. Not a
              full real-world mission simulation.
            </p>
          </div>
        </header>

        <Suspense
          fallback={
            <p
              role="status"
              className="rounded-2xl border border-line/80 bg-panel/60 p-5 text-sm text-mist"
            >
              Loading the lab…
            </p>
          }
        >
          <OrbitalLabWithTransfer searchParams={searchParams} />
        </Suspense>

        <JourneyNav current="experiment" />
      </div>
    </div>
  );
}
