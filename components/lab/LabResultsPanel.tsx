"use client";

import { Badge } from "@/components/ui/Badge";
import { formatFixed, formatNumber } from "@/lib/format";
import {
  circularOrbitSpeedMps,
  escapeVelocityMps,
  getCentralBody,
  gravitationalForceOnSpacecraftN,
  joulesPerKilogramToMegajoulesPerKilogram,
  metresToKilometres,
  newtonsToKilonewtons,
  secondsToHours,
  secondsToMinutes,
  type BoundOrbit,
} from "@/modules/orbital-mechanics";
import type { LabParams } from "@/content/orbitalLab";

interface LabResultsPanelProps {
  orbit: BoundOrbit;
  params: LabParams;
}

interface ResultMetric {
  label: string;
  value: string;
  detail: string;
}

/**
 * Results panel. Every figure is calculated from the current orbit and
 * spacecraft mass; nothing here is copied from stored example data.
 */
export function LabResultsPanel({ orbit, params }: LabResultsPanelProps) {
  const body = getCentralBody(orbit.bodyId);
  const isCircular = orbit.classification === "circular";

  const periodSeconds = orbit.periodSeconds;
  const periodMinutes = secondsToMinutes(periodSeconds);
  const periodHours = secondsToHours(periodSeconds);

  const periapsisAltitudeKm = metresToKilometres(orbit.periapsisAltitudeM);
  const apoapsisAltitudeKm = metresToKilometres(orbit.apoapsisAltitudeM);
  const periapsisRadiusKm = metresToKilometres(orbit.periapsisRadiusM);
  const apoapsisRadiusKm = metresToKilometres(orbit.apoapsisRadiusM);
  const semiMajorAxisKm = metresToKilometres(orbit.semiMajorAxisM);
  const periapsisSpeedKms = orbit.periapsisSpeedMps / 1000;
  const apoapsisSpeedKms = orbit.apoapsisSpeedMps / 1000;
  const circularSpeedKms = circularOrbitSpeedMps(orbit.bodyId, orbit.periapsisRadiusM) / 1000;
  const escapeSpeedKms = escapeVelocityMps(orbit.bodyId, orbit.periapsisRadiusM) / 1000;
  const energyMJPerKg = joulesPerKilogramToMegajoulesPerKilogram(
    orbit.specificEnergyJPerKg,
  );
  const forceKn = newtonsToKilonewtons(
    gravitationalForceOnSpacecraftN(
      orbit.bodyId,
      params.spacecraftMassKg,
      orbit.periapsisRadiusM,
    ),
  );

  const metrics: readonly ResultMetric[] = [
    {
      label: "Orbital velocity",
      value: `${formatFixed(periapsisSpeedKms, 3)} km/s`,
      detail: isCircular
        ? "Constant around a circular orbit"
        : `Periapsis speed (maximum) · apoapsis ${formatFixed(apoapsisSpeedKms, 3)} km/s`,
    },
    {
      label: "Orbital period",
      value: `${formatNumber(periodMinutes, 1)} min`,
      detail: `${formatNumber(periodSeconds, 0)} s · ${formatNumber(periodHours, 2)} h`,
    },
    {
      label: "Escape velocity",
      value: `${formatFixed(escapeSpeedKms, 3)} km/s`,
      detail: `At periapsis radius · √2 × ${formatFixed(circularSpeedKms, 3)} km/s circular`,
    },
    {
      label: "Specific orbital energy",
      value: `${formatNumber(energyMJPerKg, 2)} MJ/kg`,
      detail: "Negative value → bound orbit · ε = −μ/(2a)",
    },
    {
      label: "Periapsis",
      value: `${formatNumber(periapsisAltitudeKm, 0)} km altitude`,
      detail: `r_p = ${formatNumber(periapsisRadiusKm, 1)} km from centre · ${formatFixed(periapsisSpeedKms, 3)} km/s`,
    },
    {
      label: "Apoapsis",
      value: `${formatNumber(apoapsisAltitudeKm, 0)} km altitude`,
      detail: isCircular
        ? `Circular: r_a = r_p = ${formatNumber(apoapsisRadiusKm, 1)} km`
        : `r_a = ${formatNumber(apoapsisRadiusKm, 1)} km from centre · ${formatFixed(apoapsisSpeedKms, 3)} km/s`,
    },
    {
      label: "Semi-major axis",
      value: `${formatNumber(semiMajorAxisKm, 1)} km`,
      detail: `e = ${formatFixed(orbit.eccentricity, 3)} · a = (r_p + r_a) / 2`,
    },
    {
      label: "Gravitational force",
      value: `${formatNumber(forceKn, 2)} kN`,
      detail: isCircular
        ? `At every point · ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft`
        : `At periapsis (strongest) · ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft`,
    },
  ];

  return (
    <section
      aria-labelledby="lab-results-heading"
      className="overflow-hidden rounded-2xl border border-line/80 bg-panel/70"
    >
      <div className="flex flex-col gap-3 border-b border-line/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2
            id="lab-results-heading"
            className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim"
          >
            Calculated results
          </h2>
          <p className="mt-1.5 text-xs leading-5 text-mist">
            Calculated by the SI engine around {body.name}. Every readout
            updates with each valid input.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Orbital classification
          </span>
          <Badge tone={isCircular ? "signal" : "neutral"}>
            {isCircular ? "Circular orbit" : "Elliptical orbit"}
          </Badge>
          <span className="font-mono text-[11px] tabular-nums text-mist">
            e = {formatFixed(orbit.eccentricity, 3)}
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px bg-line/60 sm:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="min-w-0 bg-[#060d18]/90 px-4 py-4 sm:px-5"
          >
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
              {metric.label}
            </dt>
            <dd className="mt-1.5 font-mono text-[15px] tabular-nums leading-6 text-frost">
              {metric.value}
            </dd>
            <dd className="mt-1 text-[11px] leading-5 text-dim">{metric.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
