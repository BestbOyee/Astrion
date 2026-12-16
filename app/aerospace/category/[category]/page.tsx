import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AEROSPACE_CATEGORIES,
  CATEGORY_META,
  STATUS_META,
  VERIFICATION_LABEL,
  getObjectsByCategory,
  type AerospaceCategory,
} from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";

const CATEGORY_TECHNICAL_FIELDS: Record<AerospaceCategory, string> = {
  spacecraft:
    "Crew capacity, dry mass, dimensions, power generation, communications, propulsion and mission duration",
  "launch-vehicle":
    "Height, diameter, number of stages, payload capacity, propulsion type and reusability",
  aircraft:
    "Wingspan, length, maximum speed, service ceiling, range and engine configuration",
  station: "Orbit, crew capacity, pressurized volume and station mass",
  "planetary-system":
    "Destination, landing location, mass, dimensions, power source and scientific instruments",
};

const STATUS_FILTERS = ["operational", "in-development", "planned", "historical"] as const;

function parseCategory(value: string): AerospaceCategory | undefined {
  return AEROSPACE_CATEGORIES.find((category) => category === value);
}

export function generateStaticParams() {
  return AEROSPACE_CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const valid = parseCategory(category);
  if (!valid) return { title: "Aerospace category" };
  const meta = CATEGORY_META[valid];
  return {
    title: `${meta.label} — Aerospace`,
    description: `${meta.description} Sourced records with technical specifications, verification notes and links to missions and components.`,
  };
}

export default async function AerospaceCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: rawCategory } = await params;
  const category = parseCategory(rawCategory);
  if (!category) notFound();

  const meta = CATEGORY_META[category];
  const objects = getObjectsByCategory(category);
  const verifiedCount = objects.filter((object) => object.verification === "verified").length;

  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            {meta.label}
          </span>
        </nav>

        <header className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="signal">Object catalog</Badge>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                {objects.length} objects · {verifiedCount} verified records
              </span>
            </div>
            <div className="mt-4 flex items-start gap-3">
              <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-white/[0.02] text-signal">
                <CategoryGlyph kind={category} className="h-6 w-6" />
              </span>
              <div>
                <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
                  {meta.label}
                </h1>
                <p className="mt-3 text-base leading-7 text-mist">{meta.description}</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-dim">
              Category-specific fields: {CATEGORY_TECHNICAL_FIELDS[category]}.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/aerospace/search?kind=object&category=${category}`}
              className={buttonClasses({ size: "sm" })}
            >
              Search this category
            </Link>
            <Link href="/aerospace/explorer" className={buttonClasses({ variant: "secondary", size: "sm" })}>
              Open explorer
            </Link>
          </div>
        </header>

        <div className="mt-6 flex flex-wrap gap-2 border-y border-line/60 py-4" aria-label="Other object categories">
          {AEROSPACE_CATEGORIES.filter((item) => item !== category).map((item) => (
            <Link
              key={item}
              href={`/aerospace/category/${item}`}
              className="rounded-full border border-line bg-white/[0.02] px-3 py-1.5 text-xs text-mist transition-colors hover:border-signal/45 hover:text-signal-strong"
            >
              {CATEGORY_META[item].label}
            </Link>
          ))}
          <span className="ml-auto flex flex-wrap items-center gap-1.5 text-[11px] text-dim">
            <span>Quick status view:</span>
            {STATUS_FILTERS.map((status) => (
              <Link
                key={status}
                href={`/aerospace/search?kind=object&category=${category}&status=${status}`}
                className="rounded-full border border-line px-2 py-0.5 text-[10px] text-mist transition-colors hover:border-signal/45 hover:text-signal-strong"
              >
                {STATUS_META[status].label}
              </Link>
            ))}
          </span>
        </div>

        <ul className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {objects.map((object) => (
            <li key={object.id}>
              <Link
                href={`/aerospace/objects/${object.slug}`}
                className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-5 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                      {object.subtype}
                    </p>
                    <h2 className="mt-1 text-lg font-medium leading-6 tracking-[-0.01em] text-frost group-hover:text-signal-strong">
                      {object.name}
                    </h2>
                  </div>
                  <Badge
                    tone={
                      object.status === "operational"
                        ? "signal"
                        : object.status === "historical"
                          ? "neutral"
                          : "warn"
                    }
                    className="shrink-0"
                  >
                    {STATUS_META[object.status].label}
                  </Badge>
                </div>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-mist">{object.purpose}</p>

                <dl className="mt-4 space-y-1.5 border-t border-line/60 pt-3 text-xs">
                  <div>
                    <dt className="inline text-dim">First flight / launch: </dt>
                    <dd className="inline text-frost">{object.firstFlightOrLaunch}</dd>
                  </div>
                  <div>
                    <dt className="inline text-dim">Data status: </dt>
                    <dd className="inline text-mist">{VERIFICATION_LABEL[object.verification]}</dd>
                  </div>
                </dl>

                <span className="mt-auto pt-4 text-xs font-medium text-signal">
                  Open profile →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
