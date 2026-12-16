import type { Metadata } from "next";
import Link from "next/link";
import {
  ORGANIZATIONS,
  ORGANIZATION_TYPE_LABEL,
  getComponentsForOrganization,
  getMissionsForOrganization,
  getObjectsForOrganization,
} from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";

export const metadata: Metadata = {
  title: "Organizations — Aerospace",
  description:
    "Aerospace agencies, manufacturers, operators and research organizations linked to objects, missions and components in the ASTRION database.",
};

const ORG_TYPES = ["government-agency", "manufacturer", "operator", "research"] as const;

export default function AerospaceOrganizationsPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            Organizations
          </span>
        </nav>

        <header className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <Badge tone="signal">Organization records</Badge>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
              Agencies, manufacturers and operators
            </h1>
            <p className="mt-4 text-base leading-7 text-mist">
              {ORGANIZATIONS.length} organizations connect objects, missions and components. Select
              a record to see every linked object, mission and component in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/aerospace/search?kind=organization" className={buttonClasses({ size: "sm" })}>
              Search organizations
            </Link>
          </div>
        </header>

        <div className="mt-9 space-y-10">
          {ORG_TYPES.map((type) => {
            const orgs = ORGANIZATIONS.filter((org) => org.type === type);
            return (
              <section key={type} aria-labelledby={`org-type-${type}`}>
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                      {ORGANIZATION_TYPE_LABEL[type]}
                    </p>
                    <h2
                      id={`org-type-${type}`}
                      className="mt-1 text-xl font-semibold tracking-[-0.02em] text-frost"
                    >
                      {orgs.length} {orgs.length === 1 ? "organization" : "organizations"}
                    </h2>
                  </div>
                </div>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {orgs.map((org) => {
                    const objects = getObjectsForOrganization(org.id);
                    const missions = getMissionsForOrganization(org.id);
                    const components = getComponentsForOrganization(org.id);
                    return (
                      <li key={org.id}>
                        <Link
                          href={`/aerospace/organizations/${org.slug}`}
                          className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-5 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-start gap-2.5">
                              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong text-signal">
                                <CategoryGlyph kind="organization" className="h-5 w-5" />
                              </span>
                              <div className="min-w-0">
                                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                                  {org.country}
                                </p>
                                <h3 className="mt-1 text-base font-medium leading-5 text-frost group-hover:text-signal-strong">
                                  {org.name}
                                </h3>
                              </div>
                            </div>
                          </div>
                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-mist">
                            {org.description}
                          </p>
                          <p className="mt-3 text-[11px] leading-5 text-dim">
                            {objects.length} objects · {missions.length} missions · {components.length}{" "}
                            components
                          </p>
                          <span className="mt-auto pt-4 text-xs font-medium text-signal">
                            Open organization →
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
