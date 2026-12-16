import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AEROSPACE_COMPONENTS,
  CATEGORY_META,
  COMPONENT_BY_SLUG,
  COMPONENT_TYPE_META,
  ORGANIZATION_BY_ID,
  VERIFICATION_LABEL,
  getObjectsForComponent,
  getOrganizationName,
  getSources,
} from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";

export function generateStaticParams() {
  return AEROSPACE_COMPONENTS.map((component) => ({ slug: component.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const component = COMPONENT_BY_SLUG.get(slug);
  if (!component) return { title: "Aerospace component" };
  return {
    title: `${component.name} — ${COMPONENT_TYPE_META[component.type].label}`,
    description: component.function,
  };
}

export default async function AerospaceComponentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const component = COMPONENT_BY_SLUG.get(slug);
  if (!component) notFound();

  const typeMeta = COMPONENT_TYPE_META[component.type];
  const objects = getObjectsForComponent(component);
  const manufacturers = component.manufacturerIds
    .map((id) => ORGANIZATION_BY_ID.get(id))
    .filter((org): org is NonNullable<typeof org> => Boolean(org));
  const sources = getSources(component.sourceIds);
  const related = AEROSPACE_COMPONENTS.filter(
    (item) => item.id !== component.id && item.type === component.type,
  );

  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-10 lg:py-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/aerospace/components" className="transition-colors hover:text-signal">
            Components
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            {component.name}
          </span>
        </nav>

        <header className="mt-5 border-b border-line/70 pb-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="signal">{typeMeta.label}</Badge>
                <Badge tone={component.verification === "verified" ? "signal" : "warn"}>
                  {component.verification === "verified" ? "Verified record" : "Partial verification"}
                </Badge>
              </div>
              <div className="mt-4 flex items-start gap-3">
                <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-white/[0.02] text-signal">
                  <CategoryGlyph kind="component" className="h-6 w-6" />
                </span>
                <div>
                  <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
                    {component.name}
                  </h1>
                  {component.specs.length > 0 ? (
                    <p className="mt-2 text-sm text-dim">{typeMeta.description}</p>
                  ) : null}
                </div>
              </div>
              <p className="mt-4 text-base leading-7 text-mist">{component.function}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/aerospace/search?kind=component&category=${component.type}`}
                className={buttonClasses({ variant: "secondary", size: "sm" })}
              >
                More {typeMeta.label.toLowerCase()}
              </Link>
              <Link href="/aerospace/components" className={buttonClasses({ variant: "ghost", size: "sm" })}>
                Component database →
              </Link>
            </div>
          </div>

          <dl className="mt-6 grid gap-4 rounded-xl border border-line/80 bg-panel/70 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Component type
              </dt>
              <dd className="mt-1.5 text-sm text-frost">{typeMeta.label}</dd>
              <dd className="mt-0.5 text-[11px] leading-5 text-dim">{typeMeta.description}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Manufacturer
              </dt>
              <dd className="mt-1.5 space-y-0.5 text-sm text-frost">
                {manufacturers.length > 0
                  ? manufacturers.map((org) => (
                      <Link
                        key={org.id}
                        href={`/aerospace/organizations/${org.slug}`}
                        className="block underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal"
                      >
                        {org.name}
                      </Link>
                    ))
                  : component.manufacturerIds.map(getOrganizationName).join(", ") || "Not listed"}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Used on
              </dt>
              <dd className="mt-1.5 text-sm text-frost">
                {objects.length} linked {objects.length === 1 ? "object" : "objects"}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Record updated
              </dt>
              <dd className="mt-1.5 text-sm text-frost">{component.lastUpdated}</dd>
              <dd className="mt-1 text-[11px] leading-5 text-dim">
                {VERIFICATION_LABEL[component.verification]}
              </dd>
            </div>
          </dl>
        </header>

        <div className="mt-7 space-y-9">
          <section id="component-principle" className="scroll-mt-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                Function &amp; Operating Principle
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                01 / How it works
              </span>
            </div>
            <div className="mt-4 rounded-xl border border-line/80 bg-panel/70 p-4 sm:p-5">
              <p className="text-sm leading-7 text-mist">{component.operatingPrinciple}</p>
            </div>
          </section>

          <section id="component-specs" className="scroll-mt-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">Specifications</h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                02 / Specifications
              </span>
            </div>
            {component.specs.length > 0 ? (
              <dl className="mt-4 overflow-hidden rounded-xl border border-line/80">
                {component.specs.map((spec, index) => (
                  <div
                    key={spec.label}
                    className={`grid gap-1 px-4 py-3 text-sm sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-4 ${
                      index % 2 === 0 ? "bg-panel/70" : "bg-[#07101d]/80"
                    }`}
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
              <p className="mt-4 text-sm text-dim">
                No verified specifications are listed for this component.
              </p>
            )}
            {component.dataGaps && component.dataGaps.length > 0 ? (
              <div className="mt-3 rounded-xl border border-line/70 bg-white/[0.015] p-4">
                <p className="text-xs font-medium text-mist">Data notes and limits</p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-dim">
                  {component.dataGaps.map((gap) => (
                    <li key={gap}>{gap}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="mt-3 text-xs leading-5 text-dim">
              No verified component diagram or 3D model is bundled. This record explains the
              component with text and sourced values instead of a generic visual.
            </p>
          </section>

          <section id="component-used-on" className="scroll-mt-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                Used On Aerospace Objects
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                03 / Linked objects
              </span>
            </div>
            {objects.length > 0 ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {objects.map((object) => (
                  <li key={object.id}>
                    <Link
                      href={`/aerospace/objects/${object.slug}`}
                      className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-4 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                    >
                      <div className="flex items-start gap-2.5">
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
                      <p className="mt-2.5 text-xs text-dim">{object.subtype}</p>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-mist">
                        {object.purpose}
                      </p>
                      <span className="mt-auto pt-3 text-xs font-medium text-signal">
                        Open object profile →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-dim">
                No objects are linked to this component yet.
              </p>
            )}
          </section>

          {related.length > 0 ? (
            <section id="component-related" className="scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">
                  Related {typeMeta.label}
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                  04 / Related
                </span>
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/aerospace/components/${item.slug}`}
                      className="inline-flex rounded-full border border-line-strong bg-white/[0.02] px-3 py-1.5 text-xs text-mist transition-colors hover:border-signal/50 hover:text-signal-strong"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section id="component-references" className="scroll-mt-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">References</h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                05 / Sources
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
