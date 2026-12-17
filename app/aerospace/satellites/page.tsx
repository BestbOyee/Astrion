import type { Metadata } from "next";
import Link from "next/link";
import { MISSION_PROFILES, ORBIT_REGIME_LABELS } from "@/content/missions";
import { OBJECT_BY_ID } from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { CategoryGlyph } from "@/components/aerospace/CategoryGlyph";
import {
  getLabMissionTransfer,
  missionCircularLabHref,
  missionOrbitalLabHref,
} from "@/lib/missionTransfer";

export const metadata: Metadata = {
  title: "Satellites — Aerospace",
  description:
    "Existing Discover orbital satellite profiles preserved alongside the expanded aerospace database, with links to the orbital mission explorer and full object profiles where available.",
};

export default function AerospaceSatellitesPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-dim">
          <Link href="/aerospace" className="transition-colors hover:text-signal">
            Aerospace
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist" aria-current="page">
            Satellites
          </span>
        </nav>

        <header className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <Badge tone="signal">Existing orbital profiles preserved</Badge>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
              Satellite profiles
            </h1>
            <p className="mt-4 text-base leading-7 text-mist">
              The eight curated orbital profiles from ASTRION&apos;s Discover explorer remain
              available in their original interface. Five satellite-only profiles are also included
              in unified search; ISS, Hubble and Landsat 9 additionally have full aerospace object
              profiles with expanded specifications and mission links.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/discover" className={buttonClasses({ size: "sm" })}>
              Open Discover explorer
            </Link>
            <Link href="/aerospace/search?kind=satellite" className={buttonClasses({ variant: "secondary", size: "sm" })}>
              Search satellite profiles
            </Link>
          </div>
        </header>

        <div className="mt-7 flex flex-wrap items-center gap-2 rounded-lg border border-line/70 bg-white/[0.015] p-3 text-xs leading-5 text-dim">
          <span className="font-medium text-mist">Data note:</span>
          These profiles use the original circular-orbit model and static published orbit snapshots
          from the cited sources. They are not live tracking data and do not include TLE propagation.
          Lab links copy only the displayed published values; lab outputs are recalculated by the model.
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {MISSION_PROFILES.map((profile) => {
            const object = OBJECT_BY_ID.get(profile.id);
            const labTransfer = getLabMissionTransfer(profile.id);
            return (
              <li key={profile.id}>
                <article className="flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong text-signal">
                        <CategoryGlyph kind="satellite" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                          {ORBIT_REGIME_LABELS[profile.regime]} · {profile.purpose}
                        </p>
                        <h2 className="mt-1 text-base font-medium leading-5 text-frost">
                          {profile.name}
                        </h2>
                      </div>
                    </div>
                    <Badge tone="neutral" className="shrink-0">
                      {profile.regime}
                    </Badge>
                  </div>

                  <p className="mt-3 text-xs text-dim">{profile.operator}</p>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-mist">{profile.summary}</p>

                  <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-line/60 pt-3 text-xs">
                    <div>
                      <dt className="text-dim">Published altitude</dt>
                      <dd className="mt-0.5 text-frost">{profile.altitudeKm} km</dd>
                    </div>
                    <div>
                      <dt className="text-dim">Published inclination</dt>
                      <dd className="mt-0.5 text-frost">{profile.inclinationDeg}°</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-dim">Status snapshot</dt>
                      <dd className="mt-0.5 text-mist">{profile.status}</dd>
                    </div>
                  </dl>

                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Link
                      href={missionCircularLabHref(profile.id)}
                      className="inline-flex h-8 items-center rounded-md border border-signal/35 bg-signal/[0.08] px-2.5 text-[11px] font-medium text-signal transition-colors hover:border-signal/60 hover:bg-signal/[0.14] hover:text-signal-strong"
                    >
                      Try in circular lab →
                    </Link>
                    {labTransfer ? (
                      <Link
                        href={missionOrbitalLabHref(profile.id)}
                        className="inline-flex h-8 items-center rounded-md border border-line-strong bg-white/[0.03] px-2.5 text-[11px] font-medium text-frost transition-colors hover:border-signal/45 hover:text-signal-strong"
                      >
                        Orbital lab →
                      </Link>
                    ) : null}
                    <Link
                      href={`/discover#mission-${profile.id}`}
                      className="inline-flex h-8 items-center rounded-md border border-line-strong bg-white/[0.03] px-2.5 text-[11px] font-medium text-frost transition-colors hover:border-signal/45 hover:text-signal-strong"
                    >
                      Open in Discover
                    </Link>
                    {object ? (
                      <Link
                        href={`/aerospace/objects/${object.slug}`}
                        className="inline-flex h-8 items-center rounded-md border border-signal/30 bg-signal/[0.08] px-2.5 text-[11px] font-medium text-signal-strong transition-colors hover:border-signal/60"
                      >
                        Full object profile
                      </Link>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
