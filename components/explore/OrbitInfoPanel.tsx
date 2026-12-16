import { REFERENCE_MISSION, REFERENCE_ORBIT } from "@/content/referenceMission";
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

interface OrbitInfoPanelProps {
  selected: boolean;
  telemetry: SimulationTelemetry;
}

const ORBIT_PARAMETERS = [
  {
    label: "Altitude",
    value: `${formatFixed(REFERENCE_ORBIT.altitudeKm, 1)} km`,
  },
  {
    label: "Inclination",
    value: formatDegrees(REFERENCE_ORBIT.inclinationDeg),
  },
  {
    label: "Orbital period",
    value: `${formatPeriodMinutes(REFERENCE_ORBIT.periodSeconds)} min`,
  },
  {
    label: "Orbital speed",
    value: `${formatFixed(REFERENCE_ORBIT.speedKmPerSecond, 2)} km/s`,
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

/**
 * Information panel for the reference satellite. Static parameters come from
 * the validated orbit model; live values come from the simulation clock.
 */
export function OrbitInfoPanel({ selected, telemetry }: OrbitInfoPanelProps) {
  return (
    <aside
      aria-label={`${REFERENCE_MISSION.name} information`}
      className={cn(
        "h-fit overflow-hidden rounded-2xl border bg-panel/80 transition-colors duration-200",
        selected ? "border-signal/40" : "border-line/80",
      )}
    >
      <div className="px-5 pb-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim">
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
              "Not selected"
            )}
          </Badge>
        </div>

        <h2 className="mt-3.5 text-2xl font-semibold tracking-[-0.025em] text-frost">
          {REFERENCE_MISSION.name}
        </h2>
        <p className="mt-1 text-sm text-mist">{REFERENCE_MISSION.role}</p>
        <p className="mt-3 text-sm leading-6 text-mist">
          {REFERENCE_MISSION.summary}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-x-5 gap-y-4 border-y border-line/70 px-5 py-4">
        {ORBIT_PARAMETERS.map((parameter) => (
          <div key={parameter.label}>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
              {parameter.label}
            </dt>
            <dd className="mt-1 font-mono text-[13px] text-frost sm:text-sm">
              {parameter.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="px-5 py-4">
        <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim">
          Live state
        </h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3.5">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
              Sim elapsed
            </dt>
            <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
              T+ {formatElapsed(telemetry.elapsedSeconds)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
              Completed orbits
            </dt>
            <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
              {telemetry.orbitCount}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
              Sub-satellite latitude
            </dt>
            <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
              {formatLatitude(telemetry.latitudeDeg)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
              Sub-satellite longitude
            </dt>
            <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
              {formatLongitude(telemetry.longitudeDeg)}
            </dd>
          </div>
        </dl>
        <p className="mt-3.5 text-[11px] leading-5 text-dim">
          Latitude and longitude use a spherical Earth and a simulation
          epoch. They are not predicted coordinates for a real satellite.
        </p>
      </div>

      <details id="model" className="group scroll-mt-24 border-t border-line/70">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-[13px] font-medium text-frost transition-colors hover:bg-white/[0.025]">
          Scientific model and assumptions
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-4 border-t border-line/60 px-5 py-4 text-xs leading-5 text-mist">
          <p>
            This viewport uses a simplified two-body model: a satellite in a
            circular orbit around a spherical Earth. The same model drives the
            3D view, the 2D fallback, and every readout.
          </p>

          <div className="space-y-1 rounded-lg border border-line/70 bg-abyss/60 p-3 font-mono text-[11px] leading-5 text-mist">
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
            <li>The satellite and orbit spacing are not to scale with Earth.</li>
          </ul>
        </div>
      </details>
    </aside>
  );
}
