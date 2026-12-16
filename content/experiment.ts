import { geostationaryAltitudeKm } from "@/modules/orbits";
import { REFERENCE_ORBIT } from "./referenceMission";

export interface ExperimentParams {
  altitudeKm: number;
  inclinationDeg: number;
  raanDeg: number;
}

export type ExperimentField = keyof ExperimentParams;

export interface ExperimentParameterLimit {
  label: string;
  unit: string;
  min: number;
  max: number;
  /** Step for the number input and linear sliders. */
  step: number;
  minLabel: string;
  maxLabel: string;
}

/**
 * Laboratory input ranges. These are narrower than the science module's
 * validation bounds (100–100000 km) so every control stays usable on screen.
 * The module still validates every value passed to it.
 */
export const EXPERIMENT_LIMITS: Record<ExperimentField, ExperimentParameterLimit> =
  {
    altitudeKm: {
      label: "Altitude",
      unit: "km",
      min: 160,
      max: 36000,
      step: 1,
      minLabel: "160 km",
      maxLabel: "36,000 km",
    },
    inclinationDeg: {
      label: "Inclination",
      unit: "°",
      min: 0,
      max: 180,
      step: 0.1,
      minLabel: "0°",
      maxLabel: "180°",
    },
    raanDeg: {
      label: "RAAN",
      unit: "°",
      min: 0,
      max: 360,
      step: 1,
      minLabel: "0°",
      maxLabel: "360°",
    },
  };

export const EXPERIMENT_FIELDS: readonly ExperimentField[] = [
  "altitudeKm",
  "inclinationDeg",
  "raanDeg",
] as const;

export const DEFAULT_EXPERIMENT_PARAMS: ExperimentParams = {
  altitudeKm: REFERENCE_ORBIT.altitudeKm,
  inclinationDeg: REFERENCE_ORBIT.inclinationDeg,
  raanDeg: REFERENCE_ORBIT.raanDeg,
};

export interface ExperimentPreset {
  id: string;
  label: string;
  shortLabel: string;
  /** Shown as a small note under the preset buttons. */
  note: string;
  params: ExperimentParams;
}

/**
 * Example scenarios. Their inputs are approximations for teaching, not
 * mission data; all outputs are calculated by the orbital model.
 */
export const EXPERIMENT_PRESETS: readonly ExperimentPreset[] = [
  {
    id: "leo",
    label: "Low Earth orbit",
    shortLabel: "LEO",
    note: "Reference altitude and inclination of ASTRION-1.",
    params: {
      altitudeKm: 420,
      inclinationDeg: 51.6,
      raanDeg: 40,
    },
  },
  {
    id: "meo",
    label: "Medium Earth orbit",
    shortLabel: "MEO",
    note: "A GPS-like circular orbit; not live mission data.",
    params: {
      altitudeKm: 20200,
      inclinationDeg: 55,
      raanDeg: 40,
    },
  },
  {
    id: "geo",
    label: "Geostationary",
    shortLabel: "GEO",
    note: "Equatorial altitude that matches Earth's sidereal rotation in this model.",
    params: {
      // Rounded to whole kilometres for the number input; the model's exact
      // spherical-Earth value is about 35,793.2 km.
      altitudeKm: Math.round(geostationaryAltitudeKm()),
      inclinationDeg: 0,
      raanDeg: 0,
    },
  },
] as const;
