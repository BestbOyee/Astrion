"use client";

import { useId } from "react";
import {
  LAB_ALTITUDE_LIMITS,
  LAB_ECCENTRICITY_LIMITS,
  type GuidedExperiment,
} from "@/content/orbitalLab";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { formatFixed, formatNumber } from "@/lib/format";
import {
  circularPeriapsisSpeedMps,
  formatMuScientific,
  maxBoundPeriapsisSpeedMps,
} from "@/lib/orbitalLab";
import {
  CENTRAL_BODIES,
  circularOrbitSpeedMps,
  escapeVelocityMps,
  getCentralBody,
  joulesPerKilogramToMegajoulesPerKilogram,
  metresToKilometres,
  secondsToMinutes,
} from "@/modules/orbital-mechanics";
import type { OrbitalLabController } from "./useOrbitalLab";

interface LiveItem {
  label: string;
  value: string;
}

function buildLiveItems(
  experiment: GuidedExperiment,
  lab: OrbitalLabController,
): LiveItem[] {
  const { orbit } = lab;
  const body = getCentralBody(orbit.bodyId);
  const periodMinutes = secondsToMinutes(orbit.periodSeconds);
  const periapsisSpeedKms = orbit.periapsisSpeedMps / 1000;
  const apoapsisSpeedKms = orbit.apoapsisSpeedMps / 1000;
  const periapsisAltitudeKm = metresToKilometres(orbit.periapsisAltitudeM);
  const apoapsisAltitudeKm = metresToKilometres(orbit.apoapsisAltitudeM);
  const circularSpeedKms =
    circularOrbitSpeedMps(orbit.bodyId, orbit.periapsisRadiusM) / 1000;
  const escapeSpeedKms =
    escapeVelocityMps(orbit.bodyId, orbit.periapsisRadiusM) / 1000;
  const semiMajorAxisKm = orbit.semiMajorAxisM / 1000;
  const energyMJPerKg = joulesPerKilogramToMegajoulesPerKilogram(
    orbit.specificEnergyJPerKg,
  );

  switch (experiment.control) {
    case "altitude":
      return [
        { label: "Orbital period", value: `${formatNumber(periodMinutes, 1)} min` },
        { label: "Periapsis speed", value: `${formatFixed(periapsisSpeedKms, 3)} km/s` },
        {
          label: "Circular speed at r_p",
          value: `${formatFixed(circularSpeedKms, 3)} km/s`,
        },
      ];
    case "velocity":
      return [
        { label: "Eccentricity", value: formatFixed(orbit.eccentricity, 3) },
        {
          label: "Apoapsis altitude",
          value: `${formatNumber(apoapsisAltitudeKm, 0)} km`,
        },
        { label: "Orbital period", value: `${formatNumber(periodMinutes, 1)} min` },
        {
          label: "Periapsis speed",
          value: `${formatFixed(periapsisSpeedKms, 3)} km/s`,
        },
        {
          label: "Apoapsis speed",
          value: `${formatFixed(apoapsisSpeedKms, 3)} km/s`,
        },
        {
          label: "Specific energy",
          value: `${formatNumber(energyMJPerKg, 2)} MJ/kg`,
        },
      ];
    case "body":
      return [
        { label: "Central body", value: body.name },
        {
          label: "Gravitational parameter μ",
          value: `${formatMuScientific(body.muM3S2)} m³/s²`,
        },
        { label: "Orbital period", value: `${formatNumber(periodMinutes, 1)} min` },
        {
          label: "Circular speed at r_p",
          value: `${formatFixed(circularSpeedKms, 3)} km/s`,
        },
        {
          label: "Escape speed at r_p",
          value: `${formatFixed(escapeSpeedKms, 3)} km/s`,
        },
        {
          label: "Eccentricity",
          value: formatFixed(orbit.eccentricity, 3),
        },
      ];
    case "eccentricity":
      return [
        { label: "Eccentricity", value: formatFixed(orbit.eccentricity, 3) },
        {
          label: "Periapsis altitude",
          value: `${formatNumber(periapsisAltitudeKm, 0)} km`,
        },
        {
          label: "Apoapsis altitude",
          value: `${formatNumber(apoapsisAltitudeKm, 0)} km`,
        },
        {
          label: "Semi-major axis",
          value: `${formatNumber(semiMajorAxisKm, 0)} km`,
        },
        { label: "Orbital period", value: `${formatNumber(periodMinutes, 1)} min` },
        {
          label: "Periapsis / apoapsis speed",
          value: `${formatFixed(periapsisSpeedKms, 3)} / ${formatFixed(apoapsisSpeedKms, 3)} km/s`,
        },
      ];
  }
}

