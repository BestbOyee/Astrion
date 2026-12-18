import Link from "next/link";
import {
  CATEGORY_META,
  MISSION_CATEGORY_META,
  MISSION_STATUS_META,
  STATUS_META,
  VERIFICATION_LABEL,
  getCategorySpecs,
  getComponentsForObject,
  getCountriesForObject,
  getMissionsForObject,
  getOrganizationsForObject,
  getRelatedObjects,
  getSources,
  getUnavailableFields,
  type AerospaceObject,
} from "@/content/aerospace";
import {
  getPathwayById,
  getSatelliteLearningInfo,
} from "@/content/pathways";
import { Badge } from "@/components/ui/Badge";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import {
  getCircularMissionTransfer,
  getLabMissionTransfer,
  getMissionProfileById,
  missionCircularLabHref,
  missionDiscoverHref,
  missionOrbitalLabHref,
} from "@/lib/missionTransfer";
import { CategoryGlyph } from "./CategoryGlyph";
import { SchematicDiagram } from "./SchematicDiagram";

const SECTION_LINKS = [
  { id: "profile-overview", label: "Overview" },
  { id: "profile-specifications", label: "Technical specs" },
  { id: "profile-systems", label: "Engineering systems" },
  { id: "profile-history", label: "Mission history" },
  { id: "profile-references", label: "References" },
] as const;

function statusTone(status: AerospaceObject["status"]) {
  if (status === "operational") return "signal" as const;
  if (status === "historical") return "neutral" as const;
  return "warn" as const;
}

