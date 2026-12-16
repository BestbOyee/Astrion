import type { Metadata } from "next";
import Link from "next/link";
import {
  AEROSPACE_CATEGORIES,
  AEROSPACE_COMPONENTS,
  AEROSPACE_OBJECTS,
  CATEGORY_META,
  MISSIONS,
  ORGANIZATIONS,
  OBJECT_BY_ID,
  SOURCES,
  STATUS_META,
  VERIFICATION_LABEL,
} from "@/content/aerospace";
import { MISSION_PROFILES } from "@/content/missions";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon, RocketIcon } from "@/components/ui/Icons";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";

export const metadata: Metadata = {
  title: "Aerospace database",
  description:
    "Connected ASTRION database of spacecraft, launch vehicles, aircraft, space stations, planetary systems, missions, components and aerospace organizations, with sourced specifications, verification notes and unified search.",
};

const FEATURED_IDS = ["orion", "starship", "x-59", "perseverance", "jwst", "iss"] as const;

const DATABASE_LINKS = [
  {
    href: "/aerospace/missions",
    label: "Missions",
    description:
      "Human spaceflight, lunar, Mars, planetary, astrophysics, Earth observation, technology and aviation programs.",
    count: MISSIONS.length,
    unit: "missions",
    glyph: "mission" as const,
  },
  {
    href: "/aerospace/components",
    label: "Components",
    description:
      "Rocket engines, turbopumps, tanks, solar arrays, batteries, antennas, attitude sensors, instruments and more.",
    count: AEROSPACE_COMPONENTS.length,
    unit: "components",
    glyph: "component" as const,
  },
  {
    href: "/aerospace/satellites",
    label: "Satellites",
    description:
      "The existing Discover orbital profiles remain available, with orbit parameters and links to the original explorer.",
    count: MISSION_PROFILES.length,
    unit: "orbital profiles",
    glyph: "satellite" as const,
  },
  {
    href: "/aerospace/organizations",
    label: "Organizations",
    description:
      "Agencies, manufacturers, operators and research organizations linked to objects, missions and components.",
    count: ORGANIZATIONS.length,
    unit: "organizations",
    glyph: "organization" as const,
  },
];

