import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { SearchPageClient } from "@/components/aerospace/SearchPageClient";

export const metadata: Metadata = {
  title: "Aerospace search",
  description:
    "Unified search across spacecraft, launch vehicles, aircraft, stations, planetary systems, missions, components, satellite profiles and aerospace organizations.",
};

export default function AerospaceSearchPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <header className="mb-7 max-w-3xl">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-signal">
            <Link href="/aerospace" className="transition-colors hover:text-signal-strong">
              Explore / Aerospace
            </Link>
            <span aria-hidden="true" className="px-2 text-dim">
              /
            </span>
            <span className="text-mist">Search</span>
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
              Unified aerospace search
            </h1>
            <Badge tone="neutral">All records cross-linked</Badge>
          </div>
          <p className="mt-4 text-base leading-7 text-mist">
            Search objects, missions, engineering components, satellite profiles and organizations.
            Use suggestions, category tabs and filters to narrow results, then open a profile to
            follow its mission, component and organization links.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="rounded-xl border border-line/80 bg-panel/60 p-6 text-sm text-mist">
              Loading aerospace search…
            </div>
          }
        >
          <SearchPageClient />
        </Suspense>
      </div>
    </div>
  );
}
