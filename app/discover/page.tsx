import type { Metadata } from "next";
import Link from "next/link";
import { MissionExplorer } from "@/components/discover/MissionExplorer";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon, ChevronDownIcon } from "@/components/ui/Icons";
import { MISSION_PROFILES, PUBLIC_DATASETS } from "@/content/missions";

export const metadata: Metadata = {
  title: "Discover mission profiles and public datasets",
  description:
    "Explore eight real mission profiles with official source links. Compare published orbit parameters with values from the ASTRION circular model, then find public NASA datasets and archives.",
};

const READING_NOTES = [
  {
    label: "Published parameters",
    body: "Altitude and inclination come from official mission pages linked on each card. Values are rounded to the shown precision where needed.",
  },
  {
    label: "Calculated values",
    body: "Period, speed, orbits per day, and peak latitude come from the same circular two-body model used in Learn and Experiment.",
  },
  {
    label: "Circular approximation",
    body: "Real orbits are not perfect circles. Each card states what the simplified model cannot reproduce for that mission.",
  },
] as const;

export default function DiscoverPage() {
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
              <span className="text-mist">Mission profiles</span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
              <h1 className="page-title">
                Real missions and public datasets
              </h1>
              <Badge tone="signal">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-signal"
                />
                Curated and sourced
              </Badge>
            </div>
            <p className="page-lede">
              Compare published orbital parameters for eight real missions with
              values from the ASTRION circular model. Then follow curated links
              to public NASA datasets and archives for deeper study.
            </p>
          </div>

          <div className="flex max-w-lg flex-col items-start gap-2 lg:items-end lg:text-right">
            <Badge tone="signal">
              {MISSION_PROFILES.length} mission profiles ·{" "}
              {PUBLIC_DATASETS.length} dataset links
            </Badge>
            <p className="text-xs leading-5 text-dim">
              Static profiles, not live tracking. Links open in a new tab.
            </p>
          </div>
        </header>

        <details className="group mb-8 surface-card">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-frost transition-colors hover:bg-white/[0.025] sm:px-6">
            How to read these profiles
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <div className="grid grid-cols-1 gap-4 border-t border-line/60 p-4 sm:grid-cols-3 sm:p-5">
            {READING_NOTES.map((note) => (
              <section key={note.label} aria-label={note.label}>
                <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal">
                  {note.label}
                </h2>
                <p className="mt-2 text-sm leading-6 text-mist">{note.body}</p>
              </section>
            ))}
          </div>
        </details>

        <section
          aria-labelledby="missions-heading"
          className="scroll-mt-24"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
            01 / Mission profiles
          </p>
          <h2
            id="missions-heading"
            className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
          >
            Explore the profiles
          </h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-7 text-mist">
            Filter by orbit regime or purpose and change the sort order. Each
            card shows the published orbit, the calculated model values, and
            what the model leaves out. All filtering runs in your browser.
          </p>
          <div className="mt-5">
            <MissionExplorer />
          </div>
        </section>

        <section
          aria-labelledby="datasets-heading"
          className="mt-12 scroll-mt-24 border-t border-line/60 pt-10 sm:mt-14"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
            02 / Public datasets
          </p>
          <h2
            id="datasets-heading"
            className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
          >
            Go to the source data
          </h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-7 text-mist">
            These public tools and archives open on external sites in a new
            tab. ASTRION does not fetch, mirror, or store their data. Some
            downloads need a free account, so check each site&apos;s access note
            and current availability.
          </p>

          <ul className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {PUBLIC_DATASETS.map((dataset) => (
              <li key={dataset.id} className="min-w-0">
                <article
                  aria-labelledby={`dataset-${dataset.id}`}
                  className="flex h-full flex-col surface-card p-5 sm:p-6"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                    {dataset.provider}
                  </p>
                  <h3
                    id={`dataset-${dataset.id}`}
                    className="mt-2 text-lg font-semibold tracking-[-0.015em] text-frost"
                  >
                    {dataset.name}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-mist">
                    {dataset.description}
                  </p>

                  <dl className="mt-4 space-y-3 border-t border-line/60 pt-4 text-xs leading-5">
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        Where to start
                      </dt>
                      <dd className="mt-1 text-mist">{dataset.entryPoint}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        Access
                      </dt>
                      <dd className="mt-1 text-dim">{dataset.accessNote}</dd>
                    </div>
                  </dl>

                  <div className="mt-auto pt-5">
                    <a
                      href={dataset.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses({ variant: "secondary", size: "sm" })}
                    >
                      {dataset.linkLabel}
                      <ArrowUpRightIcon className="h-4 w-4" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="limits-heading"
          className="mt-12 scroll-mt-24 border-t border-line/60 pt-10 sm:mt-14"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
                03 / Limits and next steps
              </p>
              <h2
                id="limits-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
              >
                What these pages do not do
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-4 text-sm leading-6 text-mist marker:text-dim">
                <li>
                  <span className="font-medium text-frost">
                    No live tracking.
                  </span>{" "}
                  Profiles are static snapshots of published facts. Orbits
                  change, satellites age, and constellations are maintained.
                  Use the linked source pages for current values.
                </li>
                <li>
                  <span className="font-medium text-frost">
                    One circular orbit at a time.
                  </span>{" "}
                  The model uses a spherical Earth and a two-body circular
                  orbit. It omits Earth&apos;s oblateness (J2), drag, solar
                  radiation pressure, station-keeping, and multi-satellite
                  constellation geometry. Each card notes the specific limits.
                </li>
                <li>
                  <span className="font-medium text-frost">
                    No downloaded datasets.
                  </span>{" "}
                  Dataset cards are curated links. ASTRION does not query these
                  services or copy their data, and nothing on this page is
                  saved.
                </li>
              </ul>
            </div>

            <aside
              aria-label="Related tools"
              className="surface-card p-5 lg:h-fit"
            >
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-dim">
                Use the model yourself
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <Link
                  href="/learn"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Lesson 01: Circular orbits
                </Link>
                <Link
                  href="/learn/elliptical-orbits"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Lesson 03: Elliptical orbits
                </Link>
                <Link
                  href="/experiment"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Open the circular orbit lab
                </Link>
              </div>
              <p className="mt-4 text-xs leading-5 text-mist">
                Want the full sequence? Follow the{" "}
                <Link
                  href="/learn/pathways/designing-an-orbit"
                  className="rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
                >
                  Designing an Orbit
                </Link>{" "}
                or{" "}
                <Link
                  href="/learn/pathways/understanding-orbital-mechanics"
                  className="rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
                >
                  Understanding Orbital Mechanics
                </Link>{" "}
                pathway.
              </p>
              <p className="mt-4 text-xs leading-5 text-dim">
                ASTRION is an independent education project. It summarizes
                public mission pages and links to official sources; it is not
                affiliated with or endorsed by NASA, NOAA, ESA, or other
                agencies.
              </p>
            </aside>
          </div>
        </section>

        <JourneyNav current="explore" />
      </div>
    </div>
  );
}
