import type { Metadata } from "next";
import Link from "next/link";
import {
  MISSION_CATEGORIES,
  MISSION_CATEGORY_META,
  MISSION_STATUS_META,
  MISSIONS,
  getMissionsByCategory,
  getObjectsForMission,
} from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";

export const metadata: Metadata = {
  title: "Mission database — Aerospace",
  description:
    "Major aerospace missions organized by category, with launch dates, objectives, spacecraft, instruments, milestones, results, datasets and authoritative references.",
};

export default function AerospaceMissionsPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            Missions
          </span>
        </nav>

        <header className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <Badge tone="signal">Mission database</Badge>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
              Missions across spaceflight and aviation
            </h1>
            <p className="mt-4 text-base leading-7 text-mist">
              {MISSIONS.length} mission and program records organized into{" "}
              {MISSION_CATEGORIES.length} categories. Each mission links to its spacecraft, launch
              vehicles or aircraft, and each object profile links back to the missions that give it
              context.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/aerospace/search?kind=mission" className={buttonClasses({ size: "sm" })}>
              Search missions
            </Link>
            <Link href="/aerospace/components" className={buttonClasses({ variant: "secondary", size: "sm" })}>
              Component database
            </Link>
          </div>
        </header>

        <nav aria-label="Mission categories" className="mt-6 flex flex-wrap gap-2 border-y border-line/60 py-4">
          {MISSION_CATEGORIES.map((category) => (
            <a
              key={category}
              href={`#mission-category-${category}`}
              className="rounded-full border border-line bg-white/[0.02] px-3 py-1.5 text-xs text-mist transition-colors hover:border-signal/45 hover:text-signal-strong"
            >
              {MISSION_CATEGORY_META[category].label} ({getMissionsByCategory(category).length})
            </a>
          ))}
        </nav>

        <div className="mt-9 space-y-11">
          {MISSION_CATEGORIES.map((category) => {
            const missions = getMissionsByCategory(category);
            if (missions.length === 0) return null;
            return (
              <section
                key={category}
                id={`mission-category-${category}`}
                className="scroll-mt-24"
                aria-labelledby={`mission-heading-${category}`}
              >
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                      {MISSION_CATEGORY_META[category].label}
                    </p>
                    <h2
                      id={`mission-heading-${category}`}
                      className="mt-1 text-xl font-semibold tracking-[-0.02em] text-frost"
                    >
                      {MISSION_CATEGORY_META[category].description}
                    </h2>
                  </div>
                  <span className="font-mono text-[10px] text-dim">
                    {missions.length} {missions.length === 1 ? "mission" : "missions"}
                  </span>
                </div>

                <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {missions.map((mission) => {
                    const objects = getObjectsForMission(mission);
                    return (
                      <li key={mission.id}>
                        <Link
                          href={`/aerospace/missions/${mission.slug}`}
                          className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-5 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-start gap-2.5">
                              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong text-signal">
                                <CategoryGlyph kind="mission" className="h-5 w-5" />
                              </span>
                              <div className="min-w-0">
                                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                                  {mission.launchDate}
                                </p>
                                <h3 className="mt-1 text-base font-medium leading-5 text-frost group-hover:text-signal-strong">
                                  {mission.name}
                                </h3>
                              </div>
                            </div>
                            <Badge
                              tone={
                                mission.status === "active"
                                  ? "signal"
                                  : mission.status === "completed"
                                    ? "neutral"
                                    : "warn"
                              }
                              className="shrink-0"
                            >
                              {MISSION_STATUS_META[mission.status].label}
                            </Badge>
                          </div>

                          <p className="mt-3 text-xs text-dim">{mission.destination}</p>
                          <p className="mt-2 line-clamp-3 text-sm leading-6 text-mist">
                            {mission.statusDetail}
                          </p>
                          {objects.length > 0 ? (
                            <p className="mt-3 text-[11px] leading-5 text-dim">
                              Linked objects: {objects.map((object) => object.name).join(" · ")}
                            </p>
                          ) : null}
                          <span className="mt-auto pt-4 text-xs font-medium text-signal">
                            Open mission profile →
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
