import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { AerospaceExplorer } from "@/components/aerospace/AerospaceExplorer";

export const metadata: Metadata = {
  title: "Aerospace object explorer",
  description:
    "Interactive 2D schematic explorer for spacecraft, launch vehicles, aircraft, space stations and planetary systems with subsystem descriptions, specifications and component links.",
};

export default function AerospaceExplorerPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <header className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-signal">
              <Link href="/aerospace" className="transition-colors hover:text-signal-strong">
                Explore / Aerospace
              </Link>
              <span aria-hidden="true" className="px-2 text-dim">
                /
              </span>
              <span className="text-mist">Object explorer</span>
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
              Aerospace object explorer
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-mist">
              Switch between spacecraft, launch vehicles, aircraft, stations and planetary systems.
              Select numbered subsystem markers to read how each part works, check key sourced
              specifications and follow links to component records. The explorer is a lightweight
              non-3D interface built for mouse, touch, keyboard and low-performance devices.
            </p>
          </div>
          <div className="flex max-w-sm flex-col items-start gap-2 lg:items-end lg:text-right">
            <Badge tone="signal">2D schematic mode · no WebGL</Badge>
            <p className="text-xs leading-5 text-dim">
              Schematics are simplified and clearly labeled. No verified 3D models are bundled in
              Phase 3; generic 3D models are not used to represent real vehicles.
            </p>
          </div>
        </header>

        <AerospaceExplorer />
      </div>
    </div>
  );
}
