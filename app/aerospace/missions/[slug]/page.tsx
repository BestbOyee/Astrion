import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CATEGORY_META,
  MISSION_BY_SLUG,
  MISSION_CATEGORY_META,
  MISSION_STATUS_META,
  MISSIONS,
  ORGANIZATION_BY_ID,
  VERIFICATION_LABEL,
  getObjectsForMission,
  getSources,
  type AerospaceMission,
} from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";

export function generateStaticParams() {
  return MISSIONS.map((mission) => ({ slug: mission.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const mission = MISSION_BY_SLUG.get(slug);
  if (!mission) return { title: "Mission profile" };
  return {
    title: `${mission.name} — Mission profile`,
    description: mission.statusDetail,
  };
}

function statusTone(mission: AerospaceMission) {
  if (mission.status === "active") return "signal" as const;
  if (mission.status === "completed") return "neutral" as const;
  return "warn" as const;
}

export default async function AerospaceMissionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mission = MISSION_BY_SLUG.get(slug);
  if (!mission) notFound();

  const category = MISSION_CATEGORY_META[mission.category];
  const objects = getObjectsForMission(mission);
  const organizations = mission.organizationIds
    .map((id) => ORGANIZATION_BY_ID.get(id))
    .filter((org): org is NonNullable<typeof org> => Boolean(org));
  const sources = getSources(mission.sourceIds);
  const relatedMissions = MISSIONS.filter(
    (item) =>
      item.id !== mission.id &&
      (item.category === mission.category ||
        item.objectIds.some((objectId) => mission.objectIds.includes(objectId))),
  ).slice(0, 4);

  const navItems = [
    { href: "#mission-overview", label: "Overview" },
    { href: "#mission-objects", label: "Spacecraft & vehicles" },
    { href: "#mission-instruments", label: "Instruments" },
    { href: "#mission-milestones", label: "Milestones" },
    { href: "#mission-results", label: "Results & data" },
    { href: "#mission-references", label: "References" },
  ];

  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-10 lg:py-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/aerospace/missions" className="transition-colors hover:text-signal">
            Missions
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            {mission.name}
          </span>
        </nav>

        <header className="mt-5 border-b border-line/70 pb-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="signal">{category.label}</Badge>
                <Badge tone={statusTone(mission)}>{MISSION_STATUS_META[mission.status].label}</Badge>
                <Badge tone={mission.verification === "verified" ? "signal" : "warn"}>
                  {mission.verification === "verified" ? "Verified record" : "Partial verification"}
                </Badge>
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.6rem]">
                {mission.name}
              </h1>
              {mission.alternateNames && mission.alternateNames.length > 0 ? (
                <p className="mt-2 text-sm text-dim">
                  Also known as: {mission.alternateNames.join(", ")}
                </p>
              ) : null}
              <p className="mt-4 text-base leading-7 text-mist">{mission.statusDetail}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/aerospace/search?kind=mission&category=${mission.category}`}
                className={buttonClasses({ variant: "secondary", size: "sm" })}
              >
                More in {category.label}
              </Link>
              <Link href="/aerospace/missions" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                All missions →
              </Link>
            </div>
          </div>

          <dl className="mt-6 grid gap-4 rounded-xl border border-line/80 bg-panel/70 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Responsible organizations
              </dt>
              <dd className="mt-1.5 space-y-0.5 text-sm text-frost">
                {organizations.map((org) => (
                  <Link
                    key={org.id}
                    href={`/aerospace/organizations/${org.slug}`}
                    className="block underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                  >
                    {org.name}
                  </Link>
                ))}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Launch / first flight
              </dt>
              <dd className="mt-1.5 text-sm text-frost">{mission.launchDate}</dd>
              <dt className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Duration
              </dt>
              <dd className="mt-1 text-sm text-frost">{mission.duration}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Destination
              </dt>
              <dd className="mt-1.5 text-sm text-frost">{mission.destination}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Record updated
              </dt>
              <dd className="mt-1.5 text-sm text-frost">{mission.lastUpdated}</dd>
              <dd className="mt-1 text-[11px] leading-5 text-dim">
                {VERIFICATION_LABEL[mission.verification]}
              </dd>
            </div>
          </dl>
        </header>

        <div className="mt-7 grid gap-8 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-10">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-label="Mission profile sections" className="flex flex-wrap gap-2 lg:flex-col">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-md border border-line/70 bg-white/[0.015] px-3 py-1.5 text-xs text-mist transition-colors hover:border-signal/40 hover:text-signal-strong lg:border-transparent lg:bg-transparent lg:px-0 lg:py-0.5 lg:hover:border-transparent"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </aside>

          <div className="min-w-0 space-y-9">
            <section id="mission-overview" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">Overview</h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  01 / Overview
                </span>
              </div>
              <div className="mt-4 rounded-xl border border-line/80 bg-panel/70 p-4 sm:p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                  Mission objectives
                </p>
                <ul className="mt-3 space-y-2.5">
                  {mission.objectives.map((objective) => (
                    <li key={objective} className="flex gap-3 text-sm leading-6 text-mist">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section id="mission-objects" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Spacecraft &amp; Vehicles
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  02 / Linked objects
                </span>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {objects.map((object) => (
                  <li key={object.id}>
                    <Link
                      href={`/aerospace/objects/${object.slug}`}
                      className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-4 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong text-signal">
                            <CategoryGlyph kind={object.category} className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                              {CATEGORY_META[object.category].label}
                            </p>
                            <h3 className="mt-1 text-base font-medium leading-5 text-frost group-hover:text-signal-strong">
                              {object.name}
                            </h3>
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-dim">{object.subtype}</p>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-mist">
                        {object.purpose}
                      </p>
                      <span className="mt-auto pt-3 text-xs font-medium text-signal">
                        Open object profile →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section id="mission-instruments" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Scientific Instruments
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  03 / Instruments
                </span>
              </div>
              {mission.instruments.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {mission.instruments.map((instrument) => (
                    <li
                      key={instrument}
                      className="rounded-full border border-line-strong bg-white/[0.02] px-3 py-1.5 text-xs text-mist"
                    >
                      {instrument}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-dim">
                  No dedicated instruments are listed in the cited sources for this mission.
                </p>
              )}
            </section>

            <section id="mission-milestones" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Major Milestones
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  04 / Timeline
                </span>
              </div>
              <ol className="mt-4 space-y-0 border-l border-line-strong/70 pl-5">
                {mission.milestones.map((milestone, index) => (
                  <li key={`${milestone.date}-${milestone.title}`} className="relative pb-5 last:pb-0">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full border border-signal bg-abyss"
                    />
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                      {String(index + 1).padStart(2, "0")} · {milestone.date}
                    </p>
                    <h3 className="mt-1 text-sm font-medium text-frost">{milestone.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-mist">{milestone.detail}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="mission-results" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Mission Results &amp; Datasets
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  05 / Results
                </span>
              </div>
              <div className="mt-4 rounded-xl border border-line/80 bg-panel/70 p-4 sm:p-5">
                <p className="text-sm leading-6 text-mist">{mission.results}</p>
                {mission.dataGaps && mission.dataGaps.length > 0 ? (
                  <div className="mt-4 border-t border-line/60 pt-3">
                    <p className="text-xs font-medium text-mist">Data notes and limits</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-dim">
                      {mission.dataGaps.map((gap) => (
                        <li key={gap}>{gap}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              {mission.datasets && mission.datasets.length > 0 ? (
                <div className="mt-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                    Associated datasets
                  </p>
                  <ul className="mt-2 space-y-2">
                    {mission.datasets.map((dataset) => (
                      <li key={dataset.url} className="text-sm">
                        <a
                          href={dataset.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-frost underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                        >
                          {dataset.name}
                          <ArrowUpRightIcon className="h-3.5 w-3.5" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        {dataset.note ? (
                          <span className="mt-0.5 block text-xs text-dim">{dataset.note}</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-3 text-xs text-dim">
                  No specific public dataset link is attached to this mission record.
                </p>
              )}

              {relatedMissions.length > 0 ? (
                <div className="mt-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                    Related missions
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {relatedMissions.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/aerospace/missions/${item.slug}`}
                          className="inline-flex rounded-full border border-line-strong bg-white/[0.02] px-2.5 py-1 text-[11px] text-mist transition-colors hover:border-signal/50 hover:text-signal-strong"
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            <section id="mission-references" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">References</h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  06 / Sources
                </span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {sources.map((source) => (
                  <li
                    key={source.id}
                    className="rounded-lg border border-line/70 bg-panel/60 px-3.5 py-3"
                  >
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-start gap-1.5 text-sm font-medium text-frost transition-colors hover:text-signal"
                    >
                      <span>{source.title}</span>
                      <ArrowUpRightIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-dim group-hover:text-signal" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                    <p className="mt-1 text-xs text-dim">
                      {source.publisher} · Retrieved {source.accessed}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-dim">{source.usage}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-5 text-dim">
                Also linked from {objects.length} object {objects.length === 1 ? "profile" : "profiles"}.
                {objects[0] ? (
                  <>
                    {" "}
                    Start with{" "}
                    <Link
                      href={`/aerospace/objects/${objects[0].slug}`}
                      className="text-signal underline decoration-signal/40 underline-offset-4 hover:text-signal-strong"
                    >
                      {objects[0].name}
                    </Link>
                    .
                  </>
                ) : null}
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
