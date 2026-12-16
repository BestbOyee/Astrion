"use client";

import { useId } from "react";
import {
  EXPERIMENT_FIELDS,
  EXPERIMENT_LIMITS,
  EXPERIMENT_PRESETS,
  type ExperimentField,
  type ExperimentParams,
  type ExperimentPreset,
} from "@/content/experiment";
import { formatFixed, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  ALTITUDE_SLIDER_STEPS,
  altitudeToSliderPosition,
  sliderPositionToAltitude,
  type ExperimentDrafts,
  type ExperimentErrors,
} from "./useExperimentControls";

interface OrbitParameterPanelProps {
  params: ExperimentParams;
  drafts: ExperimentDrafts;
  errors: ExperimentErrors;
  hasErrors: boolean;
  onFieldTextChange: (field: ExperimentField, raw: string) => void;
  onFieldValueChange: (field: ExperimentField, value: number) => void;
  onPresetApply: (preset: ExperimentPreset) => void;
  onReset: () => void;
}

const FIELD_HELP: Record<ExperimentField, string> = {
  altitudeKm: "Mean height above the spherical Earth.",
  inclinationDeg: "Tilt of the orbital plane from the equator.",
  raanDeg:
    "Right ascension of the ascending node: where the orbit crosses the equator going north.",
};

function presetAltitude(preset: ExperimentPreset): string {
  return `${formatNumber(Math.round(preset.params.altitudeKm), 0)} km`;
}

function presetInclination(preset: ExperimentPreset): string {
  return `${formatFixed(preset.params.inclinationDeg, 1)}°`;
}

function presetDetail(preset: ExperimentPreset): string {
  return `${presetAltitude(preset)} · ${presetInclination(preset)}`;
}

export function OrbitParameterPanel({
  params,
  drafts,
  errors,
  hasErrors,
  onFieldTextChange,
  onFieldValueChange,
  onPresetApply,
  onReset,
}: OrbitParameterPanelProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <section
      aria-labelledby={`${uid}-parameters-title`}
      className="h-fit rounded-2xl border border-line/80 bg-panel/70"
    >
      <div className="border-b border-line/60 px-5 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <h2
            id={`${uid}-parameters-title`}
            className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim"
          >
            Parameters
          </h2>
          <button
            type="button"
            onClick={onReset}
            className="rounded-sm text-xs font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
          >
            Reset to reference
          </button>
        </div>
        <p className="mt-3 text-sm leading-6 text-mist">
          Pick an example or set each value. The preview, readouts, and graphs
          update together.
        </p>
      </div>

      <div className="space-y-5 px-5 py-5 sm:px-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
            Example scenarios
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {EXPERIMENT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPresetApply(preset)}
                aria-label={`Use ${preset.label} example: ${presetDetail(preset)}`}
                className="rounded-lg border border-line-strong bg-white/[0.025] px-2.5 py-2.5 text-left transition-colors hover:border-signal/45 hover:bg-signal/[0.07]"
              >
                <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-frost">
                  {preset.shortLabel}
                </span>
                <span className="mt-1 block font-mono text-[10px] leading-4 text-mist">
                  {presetAltitude(preset)}
                </span>
                <span className="block font-mono text-[10px] leading-4 text-dim">
                  {presetInclination(preset)}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] leading-5 text-dim">
            Example scenarios, not live mission data. GEO uses this
            model&apos;s spherical-Earth altitude.
          </p>
        </div>

        <div className="space-y-5 border-t border-line/60 pt-5">
          {EXPERIMENT_FIELDS.map((field) => {
            const limit = EXPERIMENT_LIMITS[field];
            const inputId = `${uid}-${field}`;
            const errorId = `${uid}-${field}-error`;
            const helpId = `${uid}-${field}-help`;
            const error = errors[field];
            const isAltitude = field === "altitudeKm";
            const unitName = limit.unit === "°" ? "degrees" : limit.unit;
            const rangeMin = isAltitude ? 0 : limit.min;
            const rangeMax = isAltitude ? ALTITUDE_SLIDER_STEPS : limit.max;
            const rangeStep = isAltitude ? 1 : limit.step;
            const rangeValue = isAltitude
              ? altitudeToSliderPosition(params[field])
              : params[field];
            const valueText = isAltitude
              ? `${Math.round(params[field]).toLocaleString("en-US")} kilometres`
              : `${formatFixed(params[field], field === "inclinationDeg" ? 1 : 0)} ${unitName}`;

            return (
              <div key={field}>
                <div className="flex items-baseline justify-between gap-3">
                  <label
                    htmlFor={inputId}
                    className="text-sm font-medium text-frost"
                  >
                    {limit.label}
                  </label>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                    {limit.unit === "°" ? "deg" : limit.unit}
                  </span>
                </div>
                <p id={helpId} className="mt-1 text-[11px] leading-5 text-dim">
                  {FIELD_HELP[field]}
                </p>

                <div className="mt-2.5 flex items-center gap-3">
                  <input
                    type="range"
                    min={rangeMin}
                    max={rangeMax}
                    step={rangeStep}
                    value={rangeValue}
                    aria-label={`${limit.label} slider in ${unitName}`}
                    aria-valuetext={valueText}
                    onChange={(event) => {
                      const raw = Number(event.currentTarget.value);
                      onFieldValueChange(
                        field,
                        isAltitude ? sliderPositionToAltitude(raw) : raw,
                      );
                    }}
                    className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#63d2ee]"
                  />
                  <input
                    id={inputId}
                    type="number"
                    inputMode="decimal"
                    autoComplete="off"
                    spellCheck={false}
                    step={limit.step}
                    value={drafts[field]}
                    aria-label={`${limit.label} in ${unitName}`}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={cn(helpId, error ? errorId : undefined)}
                    onChange={(event) =>
                      onFieldTextChange(field, event.currentTarget.value)
                    }
                    className={cn(
                      "h-9 w-[5.75rem] rounded-md border bg-abyss px-2 text-right font-mono text-[13px] tabular-nums text-frost transition-colors hover:border-signal/45",
                      error
                        ? "border-solar/70"
                        : "border-line-strong",
                    )}
                  />
                </div>

                {error ? (
                  <p
                    id={errorId}
                    className="mt-1.5 text-xs leading-5 text-solar"
                  >
                    {error}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>

        {hasErrors ? (
          <p className="rounded-lg border border-solar/25 bg-solar/[0.045] px-3 py-2.5 text-[11px] leading-5 text-mist">
            Some inputs are invalid. The preview, readouts, and graphs keep the
            last valid values until every field is valid again.
          </p>
        ) : null}
      </div>
    </section>
  );
}
