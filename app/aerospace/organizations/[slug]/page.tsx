import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CATEGORY_META,
  COMPONENT_TYPE_META,
  MISSION_CATEGORY_META,
  MISSION_STATUS_META,
  ORGANIZATIONS,
  ORGANIZATION_BY_SLUG,
  ORGANIZATION_TYPE_LABEL,
  getComponentsForOrganization,
  getMissionsForOrganization,
  getObjectsForOrganization,
  getSources,
} from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";

export function generateStaticParams() {
  return ORGANIZATIONS.map((org) => ({ slug: org.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const org = ORGANIZATION_BY_SLUG.get(slug);
  if (!org) return { title: "Aerospace organization" };
  return {
    title: `${org.name} — ${ORGANIZATION_TYPE_LABEL[org.type]}`,
    description: org.description,
  };
}

export default async function AerospaceOrganizationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const org = ORGANIZATION_BY_SLUG.get(slug);
  if (!org) notFound();

  const objects = getObjectsForOrganization(org.id);
  const missions = getMissionsForOrganization(org.id);
  const components = getComponentsForOrganization(org.id);
  const sources = getSources(org.sourceIds);

  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-10 lg:py-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/aerospace/organizations" className="transition-colors hover:text-signal">
            Organizations
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            {org.name}
          </span>
        </nav>

        <header className="mt-5 border-b border-line/70 pb-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="signal">{ORGANIZATION_TYPE_LABEL[org.type]}</Badge>
                <Badge tone="neutral">{org.country}</Badge>
              </div>
              <div className="mt-4 flex items-start gap-3">
                <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-white/[0.02] text-signal">
                  <CategoryGlyph kind="organization" className="h-6 w-6" />
                </span>
                <div>
                  <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
                    {org.name}
                  </h1>
                  {org.aliases && org.aliases.length > 0 ? (
                    <p className="mt-2 text-sm text-dim">
                      Also known as: {org.aliases.join(", ")}
                    </p>
                  ) : null}
                </div>
              </div>
              <p className="mt-4 text-base leading-7 text-mist">{org.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/aerospace/search?q=${encodeURIComponent(org.name)}`}
                className={buttonClasses({ variant: "secondary", size: "sm" })}
              >
                Search linked records
              </Link>
              <Link href="/aerospace/organizations" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                All organizations →
              </Link>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-lg border border-line/70 bg-panel/60 p-3">
              <dt className="text-dim">Linked objects</dt>
              <dd className="mt-1 text-xl font-semibold text-frost">{objects.length}</dd>
            </div>
            <div className="rounded-lg border border-line/70 bg-panel/60 p-3">
              <dt className="text-dim">Linked missions</dt>
              <dd className="mt-1 text-xl font-semibold text-frost">{missions.length}</dd>
            </div>
            <div className="rounded-lg border border-line/70 bg-panel/60 p-3">
              <dt className="text-dim">Components</dt>
              <dd className="mt-1 text-xl font-semibold text-frost">{components.length}</dd>
            </div>
            <div className="rounded-lg border border-line/70 bg-panel/60 p-3">
              <dt className="text-dim">Country / region</dt>
              <dd className="mt-1 text-sm font-medium text-frost">{org.country}</dd>
            </div>
          </dl>
        </header>

        <div className="mt-8 space-y-9">
          <section aria-labelledby="org-objects-heading">
            <div className="flex items-center justify-between gap-3">
              <h2 id="org-objects-heading" className="text-xl font-semibold tracking-[-0.02em] text-frost">
                Linked Objects
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                01 / Objects
              </span>
            </div>
            {objects.length > 0 ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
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
                            <h3 className="mt-1 text-sm font-medium leading-5 text-frost group-hover:text-signal-strong">
                              {object.name}
                            </h3>
                          </div>
                        </div>
                      </div>
                      <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-mist">
                        {object.purpose}
                      </p>
                      <span className="mt-auto pt-3 text-xs font-medium text-signal">
                        Open profile →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-dim">
                No aerospace object records are directly linked to this organization as manufacturer
                or operator.
              </p>
            )}
          </section>

          <section aria-labelledby="org-missions-heading">
            <div className="flex items-center justify-between gap-3">
              <h2 id="org-missions-heading" className="text-xl font-semibold tracking-[-0.02em] text-frost">
                Linked Missions
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                02 / Missions
              </span>
            </div>
            {missions.length > 0 ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {missions.map((mission) => (
                  <li key={mission.id}>
                    <Link
                      href={`/aerospace/missions/${mission.slug}`}
                      className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-4 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                            {MISSION_CATEGORY_META[mission.category].label}
                          </p>
                          <h3 className="mt-1 text-base font-medium text-frost group-hover:text-signal-strong">
                            {mission.name}
                          </h3>
                        </div>
                        <Badge
                          tone={
                            mission.status === "active"
                              ? "signal"
                              : mission.status === "completed"
                                ? "neutral"
                                : "warn"
                          }
                        >
                          {MISSION_STATUS_META[mission.status].label}
                        </Badge>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-mist">
                        {mission.statusDetail}
                      </p>
                      <span className="mt-auto pt-3 text-xs font-medium text-signal">
                        Open mission profile →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-dim">No mission records list this organization.</p>
            )}
          </section>

          {components.length > 0 ? (
            <section aria-labelledby="org-components-heading">
              <div className="flex items-center justify-between gap-3">
                <h2 id="org-components-heading" className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Components
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  03 / Components
                </span>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {components.map((component) => (
                  <li key={component.id}>
                    <Link
                      href={`/aerospace/components/${component.slug}`}
                      className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-4 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                        {COMPONENT_TYPE_META[component.type].label}
                      </p>
                      <h3 className="mt-1 text-sm font-medium text-frost group-hover:text-signal-strong">
                        {component.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-mist">
                        {component.function}
                      </p>
                      <span className="mt-auto pt-3 text-xs font-medium text-signal">
                        Open component →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="org-references-heading">
            <div className="flex items-center justify-between gap-3">
              <h2 id="org-references-heading" className="text-xl font-semibold tracking-[-0.02em] text-frost">
                References
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                04 / Sources
              </span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {sources.map((source) => (
                <li key={source.id} className="rounded-lg border border-line/70 bg-panel/60 px-3.5 py-3">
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
          </section>
        </div>
      </div>
    </div>
  );
}