export default function AerospaceHubPage() {
  const featured = FEATURED_IDS.map((id) => OBJECT_BY_ID.get(id)).filter(
    (object): object is NonNullable<typeof object> => Boolean(object),
  );

  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-16">
        <header className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-12">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-signal">
              <span className="text-dim">06</span>
              <span aria-hidden="true" className="px-2 text-dim">
                /
              </span>
              Aerospace
            </p>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-frost sm:text-4xl lg:text-[3rem]">
              One connected aerospace knowledge system.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-mist">
              Explore spacecraft, launch vehicles, aircraft, stations and planetary systems together
              with their missions, engineering components and organizations. Every profile separates
              sourced facts from gaps, and every record links back to the missions and systems that
              give it context.
            </p>

            <form
              action="/aerospace/search"
              method="get"
              role="search"
              className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row"
            >
              <label htmlFor="hub-aerospace-search" className="sr-only">
                Search aerospace objects, missions, components and organizations
              </label>
              <input
                id="hub-aerospace-search"
                name="q"
                type="search"
                placeholder="Search spacecraft, rockets, aircraft, missions, components…"
                className="h-11 min-w-0 flex-1 rounded-md border border-line-strong bg-[#070d18] px-3.5 text-sm text-frost placeholder:text-dim/80 outline-none transition-colors focus:border-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              />
              <button type="submit" className={buttonClasses({ size: "md", className: "h-11" })}>
                Search database
              </button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/aerospace/search" className={buttonClasses({ variant: "secondary", size: "sm" })}>
                Unified search
              </Link>
              <Link href="/aerospace/explorer" className={buttonClasses({ variant: "secondary", size: "sm" })}>
                Object explorer
              </Link>
              <Link href="/discover" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                Existing Discover explorer →
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-line/80 bg-panel/70 p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-signal/30 bg-signal/[0.08] text-signal">
                <RocketIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  Database snapshot
                </p>
                <p className="text-sm font-medium text-frost">Curated Phase 3 release</p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-line/70 bg-white/[0.02] p-3">
                <dt className="text-xs text-dim">Objects</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-frost">
                  {AEROSPACE_OBJECTS.length}
                </dd>
              </div>
              <div className="rounded-lg border border-line/70 bg-white/[0.02] p-3">
                <dt className="text-xs text-dim">Missions</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-frost">
                  {MISSIONS.length}
                </dd>
              </div>
              <div className="rounded-lg border border-line/70 bg-white/[0.02] p-3">
                <dt className="text-xs text-dim">Components</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-frost">
                  {AEROSPACE_COMPONENTS.length}
                </dd>
              </div>
              <div className="rounded-lg border border-line/70 bg-white/[0.02] p-3">
                <dt className="text-xs text-dim">Organizations</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-frost">
                  {ORGANIZATIONS.length}
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-5 text-dim">
              {SOURCES.length} registered sources · retrieved 16 December 2026. The five
              satellite-only Discover profiles are searchable but are not counted as full object
              records.
            </p>
          </div>
        </header>

        <section aria-labelledby="browse-objects-heading" className="mt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                Object catalogs
              </p>
              <h2
                id="browse-objects-heading"
                className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Browse by aerospace category
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-dim">
              Each category uses the shared base schema plus its own technical fields. Planned,
              in-development, historical and operational systems are labeled distinctly.
            </p>
          </div>

          <ul className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {AEROSPACE_CATEGORIES.map((category) => {
              const meta = CATEGORY_META[category];
              const count = AEROSPACE_OBJECTS.filter((object) => object.category === category).length;
              return (
                <li key={category}>
                  <Link
                    href={`/aerospace/category/${category}`}
                    className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-5 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-line-strong bg-white/[0.02] text-signal">
                        <CategoryGlyph kind={category} className="h-6 w-6" />
                      </span>
                      <span className="rounded-full border border-line-strong bg-white/[0.02] px-2.5 py-1 font-mono text-[10px] text-mist">
                        {count} {count === 1 ? "object" : "objects"}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-medium tracking-[-0.01em] text-frost group-hover:text-signal-strong">
                      {meta.label}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-mist">{meta.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-signal">
                      Browse catalog
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="databases-heading" className="mt-12">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
              Connected records
            </p>
            <h2
              id="databases-heading"
              className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-frost"
            >
              Missions, components, satellites and organizations
            </h2>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {DATABASE_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/60 p-4 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong text-signal">
                      <CategoryGlyph kind={item.glyph} className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[10px] text-dim">
                      {item.count} {item.unit}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-medium text-frost group-hover:text-signal-strong">
                    {item.label}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-5 text-mist">{item.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="featured-heading" className="mt-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                Featured profiles
              </p>
              <h2
                id="featured-heading"
                className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-frost"
              >
                Start with a connected system
              </h2>
            </div>
            <Link
              href="/aerospace/search"
              className="text-xs font-medium text-signal underline decoration-signal/40 underline-offset-4 transition-colors hover:text-signal-strong"
            >
              Open unified search
            </Link>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((object) => (
              <li key={object.id}>
                <Link
                  href={`/aerospace/objects/${object.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-4 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong text-signal">
                        <CategoryGlyph kind={object.category} className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                          {CATEGORY_META[object.category].label}
                        </p>
                        <h3 className="mt-0.5 text-sm font-medium text-frost group-hover:text-signal-strong">
                          {object.name}
                        </h3>
                      </div>
                    </div>
                    <Badge tone={object.status === "operational" ? "signal" : object.status === "historical" ? "neutral" : "warn"}>
                      {STATUS_META[object.status].label}
                    </Badge>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-mist">{object.purpose}</p>
                  <span className="mt-auto pt-4 text-xs font-medium text-signal">
                    Open profile →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="explorer-heading" className="mt-12 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-signal/25 bg-signal/[0.045] p-5 sm:p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
              Interactive exploration
            </p>
            <h2 id="explorer-heading" className="mt-2 text-xl font-semibold tracking-[-0.02em] text-frost">
              Explore components and subsystems in 2D
            </h2>
            <p className="mt-2 text-sm leading-6 text-mist">
              The object explorer lets you switch between spacecraft, rockets, aircraft, stations
              and planetary systems, select numbered subsystem markers, read sourced specifications
              and jump from linked components to their engineering principles. It uses lightweight
              SVG schematics that work with mouse, touch, keyboard and without WebGL.
            </p>
            <Link href="/aerospace/explorer" className={buttonClasses({ size: "sm", className: "mt-4" })}>
              Open object explorer
            </Link>
          </div>

          <div className="rounded-xl border border-line/80 bg-panel/70 p-5 sm:p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
              Data standards
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-frost">
              Sources, dates and gaps are part of the record
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-mist">
              <li>Every record cites registered HTTPS sources with a retrieval date and usage note.</li>
              <li>
                Values are marked {VERIFICATION_LABEL.verified.toLowerCase()} or{" "}
                {VERIFICATION_LABEL.partial.toLowerCase()}; missing fields are shown as unavailable,
                never guessed.
              </li>
              <li>
                No licensed images or verified 3D models are bundled. Profiles show clearly labeled
                simplified 2D schematics instead of generic 3D models.
              </li>
              <li>
                Historical, operational, in-development and planned systems use separate status
                labels and filters.
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/aerospace/search?kind=object&status=planned" className={buttonClasses({ variant: "secondary", size: "sm" })}>
                View planned objects
              </Link>
              <Link href="/aerospace/search?kind=component" className={buttonClasses({ variant: "secondary", size: "sm" })}>
                Search components
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
