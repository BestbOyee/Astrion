import type { Metadata } from "next";
import Link from "next/link";
import {
  AEROSPACE_COMPONENTS,
  COMPONENT_TYPES,
  COMPONENT_TYPE_META,
  getComponentsByType,
  getObjectsForComponent,
  getOrganizationName,
} from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";

export const metadata: Metadata = {
  title: "Component database — Aerospace",
  description:
    "Educational aerospace component database covering rocket engines, turbopumps, tanks, solar arrays, batteries, antennas, reaction wheels, star trackers, instruments, aircraft engines, landing systems, thermal protection and avionics.",
};

export default function AerospaceComponentsPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            Components
          </span>
        </nav>

        <header className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <Badge tone="signal">Component database</Badge>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
              Engineering components behind real systems
            </h1>
            <p className="mt-4 text-base leading-7 text-mist">
              {AEROSPACE_COMPONENTS.length} educational component records across{" "}
              {COMPONENT_TYPES.length} types. Each component explains its function and operating
              principle, lists verified specifications where available, and links to the objects
              that use it.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/aerospace/search?kind=component" className={buttonClasses({ size: "sm" })}>
              Search components
            </Link>
            <Link href="/aerospace/missions" className={buttonClasses({ variant: "secondary", size: "sm" })}>
              Mission database
            </Link>
          </div>
        </header>

        <nav aria-label="Component types" className="mt-6 flex flex-wrap gap-2 border-y border-line/60 py-4">
          {COMPONENT_TYPES.map((type) => (
            <a
              key={type}
              href={`#component-type-${type}`}
              className="rounded-full border border-line bg-white/[0.02] px-3 py-1.5 text-xs text-mist transition-colors hover:border-signal/45 hover:text-signal-strong"
            >
              {COMPONENT_TYPE_META[type].label} ({getComponentsByType(type).length})
            </a>
          ))}
        </nav>

        <div className="mt-9 space-y-10">
          {COMPONENT_TYPES.map((type) => {
            const components = getComponentsByType(type);
            if (components.length === 0) return null;
            return (
              <section
                key={type}
                id={`component-type-${type}`}
                className="scroll-mt-24"
                aria-labelledby={`component-heading-${type}`}
              >
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                      {COMPONENT_TYPE_META[type].label}
                    </p>
                    <h2
                      id={`component-heading-${type}`}
                      className="mt-1 text-xl font-semibold tracking-[-0.02em] text-frost"
                    >
                      {COMPONENT_TYPE_META[type].description}
                    </h2>
                  </div>
                  <span className="font-mono text-[10px] text-dim">
                    {components.length} {components.length === 1 ? "record" : "records"}
                  </span>
                </div>

                <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {components.map((component) => {
                    const objects = getObjectsForComponent(component);
                    return (
                      <li key={component.id}>
                        <Link
                          href={`/aerospace/components/${component.slug}`}
                          className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-5 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-start gap-2.5">
                              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong text-signal">
                                <CategoryGlyph kind="component" className="h-5 w-5" />
                              </span>
                              <div className="min-w-0">
                                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                                  {COMPONENT_TYPE_META[component.type].label}
                                </p>
                                <h3 className="mt-1 text-base font-medium leading-5 text-frost group-hover:text-signal-strong">
                                  {component.name}
                                </h3>
                              </div>
                            </div>
                            <Badge tone={component.verification === "verified" ? "signal" : "warn"} className="shrink-0">
                              {component.verification === "verified" ? "Verified" : "Partial"}
                            </Badge>
                          </div>
                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-mist">
                            {component.function}
                          </p>
                          <p className="mt-3 text-[11px] leading-5 text-dim">
                            Manufacturer: {component.manufacturerIds.map(getOrganizationName).join(", ")}
                          </p>
                          {objects.length > 0 ? (
                            <p className="mt-1 text-[11px] leading-5 text-dim">
                              Used on: {objects.map((object) => object.name).join(" · ")}
                            </p>
                          ) : null}
                          <span className="mt-auto pt-4 text-xs font-medium text-signal">
                            Open component →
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
