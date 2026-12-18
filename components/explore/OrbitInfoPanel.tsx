import Link from "next/link";
import type { ExploreSatellite } from "@/content/exploreSatellites";
import {
  getPathwayById,
  getSatelliteLearningInfo,
} from "@/content/pathways";
import {
  EARTH_MEAN_RADIUS_KM,
  EARTH_MU_KM3_S2,
} from "@/modules/orbits";
import type { SimulationTelemetry } from "@/lib/hooks/useOrbitSimulation";
import {
  formatDegrees,
  formatElapsed,
  formatFixed,
  formatLatitude,
  formatLongitude,
  formatPeriodMinutes,
} from "@/lib/format";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { ChevronDownIcon } from "@/components/ui/Icons";
import {
  getLabMissionTransfer,
  missionCircularLabHref,
  missionOrbitalLabHref,
} from "@/lib/missionTransfer";

interface OrbitInfoPanelProps {
  satellite: ExploreSatellite;
  selected: boolean;
  telemetry: SimulationTelemetry;
}

/**
 * Information panel for the active satellite (the selected one, or the
 * ASTRION-1 reference when nothing is selected). Static parameters come from
 * the validated orbit model; simulated values come from the simulation clock.
 */
export function OrbitInfoPanel({
  satellite,
  selected,
  telemetry,
}: OrbitInfoPanelProps) {
  const { orbit } = satellite;
  const learningInfo = getSatelliteLearningInfo(orbit.inclinationDeg);
  const pathway = getPathwayById(learningInfo.pathwayId);
  const orbitParameters = [
    {
      label: "Altitude",
      value: `${formatFixed(orbit.altitudeKm, 1)} km`,
    },
    {
      label: "Inclination",
      value: formatDegrees(orbit.inclinationDeg),
    },
    {
      label: "Orbital period",
      value: `${formatPeriodMinutes(orbit.periodSeconds)} min`,
    },
    {
      label: "Orbital speed",
      value: `${formatFixed(orbit.speedKmPerSecond, 2)} km/s`,
    },
    {
      label: "Orbit class",
      value: "LEO",
    },
    {
      label: "Eccentricity",
      value: "0 (circular)",
    },
  ] as const;

  return (
    <aside
      aria-label={`${satellite.name} information`}
      className={cn(
        "h-fit overflow-hidden rounded-2xl border bg-panel/80 transition-colors duration-200",
        selected ? "border-signal/40" : "border-line/80",
      )}
    >
      <div className="px-5 pb-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-dim">
            Satellite
          </p>
          <Badge tone={selected ? "signal" : "neutral"}>
            {selected ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-signal"
                />
                Selected
              </>
            ) : (
              "Default view"
            )}
          </Badge>
        </div>

        <h2 className="mt-3.5 flex items-center gap-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: satellite.color }}
          />
          {satellite.name}
        </h2>
        <p className="mt-1 text-sm text-mist">{satellite.role}</p>
        <p className="mt-3 text-sm leading-6 text-mist">{satellite.summary}</p>
        <div className="mt-4 border-t border-line/60 pt-3">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-dim">
            Learning connections
          </p>
          <div className="mt-2 flex flex-col gap-1.5 text-xs leading-5">
            {satellite.missionProfileId ? (
              <>
                <Link
                  href={`/discover#mission-${satellite.missionProfileId}`}
                  className="self-start rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
                >
                  View the published mission profile in Discover
                </Link>
                <Link
                  href={missionCircularLabHref(satellite.missionProfileId)}
                  className="self-start rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
                >
                  Run this orbit in the circular lab →
                </Link>
                {getLabMissionTransfer(satellite.missionProfileId) ? (
                  <Link
                    href={missionOrbitalLabHref(satellite.missionProfileId)}
                    className="self-start rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
                  >
                    Test eccentricity in the orbital mechanics lab →
                  </Link>
                ) : null}
              </>
            ) : null}
            <Link
              href={learningInfo.lessonHref}
              className="self-start rounded-sm font-medium text-mist transition-colors hover:text-frost"
            >
              {learningInfo.lessonLabel} →
            </Link>
            {pathway ? (
              <Link
                href={`/learn/pathways/${pathway.slug}`}
                className="self-start rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
              >
                Guided pathway: {pathway.title} →
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 border-y border-line/70 px-5 py-4">
        {orbitParameters.map((parameter) => (
          <div key={parameter.label}>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              {parameter.label}
            </dt>
            <dd className="mt-1 font-mono text-[13px] text-frost sm:text-sm">
              {parameter.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="px-5 py-4">
        <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-dim">
          Simulated state
        </h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3.5">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Sim elapsed
            </dt>
            <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
              T+ {formatElapsed(telemetry.elapsedSeconds)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Completed orbits
            </dt>
            <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
              {telemetry.orbitCount}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Sub-satellite latitude
            </dt>
            <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
              {formatLatitude(telemetry.latitudeDeg)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Sub-satellite longitude
            </dt>
            <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
              {formatLongitude(telemetry.longitudeDeg)}
            </dd>
          </div>
        </dl>
        <p className="mt-3.5 text-[11px] leading-5 text-dim">
          Latitude and longitude use a spherical Earth and a simulation epoch.
          They are not predicted coordinates for a real satellite.
        </p>
      </div>

      <details id="model" className="group scroll-mt-24 border-t border-line/70">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-[13px] font-medium text-frost transition-colors hover:bg-white/[0.025]">
          Scientific model and assumptions
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-4 border-t border-line/60 px-5 py-4 text-xs leading-5 text-mist">
          <p>
            This viewport uses a simplified two-body model: each satellite is
            in a circular orbit around a spherical Earth. The same model drives
            the 3D view, the 2D fallback, and every readout.
          </p>

          <div className="space-y-1 surface-inset p-3 font-mono text-[11px] leading-5 text-mist">
            <p>r = R⊕ + h</p>
            <p>T = 2π √(r³ / μ)</p>
            <p>v = √(μ / r)</p>
          </div>

          <p className="font-mono text-[11px] leading-5 text-dim">
            μ = {EARTH_MU_KM3_S2} km³/s² · R⊕ ={" "}
            {EARTH_MEAN_RADIUS_KM.toFixed(1)} km · ω⊕ = 7.2921159 × 10⁻⁵ rad/s
          </p>

          <ul className="list-disc space-y-1.5 pl-4 marker:text-dim">
            <li>Earth is treated as a sphere; oblateness (J2) is ignored.</li>
            <li>
              Drag, solar radiation pressure, third-body gravity, and thrust
              are ignored.
            </li>
            <li>
              Earth rotates at a constant sidereal rate with no axial tilt.
            </li>
            <li>
              Latitude and longitude omit the epoch offset (GMST), so they are
              relative to the simulation epoch.
            </li>
            <li>
              For real missions, altitude and inclination come from the
              published Discover profiles. RAAN and starting position are
              illustrative phases chosen for this scene. Positions are not
              live tracking data.
            </li>
            <li>The satellites and orbit spacing are not to scale with Earth.</li>
          </ul>
        </div>
      </details>
    </aside>
  );
}