export function ObjectProfile({ object }: { object: AerospaceObject }) {
  const category = CATEGORY_META[object.category];
  const status = STATUS_META[object.status];
  const organizations = getOrganizationsForObject(object);
  const countries = getCountriesForObject(object);
  const missions = getMissionsForObject(object.id);
  const components = getComponentsForObject(object.id);
  const specs = getCategorySpecs(object);
  const unavailable = getUnavailableFields(object);
  const sources = getSources(object.sourceIds);
  const related = getRelatedObjects(object, 6);
  const datasets = [
    ...new Map(
      missions
        .flatMap((mission) => mission.datasets ?? [])
        .map((dataset) => [dataset.url, dataset] as const),
    ).values(),
  ];
  const missionProfile = getMissionProfileById(object.id);
  const circularTransfer = missionProfile
    ? getCircularMissionTransfer(missionProfile.id)
    : null;
  const labTransfer = missionProfile
    ? getLabMissionTransfer(missionProfile.id)
    : null;
  const learningInfo = missionProfile
    ? getSatelliteLearningInfo(missionProfile.inclinationDeg)
    : null;
  const pathway = learningInfo
    ? getPathwayById(learningInfo.pathwayId)
    : undefined;

  return (
    <div className="page-glow border-b border-line/60">
      <div className="page-shell">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/aerospace/category/${object.category}`}
            className="transition-colors hover:text-signal"
          >
            {category.label}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            {object.name}
          </span>
        </nav>

        <header className="mt-5 flex flex-col gap-5 border-b border-line/70 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="signal">{category.label}</Badge>
              <Badge tone={statusTone(object.status)}>{status.label}</Badge>
              <Badge tone={object.verification === "verified" ? "signal" : "warn"}>
                {object.verification === "verified" ? "Verified record" : "Partial verification"}
              </Badge>
            </div>
            <h1 className="mt-4 page-title">
              {object.name}
            </h1>
            {object.alternateNames.length > 0 ? (
              <p className="mt-2 text-sm text-dim">
                Also known as: {object.alternateNames.join(", ")}
              </p>
            ) : null}
            <p className="page-lede">{object.purpose}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/aerospace/search?kind=object&category=${object.category}`}
              className="inline-flex h-9 items-center rounded-lg border border-line-strong bg-white/[0.03] px-3.5 text-xs font-medium text-frost transition-colors hover:border-signal/45 hover:text-signal-strong"
            >
              More in {category.label}
            </Link>
            <Link
              href="/aerospace/explorer"
              className="inline-flex h-9 items-center rounded-lg border border-line-strong bg-white/[0.03] px-3.5 text-xs font-medium text-frost transition-colors hover:border-signal/45 hover:text-signal-strong"
            >
              Open object explorer
            </Link>
          </div>
        </header>

        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-10">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-label="Profile sections" className="flex flex-wrap gap-2 lg:flex-col">
              {SECTION_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className="rounded-lg border border-line/70 bg-white/[0.015] px-3 py-1.5 text-xs text-mist transition-colors hover:border-signal/40 hover:text-signal-strong lg:border-transparent lg:bg-transparent lg:px-0 lg:py-0.5 lg:hover:border-transparent"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-4 hidden rounded-lg border border-line/70 bg-white/[0.015] p-3 text-[11px] leading-5 text-dim lg:block">
              <p>
                <span className="text-mist">Last updated:</span> {object.lastUpdated}
              </p>
              <p className="mt-1">
                <span className="text-mist">Data status:</span> {VERIFICATION_LABEL[object.verification]}
              </p>
              <p className="mt-1">
                <span className="text-mist">Visual asset:</span> 2D schematic only; no verified 3D
                model.
              </p>
            </div>
          </aside>

          <div className="min-w-0 space-y-9">
            <section id="profile-overview" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">Overview</h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
                  01 / Overview
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
                <SchematicDiagram
                  title={object.name}
                  categoryLabel={category.label}
                  diagramKind={object.diagramKind}
                  systems={object.engineeringSystems}
                  visualNote="Simplified schematic: not an engineering drawing or scale model. No verified 3D model or licensed photograph is bundled for this object."
                />

                <div className="space-y-4">
                  <div className="surface-card p-4 sm:p-5">
                    <p className="text-sm leading-6 text-mist">{object.description}</p>
                    <p className="mt-3 border-t border-line/60 pt-3 text-sm leading-6 text-mist">
                      <span className="font-medium text-frost">Current status: </span>
                      {object.statusDetail}
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 gap-x-5 gap-y-3 surface-card p-4 text-xs sm:grid-cols-2 sm:p-5">
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        Category
                      </dt>
                      <dd className="mt-1 text-frost">{category.label}</dd>
                      <dd className="text-dim">{object.subtype}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        First flight / launch
                      </dt>
                      <dd className="mt-1 text-frost">{object.firstFlightOrLaunch}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        Manufacturer
                      </dt>
                      <dd className="mt-1 space-y-0.5 text-frost">
                        {organizations
                          .filter((org) => object.manufacturerIds.includes(org.id))
                          .map((org) => (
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
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        Operator
                      </dt>
                      <dd className="mt-1 space-y-0.5 text-frost">
                        {organizations
                          .filter((org) => object.operatorIds.includes(org.id))
                          .map((org) => (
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
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        Country / organization
                      </dt>
                      <dd className="mt-1 text-frost">{countries.join(" · ")}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        Operating environment
                      </dt>
                      <dd className="mt-1 text-frost">{object.operatingEnvironment}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {missionProfile && circularTransfer ? (
                <aside
                  aria-labelledby="profile-experiment-heading"
                  className="mt-4 rounded-xl border border-signal/25 bg-signal/[0.045] p-4 sm:p-5"
                >
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal">
                    Take this further
                  </p>
                  <h3
                    id="profile-experiment-heading"
                    className="mt-1.5 text-base font-medium text-frost"
                  >
                    Test this published orbit in the lab
                  </h3>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-mist">
                    The Discover profile lists a published altitude of{" "}
                    {missionProfile.altitudeKm.toLocaleString("en-US")} km and
                    an inclination of {missionProfile.inclinationDeg}°. A lab
                    link loads those inputs for you, then recalculates every
                    output with its own model. The profile stays a static
                    snapshot, not live tracking data.
                  </p>
                  {labTransfer ? (
                    <p className="mt-1.5 max-w-3xl text-xs leading-5 text-dim">
                      The orbital mechanics lab uses the altitude as a circular
                      orbit (e = 0) and does not take inclination; the circular
                      lab includes both published values.
                    </p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={missionCircularLabHref(missionProfile.id)}
                      className="inline-flex h-9 items-center rounded-lg border border-signal/40 bg-signal/[0.10] px-3.5 text-xs font-medium text-signal transition-colors hover:border-signal/65 hover:bg-signal/[0.16] hover:text-signal-strong"
                    >
                      Try in circular lab →
                    </Link>
                    {labTransfer ? (
                      <Link
                        href={missionOrbitalLabHref(missionProfile.id)}
                        className="inline-flex h-9 items-center rounded-lg border border-line-strong bg-white/[0.03] px-3.5 text-xs font-medium text-frost transition-colors hover:border-signal/45 hover:text-signal-strong"
                      >
                        Try in orbital mechanics lab →
                      </Link>
                    ) : null}
                    <Link
                      href={missionDiscoverHref(missionProfile.id)}
                      className="inline-flex h-9 items-center rounded-lg border border-line-strong bg-white/[0.03] px-3.5 text-xs font-medium text-frost transition-colors hover:border-signal/45 hover:text-signal-strong"
                    >
                      Read the Discover profile
                    </Link>
                    {pathway ? (
                      <Link
                        href={`/learn/pathways/${pathway.slug}`}
                        className="inline-flex h-9 items-center rounded-lg border border-signal/35 bg-signal/[0.08] px-3.5 text-xs font-medium text-signal transition-colors hover:border-signal/60 hover:text-signal-strong"
                      >
                        Follow the {pathway.title} pathway →
                      </Link>
                    ) : null}
                  </div>
                </aside>
              ) : null}
            </section>

            <section id="profile-specifications" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Technical Specifications
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
                  02 / Specifications
                </span>
              </div>

              {specs.length > 0 ? (
                <dl className="mt-4 overflow-hidden rounded-xl border border-line/80">
                  {specs.map((spec, index) => (
                    <div
                      key={spec.label}
                      className={`grid grid-cols-1 gap-1 px-4 py-3 text-sm sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-4 ${ index % 2 === 0 ? "bg-panel/70" : "bg-navy/80" }`}
                    >
                      <dt className="font-medium text-mist">{spec.label}</dt>
                      <dd className="text-frost">
                        {spec.value}
                        {spec.note ? (
                          <span className="mt-1 block text-xs leading-5 text-dim">{spec.note}</span>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 surface-card p-4 text-sm text-mist">
                  No verified technical specifications are available for this record.
                </p>
              )}

              {unavailable.length > 0 ? (
                <div className="mt-4 rounded-xl border border-warning/25 bg-warning/[0.05] p-4">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-warning">
                    Not verified in cited sources
                  </p>
                  <p className="mt-1.5 text-sm leading-6 text-mist">
                    {unavailable.join(", ")}. These fields are shown as unavailable rather than
                    estimated.
                  </p>
                </div>
              ) : null}

              {object.dataGaps.length > 0 ? (
                <div className="mt-3 rounded-xl border border-line/70 bg-white/[0.015] p-4">
                  <p className="text-xs font-medium text-mist">Data notes and limits</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-dim">
                    {object.dataGaps.map((gap) => (
                      <li key={gap}>{gap}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            <section id="profile-systems" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Engineering Systems
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
                  03 / Systems
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {object.engineeringSystems.map((system, index) => (
                  <div
                    key={system.label}
                    className="surface-card p-4"
                  >
                    <p className="font-mono text-[11px] text-dim">{String(index + 1).padStart(2, "0")}</p>
                    <h3 className="mt-1 text-sm font-medium text-frost">{system.label}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-mist">{system.summary}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
                  Linked component records
                </p>
                {components.length > 0 ? (
                  <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {components.map((component) => (
                      <li key={component.id}>
                        <Link
                          href={`/aerospace/components/${component.slug}`}
                          className="group flex h-full flex-col rounded-lg border border-line/80 bg-white/[0.02] p-3.5 transition-colors hover:border-signal/45 hover:bg-signal/[0.04]"
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-frost group-hover:text-signal-strong">
                              {component.name}
                            </span>
                            <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-dim group-hover:text-signal" />
                          </span>
                          <span className="mt-1 text-xs leading-5 text-mist">{component.function}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-dim">
                    No component-level records are linked to this object in Phase 3. The subsystem
                    notes above describe its architecture at a higher level.
                  </p>
                )}
              </div>
            </section>

            <section id="profile-history" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Mission History
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
                  04 / Missions
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {missions.map((mission) => (
                  <Link
                    key={mission.id}
                    href={`/aerospace/missions/${mission.slug}`}
                    className="group block surface-card p-4 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                          {MISSION_CATEGORY_META[mission.category].label}
                        </p>
                        <h3 className="mt-1 text-base font-medium text-frost group-hover:text-signal-strong">
                          {mission.name}
                        </h3>
                      </div>
                      <Badge tone={mission.status === "active" ? "signal" : mission.status === "completed" ? "neutral" : "warn"}>
                        {MISSION_STATUS_META[mission.status].label}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-mist">{mission.statusDetail}</p>
                    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs">
                      <div>
                        <dt className="inline text-dim">Launch: </dt>
                        <dd className="inline text-frost">{mission.launchDate}</dd>
                      </div>
                      <div>
                        <dt className="inline text-dim">Outcome: </dt>
                        <dd className="inline text-mist">{mission.results}</dd>
                      </div>
                    </dl>
                    <span className="mt-3 inline-block text-xs font-medium text-signal group-hover:text-signal-strong">
                      View mission profile →
                    </span>
                  </Link>
                ))}
              </div>

              {related.length > 0 ? (
                <div className="mt-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
                    Related objects
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {related.map((other) => (
                      <li key={other.id}>
                        <Link
                          href={`/aerospace/objects/${other.slug}`}
                          className="group flex items-center gap-3 rounded-lg border border-line/80 bg-white/[0.02] p-3 transition-colors hover:border-signal/45 hover:bg-signal/[0.04]"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong text-signal">
                            <CategoryGlyph kind={other.category} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-frost group-hover:text-signal-strong">
                              {other.name}
                            </span>
                            <span className="block truncate text-[11px] text-dim">
                              {CATEGORY_META[other.category].label} · {other.subtype}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            <section id="profile-references" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">References</h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
                  05 / Sources
                </span>
              </div>

              <ul className="mt-4 space-y-2.5">
                {sources.map((source) => (
                  <li
                    key={source.id}
                    className="surface-inset px-3.5 py-3"
                  >
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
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

              {datasets.length > 0 ? (
                <div className="mt-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
                    Related datasets
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {datasets.map((dataset) => (
                      <li key={dataset.url} className="text-sm">
                        <a
                          href={dataset.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-frost underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                        >
                          {dataset.name}
                          <ArrowUpRightIcon className="h-3.5 w-3.5" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        {dataset.note ? (
                          <span className="block text-xs text-dim">{dataset.note}</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-4 rounded-lg border border-line/70 bg-white/[0.015] p-3.5 text-xs leading-5 text-dim">
                <p>
                  <span className="text-mist">Verification: </span>
                  {VERIFICATION_LABEL[object.verification]}. Retrieved {object.lastUpdated}. Values
                  are paraphrased from the cited pages; no images, media or documents are copied
                  into ASTRION.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
