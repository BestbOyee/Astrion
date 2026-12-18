import type { Metadata } from "next";
import Link from "next/link";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { PathwayLibrary } from "@/components/pathways/PathwayLibrary";
import { PathwayProgressBackup } from "@/components/pathways/PathwayProgressBackup";
import { Badge } from "@/components/ui/Badge";
import { PATHWAYS } from "@/content/pathways";

export const metadata: Metadata = {
  title: "Guided learning pathways",
  description:
    "Follow three connected pathways that link ASTRION lessons, simulations, Explore spacecraft, real missions, and an engineering application. Progress stays in your browser.",
};

export default function PathwaysPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="page-shell">
        <header className="mb-7 flex flex-col gap-5 lg:mb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
              <Link
                href="/learn"
                className="transition-colors hover:text-signal-strong"
              >
                Learn
              </Link>
              <span className="px-2 text-dim" aria-hidden="true">
                /
              </span>
              <span className="text-mist">Guided pathways</span>
            </p>
            <h1 className="mt-4 page-title">Guided learning pathways</h1>
            <p className="page-lede">
              Follow one aerospace idea from a lesson to a simulation, a real
              spacecraft or mission, and an engineering decision. Every activity
              uses an existing ASTRION lesson or lab.
            </p>
          </div>

          <div className="flex max-w-md flex-col items-start gap-2 lg:items-end lg:text-right">
            <Badge tone="signal">
              {PATHWAYS.length} pathways · lessons, labs, Explore, and a challenge
            </Badge>
            <p className="text-xs leading-5 text-dim">
              No account needed. Completed steps are saved only in this
              browser; use the backup control below to transfer them.
            </p>
          </div>
        </header>

        <PathwayProgressBackup />
        <PathwayLibrary />

        <JourneyNav current="learn" />
      </div>
    </div>
  );
}