function ExperimentControl({
  experiment,
  lab,
}: {
  experiment: GuidedExperiment;
  lab: OrbitalLabController;
}) {
  const rawId = useId();
  const sliderId = `exp-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}-control`;
  const { orbit, params } = lab;

  if (experiment.control === "body") {
    return (
      <div>
        <p className="text-sm font-medium text-frost">Central body</p>
        <p className="mt-1 text-[11px] leading-5 text-dim">
          Switch bodies while keeping the current altitude (clamped to the new
          body&apos;s lab range) and eccentricity. Select “Load initial
          conditions” to return to 420 km, e = 0.
        </p>
        <div
          role="group"
          aria-label="Central body for this experiment"
          className="mt-2.5 grid grid-cols-3 gap-2"
        >
          {CENTRAL_BODIES.map((body) => {
            const selected = body.id === params.bodyId;
            return (
              <button
                key={body.id}
                type="button"
                aria-pressed={selected}
                onClick={() => lab.setBodyId(body.id)}
                className={
                  selected
                    ? "rounded-lg border border-signal/60 bg-signal/[0.10] px-2.5 py-2 text-[13px] font-medium text-frost transition-colors"
                    : "rounded-lg border border-line-strong bg-white/[0.025] px-2.5 py-2 text-[13px] font-medium text-mist transition-colors hover:border-signal/40 hover:text-frost"
                }
              >
                {body.name}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const isAltitude = experiment.control === "altitude";
  const isVelocity = experiment.control === "velocity";
  const altitudeLimit = LAB_ALTITUDE_LIMITS[params.bodyId];
  const circularKms = circularPeriapsisSpeedMps(params) / 1000;
  const maxBoundKms = maxBoundPeriapsisSpeedMps(params) / 1000;
  const escapeKms =
    escapeVelocityMps(params.bodyId, orbit.periapsisRadiusM) / 1000;

  const label = isAltitude
    ? "Periapsis altitude"
    : isVelocity
      ? "Periapsis speed"
      : "Eccentricity";
  const unit = isAltitude ? "km" : isVelocity ? "km/s" : "unitless";
  const min = isAltitude
    ? altitudeLimit.min
    : isVelocity
      ? circularKms
      : LAB_ECCENTRICITY_LIMITS.min;
  const max = isAltitude
    ? altitudeLimit.max
    : isVelocity
      ? maxBoundKms
      : LAB_ECCENTRICITY_LIMITS.max;
  const step = isAltitude
    ? altitudeLimit.step
    : isVelocity
      ? 0.001
      : LAB_ECCENTRICITY_LIMITS.step;
  const value = isAltitude
    ? params.periapsisAltitudeKm
    : isVelocity
      ? orbit.periapsisSpeedMps / 1000
      : orbit.eccentricity;
  const valueText = isAltitude
    ? `${formatNumber(value, 0)} km`
    : isVelocity
      ? `${formatFixed(value, 3)} km/s`
      : formatFixed(value, 2);

  const handleChange = (next: number) => {
    if (isAltitude) lab.setAltitudeKm(next);
    else if (isVelocity) lab.setPeriapsisSpeedKms(next);
    else lab.setEccentricity(next);
  };

  const rangeNote = isVelocity
    ? `Bound range at the current periapsis radius: ${formatFixed(circularKms, 3)} to ${formatFixed(maxBoundKms, 3)} km/s (e = ${formatFixed(LAB_ECCENTRICITY_LIMITS.max, 1)}). Escape speed is ${formatFixed(escapeKms, 3)} km/s.`
    : isAltitude
      ? `Range for ${getCentralBody(params.bodyId).name}: ${formatNumber(altitudeLimit.min, 0)} to ${formatNumber(altitudeLimit.max, 0)} km.`
      : `Range: ${LAB_ECCENTRICITY_LIMITS.min} to ${formatFixed(LAB_ECCENTRICITY_LIMITS.max, 1)}. At e = 0 the orbit is circular.`;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={sliderId} className="text-sm font-medium text-frost">
          {label}
        </label>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          {unit}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-5 text-dim">{rangeNote}</p>
      <div className="mt-2.5 flex items-center gap-3">
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={`${label} for this experiment in ${unit === "unitless" ? "unitless values" : unit === "km/s" ? "kilometres per second" : "kilometres"}`}
          aria-valuetext={valueText}
          onChange={(event) => handleChange(Number(event.currentTarget.value))}
          className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#63d2ee]"
        />
        <output
          htmlFor={sliderId}
          className="w-[6.5rem] shrink-0 rounded-md border border-line-strong bg-abyss px-2 py-1.5 text-right font-mono text-[12px] tabular-nums text-frost"
        >
          {valueText}
        </output>
      </div>
    </div>
  );
}

function GuidedExperimentCard({
  experiment,
  lab,
  onLoadSetup,
}: {
  experiment: GuidedExperiment;
  lab: OrbitalLabController;
  onLoadSetup: (experiment: GuidedExperiment) => void;
}) {
  const liveItems = buildLiveItems(experiment, lab);

  return (
    <article
      id={`guided-${experiment.id}`}
      className="flex min-w-0 scroll-mt-24 flex-col rounded-2xl border border-line/80 bg-panel/60 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
            Guided experiment {experiment.index}
          </p>
          <h3 className="mt-2 text-lg font-semibold tracking-[-0.015em] text-frost">
            {experiment.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onLoadSetup(experiment)}
          title={experiment.setupLabel}
          aria-label={`Load initial conditions for: ${experiment.title}`}
          className="self-start rounded-md border border-signal/35 bg-signal/[0.08] px-3 py-2 text-xs font-medium text-signal transition-colors hover:border-signal/60 hover:bg-signal/[0.13] hover:text-signal-strong sm:shrink-0"
        >
          Load initial conditions
        </button>
      </div>

      <p className="mt-3 text-sm leading-6 text-frost">{experiment.question}</p>

      <div className="mt-4">
        <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
          Initial conditions
        </h4>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-mist marker:text-dim">
          {experiment.initialConditions.map((condition) => (
            <li key={condition}>{condition}</li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
          Instructions
        </h4>
        <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-6 text-mist marker:text-dim">
          {experiment.instructions.map((instruction) => (
            <li key={instruction}>{instruction}</li>
          ))}
        </ol>
      </div>

      <div className="mt-5 rounded-xl border border-line/70 bg-abyss/45 p-4">
        <ExperimentControl experiment={experiment} lab={lab} />
        <p className="mt-2 text-[11px] leading-5 text-dim">
          Synchronized with the main Parameters panel. If you changed other
          settings, use “Load initial conditions” to restore the experiment
          setup.
        </p>
      </div>

      <div className="mt-4">
        <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
          Calculated results from the current lab state
        </h4>
        <dl className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:grid-cols-3">
          {liveItems.map((item) => (
            <div key={item.label} className="min-w-0 bg-[#060d18]/90 px-3 py-2.5">
              <dt className="font-mono text-[9px] uppercase leading-4 tracking-[0.12em] text-dim">
                {item.label}
              </dt>
              <dd className="mt-1 break-words font-mono text-[12px] leading-5 tabular-nums text-frost">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-4 space-y-3 border-t border-line/60 pt-4">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md text-xs font-medium text-mist transition-colors hover:text-frost">
            Reveal expected scientific relationship
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2.5 text-xs leading-6 text-mist">
            {experiment.expectedRelationship}
          </p>
        </details>

        <details className="group border-t border-line/50 pt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md text-xs font-medium text-mist transition-colors hover:text-frost">
            Results and interpretation
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-6 text-mist marker:text-dim">
            {experiment.resultsAndInterpretation.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      </div>
    </article>
  );
}

export interface GuidedExperimentsProps {
  experiments: readonly GuidedExperiment[];
  lab: OrbitalLabController;
  onLoadSetup: (experiment: GuidedExperiment) => void;
}

export function GuidedExperiments({
  experiments,
  lab,
  onLoadSetup,
}: GuidedExperimentsProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {experiments.map((experiment) => (
        <GuidedExperimentCard
          key={experiment.id}
          experiment={experiment}
          lab={lab}
          onLoadSetup={onLoadSetup}
        />
      ))}
    </div>
  );
}
