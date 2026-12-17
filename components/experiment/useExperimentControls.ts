"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_EXPERIMENT_PARAMS,
  EXPERIMENT_LIMITS,
  type ExperimentField,
  type ExperimentParams,
  type ExperimentPreset,
} from "@/content/experiment";

export type ExperimentDrafts = Record<ExperimentField, string>;
export type ExperimentErrors = Partial<Record<ExperimentField, string>>;

/** Number of steps in the logarithmic altitude slider. */
export const ALTITUDE_SLIDER_STEPS = 1000;

interface ControlState {
  params: ExperimentParams;
  drafts: ExperimentDrafts;
}

interface ParsedField {
  value: number | null;
  error?: string;
}

function formatDraft(field: ExperimentField, value: number): string {
  if (field === "altitudeKm") {
    return String(Number(value.toFixed(1)));
  }
  if (field === "inclinationDeg") {
    return String(Number(value.toFixed(2)));
  }
  return String(Math.round(value));
}

function toDrafts(params: ExperimentParams): ExperimentDrafts {
  return {
    altitudeKm: formatDraft("altitudeKm", params.altitudeKm),
    inclinationDeg: formatDraft("inclinationDeg", params.inclinationDeg),
    raanDeg: formatDraft("raanDeg", params.raanDeg),
  };
}

function formatLimitValue(value: number, unit: string): string {
  const numeric = value.toLocaleString("en-US");
  return unit === "°" ? `${numeric}°` : `${numeric} ${unit}`;
}

function parseDraft(field: ExperimentField, raw: string): ParsedField {
  const limit = EXPERIMENT_LIMITS[field];
  const range = `from ${formatLimitValue(limit.min, limit.unit)} to ${formatLimitValue(
    limit.max,
    limit.unit,
  )}`;

  if (raw.trim() === "") {
    return { value: null, error: `Enter a value ${range}.` };
  }

  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return { value: null, error: `Enter a finite number ${range}.` };
  }
  if (value < limit.min || value > limit.max) {
    return { value: null, error: `Use a value ${range}.` };
  }
  return { value };
}

function validateDrafts(drafts: ExperimentDrafts): ExperimentErrors {
  const errors: ExperimentErrors = {};
  for (const field of Object.keys(drafts) as ExperimentField[]) {
    const parsed = parseDraft(field, drafts[field]);
    if (parsed.error) errors[field] = parsed.error;
  }
  return errors;
}

/** Map altitude (km) to a 0–1000 slider position using a log scale. */
export function altitudeToSliderPosition(altitudeKm: number): number {
  const { min, max } = EXPERIMENT_LIMITS.altitudeKm;
  const clamped = Math.min(max, Math.max(min, altitudeKm));
  const fraction = Math.log(clamped / min) / Math.log(max / min);
  return Math.round(fraction * ALTITUDE_SLIDER_STEPS);
}

/** Map a 0–1000 slider position back to a whole-kilometre altitude. */
export function sliderPositionToAltitude(position: number): number {
  const { min, max } = EXPERIMENT_LIMITS.altitudeKm;
  const clamped = Math.min(
    ALTITUDE_SLIDER_STEPS,
    Math.max(0, position),
  );
  const fraction = clamped / ALTITUDE_SLIDER_STEPS;
  return Math.round(min * Math.pow(max / min, fraction));
}

/**
 * UI state for the lab inputs. The last valid numbers are kept separately
 * from the text drafts, so an incomplete or out-of-range entry shows an error
 * while the calculations keep using the last valid orbit.
 */
export function useExperimentControls(initialParams?: ExperimentParams) {
  const [state, setState] = useState<ControlState>(() => {
    const initial = initialParams
      ? { ...DEFAULT_EXPERIMENT_PARAMS, ...initialParams }
      : DEFAULT_EXPERIMENT_PARAMS;
    return {
      params: { ...initial },
      drafts: toDrafts(initial),
    };
  });

  const errors = useMemo(() => validateDrafts(state.drafts), [state.drafts]);

  const setFieldText = useCallback((field: ExperimentField, raw: string) => {
    setState((previous) => {
      const parsed = parseDraft(field, raw);
      return {
        params:
          parsed.value === null
            ? previous.params
            : { ...previous.params, [field]: parsed.value },
        drafts: { ...previous.drafts, [field]: raw },
      };
    });
  }, []);

  const setFieldValue = useCallback(
    (field: ExperimentField, value: number) => {
      setState((previous) => ({
        params: { ...previous.params, [field]: value },
        drafts: {
          ...previous.drafts,
          [field]: formatDraft(field, value),
        },
      }));
    },
    [],
  );

  const applyPreset = useCallback((preset: ExperimentPreset) => {
    setState({
      params: { ...preset.params },
      drafts: toDrafts(preset.params),
    });
  }, []);

  const reset = useCallback(() => {
    setState({
      params: { ...DEFAULT_EXPERIMENT_PARAMS },
      drafts: toDrafts(DEFAULT_EXPERIMENT_PARAMS),
    });
  }, []);

  return {
    params: state.params,
    drafts: state.drafts,
    errors,
    hasErrors: Object.keys(errors).length > 0,
    setFieldText,
    setFieldValue,
    applyPreset,
    reset,
  };
}
