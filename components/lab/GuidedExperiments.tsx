"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  LAB_ALTITUDE_LIMITS,
  LAB_ECCENTRICITY_LIMITS,
  type GuidedExperiment,
} from "@/content/orbitalLab";
import {
  getPathwayById,
  getPathwayForGuidedExperiment,
} from "@/content/pathways";
import { Button } from "@/components/ui/Button";
import {
  ChevronDownIcon,
  RotateCcwIcon,
} from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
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
        {
          label: "Orbital speed",
          value: `${formatFixed(periapsisSpeedKms, 3)} km/s`,
        },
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
          label: "Circular speed at r_p",
          value: `${formatFixed(circularSpeedKms, 3)} km/s`,
        },
        {
          label: "Apoapsis speed",
          value: `${formatFixed(apoapsisSpeedKms, 3)} km/s`,
        },
        {
          label: "Escape speed at r_p",
          value: `${formatFixed(escapeSpeedKms, 3)} km/s`,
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
          body&apos;s lab range) and eccentricity.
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
                className={cn(
                  "min-h-11 rounded-lg border px-2.5 py-2 text-[13px] font-medium transition-colors",
                  selected
                    ? "border-signal/60 bg-signal/[0.10] text-frost"
                    : "border-line-strong bg-white/[0.025] text-mist hover:border-signal/40 hover:text-frost",
                )}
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
    ? "Orbital altitude"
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
    ? `Bound range at this periapsis radius: ${formatFixed(circularKms, 3)} to ${formatFixed(maxBoundKms, 3)} km/s (e = ${formatFixed(LAB_ECCENTRICITY_LIMITS.max, 1)}). Escape speed is ${formatFixed(escapeKms, 3)} km/s.`
    : isAltitude
      ? `Range for ${getCentralBody(params.bodyId).name}: ${formatNumber(altitudeLimit.min, 0)} to ${formatNumber(altitudeLimit.max, 0)} km. Keep eccentricity at 0 for a circular orbit.`
      : `Range: ${LAB_ECCENTRICITY_LIMITS.min} to ${formatFixed(LAB_ECCENTRICITY_LIMITS.max, 1)}. At e = 0 the orbit is circular.`;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={sliderId} className="text-sm font-medium text-frost">
          {label}
        </label>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
          {unit}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-5 text-dim">{rangeNote}</p>
      <div className="mt-2 flex items-center gap-3">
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
          className="range-control min-w-0 flex-1"
        />
        <output
          htmlFor={sliderId}
          className="field-control w-[6.5rem] shrink-0 px-2 py-2 text-right font-mono text-[12px] tabular-nums"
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
  const connection = getPathwayForGuidedExperiment(experiment.id);
  const pathway = connection
    ? getPathwayById(connection.pathwayId)
    : undefined;

  return (
    <article className="min-w-0 scroll-mt-24 surface-card p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
            Guided experiment {experiment.index}
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-[-0.015em] text-frost">
            {experiment.title}
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-mist">
            <span className="font-medium text-frost">Learning objective:</span>{" "}
            {experiment.objective}
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onLoadSetup(experiment)}
          title={experiment.setupLabel}
          aria-label={`Restart experiment: ${experiment.title}`}
          className="min-h-10 shrink-0 self-start whitespace-nowrap sm:min-h-9"
        >
          <RotateCcwIcon className="h-4 w-4" />
          Restart experiment
        </Button>
      </div>

      <p className="mt-4 border-l-2 border-signal/50 pl-3 text-sm leading-6 text-frost">
        {experiment.question}
      </p>

      {pathway && connection ? (
        <p className="mt-3 text-xs leading-5 text-dim">
          <Link
            href={`/learn/pathways/${pathway.slug}${connection.stepId ? `#step-${connection.stepId}` : ""}`}
            className="rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
          >
            Guided pathway: {pathway.title}
          </Link>{" "}
          {connection.stepId
            ? "· This experiment is a step in the pathway."
            : "· Use this experiment to explore the pathway's ideas."}
        </p>
      ) : null}

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:items-start">
        <div className="min-w-0 space-y-4">
          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
              Initial conditions
            </h4>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-mist marker:text-dim">
              {experiment.initialConditions.map((condition) => (
                <li key={condition}>{condition}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
              Steps
            </h4>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-6 text-mist marker:text-dim">
              {experiment.instructions.map((instruction) => (
                <li key={instruction}>{instruction}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="surface-inset p-4">
            <ExperimentControl experiment={experiment} lab={lab} />
            <p className="mt-2 text-[11px] leading-5 text-dim">
              Synchronized with the main Parameters panel. Use “Restart
              experiment” to return to the starting conditions.
            </p>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
              Live results from the current lab state
            </h4>
            <dl className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60">
              {liveItems.map((item) => (
                <div key={item.label} className="min-w-0 bg-navy/90 px-3 py-2.5">
                  <dt className="font-mono text-[11px] uppercase leading-4 tracking-[0.12em] text-dim">
                    {item.label}
                  </dt>
                  <dd className="mt-1 break-words font-mono text-[12px] leading-5 tabular-nums text-frost">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-line/60 pt-4 lg:grid-cols-2">
        <details className="group surface-inset px-4 py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-xs font-medium text-mist transition-colors hover:text-frost">
            Reveal expected observations and physics
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-6 text-mist marker:text-dim">
            {experiment.expectedObservations.map((observation) => (
              <li key={observation}>{observation}</li>
            ))}
          </ul>
          <p className="mt-3 border-t border-line/60 pt-3 text-xs leading-6 text-mist">
            <span className="font-medium text-frost">Why this happens:</span>{" "}
            {experiment.expectedRelationship}
          </p>
        </details>

        <details className="group surface-inset px-4 py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-xs font-medium text-mist transition-colors hover:text-frost">
            Check your results and interpretation
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-6 text-mist marker:text-dim">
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
  /** Optional deep-linked experiment that was also loaded into the lab. */
  initialActiveId?: string | null;
}

export function GuidedExperiments({
  experiments,
  lab,
  onLoadSetup,
  initialActiveId = null,
}: GuidedExperimentsProps) {
  const [activeId, setActiveId] = useState(() => {
    const requested = experiments.find(
      (experiment) => experiment.id === initialActiveId,
    );
    return requested?.id ?? experiments[0]?.id ?? "";
  });
  const active =
    experiments.find((experiment) => experiment.id === activeId) ??
    experiments[0];

  if (!active) return null;

  const handleSelect = (experiment: GuidedExperiment) => {
    if (experiment.id === active.id) return;
    setActiveId(experiment.id);
    onLoadSetup(experiment);
  };

  return (
    <div className="space-y-5">
      <div className="surface-card p-4 sm:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
            Choose an experiment
          </p>
          <p className="text-[11px] leading-5 text-dim">
            Selecting an experiment loads its starting conditions into the lab.
            Restart returns to them at any time.
          </p>
        </div>
        <div
          role="group"
          aria-label="Choose a guided experiment"
          className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5"
        >
          {experiments.map((experiment) => {
            const selected = experiment.id === active.id;
            return (
              <button
                key={experiment.id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelect(experiment)}
                className={cn(
                  "flex min-h-[3.75rem] min-w-0 items-start gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors",
                  selected
                    ? "border-signal/60 bg-signal/[0.10] text-frost"
                    : "border-line-strong bg-white/[0.025] text-mist hover:border-signal/40 hover:text-frost",
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[11px] leading-5",
                    selected ? "text-signal" : "text-dim",
                  )}
                >
                  {experiment.index}
                </span>
                <span className="min-w-0 text-[12px] font-medium leading-5">
                  {experiment.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <GuidedExperimentCard
        key={active.id}
        experiment={active}
        lab={lab}
        onLoadSetup={onLoadSetup}
      />
    </div>
  );
}
