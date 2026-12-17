/**
 * Lab-model helpers between the pure orbital mechanics engine and the UI.
 * They hold no React state: they derive validated orbits from lab inputs,
 * convert synchronized controls, prepare graph data from engine outputs, and
 * build explanations from the calculated values.
 */

import {
  LAB_ALTITUDE_LIMITS,
  LAB_ECCENTRICITY_LIMITS,
  LAB_MASS_LIMITS,
  type LabParams,
} from "@/content/orbitalLab";
import {
  circularOrbitSpeedMps,
  createBoundOrbitFromPeriapsis,
  eccentricityFromPeriapsisSpeed,
  eccentricityFromSemiMajorAxis,
  escapeVelocityMps,
  getCentralBody,
  gravitationalForceOnSpacecraftN,
  joulesPerKilogramToMegajoulesPerKilogram,
  kilometresPerSecondToMetresPerSecond,
  kilometresToMetres,
  metresPerSecondToKilometresPerSecond,
  metresToKilometres,
  newtonsToKilonewtons,
  orbitalPeriodSeconds,
  orbitSpeedProfile,
  periapsisSpeedForEccentricity,
  secondsToHours,
  secondsToMinutes,
  type BoundOrbit,
  type CentralBodyId,
} from "@/modules/orbital-mechanics";
import { formatFixed, formatNumber } from "@/lib/format";

export type LabField =
  | "altitudeKm"
  | "eccentricity"
  | "semiMajorAxisKm"
  | "periapsisSpeedKms"
  | "spacecraftMassKg";

export type LabDrafts = Record<LabField, string>;
export type LabFieldErrors = Partial<Record<LabField, string>>;

export const LAB_FIELDS: readonly LabField[] = [
  "altitudeKm",
  "eccentricity",
  "semiMajorAxisKm",
  "periapsisSpeedKms",
  "spacecraftMassKg",
] as const;

export const FIELD_KIND: Record<LabField, LabChangeKind> = {
  altitudeKm: "altitude",
  eccentricity: "eccentricity",
  semiMajorAxisKm: "semiMajorAxis",
  periapsisSpeedKms: "velocity",
  spacecraftMassKg: "mass",
};

export type LabChangeKind =
  | "initial"
  | "altitude"
  | "eccentricity"
  | "semiMajorAxis"
  | "velocity"
  | "body"
  | "mass"
  | "experiment"
  | "mission"
  | "reset";

export interface LabChange {
  kind: LabChangeKind;
  /** Experiment name for "experiment" changes. */
  label?: string;
}

/** Half of the 0.001 km/s slider step: absorbs display rounding in the speed input. */
const VELOCITY_INPUT_TOLERANCE_MPS = 0.5;
/** Half of the 0.1 km semi-major-axis display precision. */
const SEMI_MAJOR_INPUT_TOLERANCE_KM = 0.05;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Keep an altitude inside the selected body's lab range. */
export function clampAltitudeToBody(
  bodyId: CentralBodyId,
  altitudeKm: number,
): number {
  const limit = LAB_ALTITUDE_LIMITS[bodyId];
  return clamp(altitudeKm, limit.min, limit.max);
}

/** Periapsis distance from the central body centre for the lab inputs, m. */
export function periapsisRadiusM(params: LabParams): number {
  const body = getCentralBody(params.bodyId);
  return body.meanRadiusM + kilometresToMetres(params.periapsisAltitudeKm);
}

/** Derive the bound orbit for validated lab parameters. */
export function deriveLabOrbit(params: LabParams): BoundOrbit {
  return createBoundOrbitFromPeriapsis({
    bodyId: params.bodyId,
    periapsisRadiusM: periapsisRadiusM(params),
    eccentricity: params.eccentricity,
  });
}

export function circularPeriapsisSpeedMps(params: LabParams): number {
  return circularOrbitSpeedMps(params.bodyId, periapsisRadiusM(params));
}

export function maxBoundPeriapsisSpeedMps(params: LabParams): number {
  return periapsisSpeedForEccentricity(
    params.bodyId,
    periapsisRadiusM(params),
    LAB_ECCENTRICITY_LIMITS.max,
  );
}

export function semiMajorAxisBoundsKm(params: LabParams): {
  min: number;
  max: number;
} {
  const periapsisKm = periapsisRadiusM(params) / 1000;
  return {
    min: periapsisKm,
    max: periapsisKm / (1 - LAB_ECCENTRICITY_LIMITS.max),
  };
}

function formatAdaptive(value: number): string {
  const nearest = Math.round(value);
  return formatNumber(value, Math.abs(value - nearest) < 1e-9 ? 0 : 1);
}

/** Text shown in the numerical input for each synchronized lab parameter. */
export function formatDraftValue(
  field: LabField,
  params: LabParams,
  orbit: BoundOrbit,
): string {
  switch (field) {
    case "altitudeKm":
      return String(Number(params.periapsisAltitudeKm.toFixed(1)));
    case "eccentricity":
      return String(Number(orbit.eccentricity.toFixed(4)));
    case "semiMajorAxisKm":
      return String(Number((orbit.semiMajorAxisM / 1000).toFixed(1)));
    case "periapsisSpeedKms":
      return String(
        Number(
          metresPerSecondToKilometresPerSecond(orbit.periapsisSpeedMps).toFixed(4),
        ),
      );
    case "spacecraftMassKg":
      return String(Number(params.spacecraftMassKg.toFixed(1)));
  }
}

/** Build all five drafts from the current valid parameters and orbit. */
export function buildLabDrafts(
  params: LabParams,
  orbit: BoundOrbit,
  overrides?: Partial<LabDrafts>,
): LabDrafts {
  const base = {} as LabDrafts;
  for (const field of LAB_FIELDS) {
    base[field] = formatDraftValue(field, params, orbit);
  }
  return { ...base, ...overrides };
}

export interface ParseLabFieldResult {
  nextParams?: LabParams;
  error?: string;
}

/**
 * Validate and apply one text field. Valid edits return the next lab
 * parameters; invalid edits return a user-facing error and no new state.
 */
export function parseLabField(
  field: LabField,
  raw: string,
  params: LabParams,
): ParseLabFieldResult {
  if (raw.trim() === "") {
    return { error: "Enter a value before leaving the field." };
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return { error: "Enter a finite number." };
  }

  const body = getCentralBody(params.bodyId);

  switch (field) {
    case "altitudeKm": {
      const limit = LAB_ALTITUDE_LIMITS[params.bodyId];
      if (value < limit.min || value > limit.max) {
        return {
          error: `Use an altitude from ${formatNumber(limit.min, 0)} to ${formatNumber(limit.max, 0)} km for ${body.name}.`,
        };
      }
      return {
        nextParams: { ...params, periapsisAltitudeKm: value },
      };
    }
    case "eccentricity": {
      if (
        value < LAB_ECCENTRICITY_LIMITS.min ||
        value > LAB_ECCENTRICITY_LIMITS.max
      ) {
        return {
          error: `Use an eccentricity from ${formatFixed(LAB_ECCENTRICITY_LIMITS.min, 0)} to ${formatFixed(LAB_ECCENTRICITY_LIMITS.max, 1)}.`,
        };
      }
      return { nextParams: { ...params, eccentricity: value } };
    }
    case "semiMajorAxisKm": {
      const bounds = semiMajorAxisBoundsKm(params);
      if (
        value < bounds.min - SEMI_MAJOR_INPUT_TOLERANCE_KM ||
        value > bounds.max + SEMI_MAJOR_INPUT_TOLERANCE_KM
      ) {
        return {
          error: `Use a semi-major axis from ${formatNumber(bounds.min, 1)} km (circular) to ${formatNumber(bounds.max, 1)} km (e = ${formatFixed(LAB_ECCENTRICITY_LIMITS.max, 1)}).`,
        };
      }
      const semiMajorAxisM =
        kilometresToMetres(clamp(value, bounds.min, bounds.max));
      const eccentricity = clamp(
        eccentricityFromSemiMajorAxis({
          bodyId: params.bodyId,
          periapsisRadiusM: periapsisRadiusM(params),
          semiMajorAxisM,
        }),
        LAB_ECCENTRICITY_LIMITS.min,
        LAB_ECCENTRICITY_LIMITS.max,
      );
      return { nextParams: { ...params, eccentricity } };
    }
    case "periapsisSpeedKms": {
      const radiusM = periapsisRadiusM(params);
      const minMps = circularOrbitSpeedMps(params.bodyId, radiusM);
      const maxMps = maxBoundPeriapsisSpeedMps(params);
      const escapeKms = metresPerSecondToKilometresPerSecond(
        escapeVelocityMps(params.bodyId, radiusM),
      );
      const speedMps = kilometresPerSecondToMetresPerSecond(value);
      if (
        speedMps < minMps - VELOCITY_INPUT_TOLERANCE_MPS ||
        speedMps > maxMps + VELOCITY_INPUT_TOLERANCE_MPS
      ) {
        return {
          error: `Use a bound-orbit speed from ${formatFixed(
            metresPerSecondToKilometresPerSecond(minMps),
            3,
          )} to ${formatFixed(
            metresPerSecondToKilometresPerSecond(maxMps),
            3,
          )} km/s (escape speed is ${formatFixed(escapeKms, 3)} km/s).`,
        };
      }
      const clampedMps = clamp(speedMps, minMps, maxMps);
      const eccentricity = clamp(
        eccentricityFromPeriapsisSpeed({
          bodyId: params.bodyId,
          periapsisRadiusM: radiusM,
          periapsisSpeedMps: clampedMps,
        }),
        LAB_ECCENTRICITY_LIMITS.min,
        LAB_ECCENTRICITY_LIMITS.max,
      );
      return { nextParams: { ...params, eccentricity } };
    }
    case "spacecraftMassKg": {
      if (value < LAB_MASS_LIMITS.min || value > LAB_MASS_LIMITS.max) {
        return {
          error: `Use a spacecraft mass from ${formatNumber(LAB_MASS_LIMITS.min, 0)} to ${formatNumber(LAB_MASS_LIMITS.max, 0)} kg.`,
        };
      }
      return {
        nextParams: { ...params, spacecraftMassKg: value },
      };
    }
  }
}

/** Validate every draft. Only fields with a current error are returned. */
export function validateLabDrafts(
  drafts: LabDrafts,
  params: LabParams,
): LabFieldErrors {
  const errors: LabFieldErrors = {};
  for (const field of LAB_FIELDS) {
    const result = parseLabField(field, drafts[field], params);
    if (result.error) errors[field] = result.error;
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Pure parameter transforms shared by sliders, experiment controls, and tests
// ---------------------------------------------------------------------------

/** Set altitude, clamped to the current body's lab range. */
export function withAltitudeKm(params: LabParams, altitudeKm: number): LabParams {
  if (!Number.isFinite(altitudeKm)) return params;
  return {
    ...params,
    periapsisAltitudeKm: clampAltitudeToBody(params.bodyId, altitudeKm),
  };
}

/** Set eccentricity, clamped to the lab's [0, 0.9] range. */
export function withEccentricity(
  params: LabParams,
  eccentricity: number,
): LabParams {
  if (!Number.isFinite(eccentricity)) return params;
  return {
    ...params,
    eccentricity: clamp(
      eccentricity,
      LAB_ECCENTRICITY_LIMITS.min,
      LAB_ECCENTRICITY_LIMITS.max,
    ),
  };
}

/** Switch the central body, clamping altitude into the new body's lab range. */
export function withBodyId(
  params: LabParams,
  bodyId: CentralBodyId,
): LabParams {
  getCentralBody(bodyId);
  return {
    ...params,
    bodyId,
    periapsisAltitudeKm: clampAltitudeToBody(
      bodyId,
      params.periapsisAltitudeKm,
    ),
  };
}

/** Set spacecraft mass, clamped to the lab's mass range. */
export function withSpacecraftMassKg(
  params: LabParams,
  spacecraftMassKg: number,
): LabParams {
  if (!Number.isFinite(spacecraftMassKg)) return params;
  return {
    ...params,
    spacecraftMassKg: clamp(
      spacecraftMassKg,
      LAB_MASS_LIMITS.min,
      LAB_MASS_LIMITS.max,
    ),
  };
}

/** Set semi-major axis in km, converting it to the implied eccentricity. */
export function withSemiMajorAxisKm(
  params: LabParams,
  semiMajorAxisKm: number,
): LabParams {
  if (!Number.isFinite(semiMajorAxisKm)) return params;
  const bounds = semiMajorAxisBoundsKm(params);
  const clampedKm = clamp(semiMajorAxisKm, bounds.min, bounds.max);
  const eccentricity = clamp(
    eccentricityFromSemiMajorAxis({
      bodyId: params.bodyId,
      periapsisRadiusM: periapsisRadiusM(params),
      semiMajorAxisM: kilometresToMetres(clampedKm),
    }),
    LAB_ECCENTRICITY_LIMITS.min,
    LAB_ECCENTRICITY_LIMITS.max,
  );
  return { ...params, eccentricity };
}

/**
 * Set periapsis speed in km/s, converting it to the implied eccentricity.
 * Speeds outside the bound-orbit range are clamped to circular or e = 0.9.
 */
export function withPeriapsisSpeedKms(
  params: LabParams,
  periapsisSpeedKms: number,
): LabParams {
  if (!Number.isFinite(periapsisSpeedKms)) return params;
  const radiusM = periapsisRadiusM(params);
  const minMps = circularOrbitSpeedMps(params.bodyId, radiusM);
  const maxMps = maxBoundPeriapsisSpeedMps(params);
  const speedMps = clamp(
    kilometresPerSecondToMetresPerSecond(periapsisSpeedKms),
    minMps,
    maxMps,
  );
  const eccentricity = clamp(
    eccentricityFromPeriapsisSpeed({
      bodyId: params.bodyId,
      periapsisRadiusM: radiusM,
      periapsisSpeedMps: speedMps,
    }),
    LAB_ECCENTRICITY_LIMITS.min,
    LAB_ECCENTRICITY_LIMITS.max,
  );
  return { ...params, eccentricity };
}

// ---------------------------------------------------------------------------
// Graph sweeps (all values come from the orbital mechanics engine)
// ---------------------------------------------------------------------------

export interface CircularSweepPoint {
  altitudeKm: number;
  radiusKm: number;
  speedKms: number;
  periodMinutes: number;
}

/** Circular speed and period across the selected body's altitude range. */
export function circularAltitudeSweep(
  bodyId: CentralBodyId,
  sampleCount = 48,
): CircularSweepPoint[] {
  if (!Number.isInteger(sampleCount) || sampleCount < 2 || sampleCount > 240) {
    throw new RangeError("sampleCount must be an integer from 2 to 240.");
  }
  const body = getCentralBody(bodyId);
  const limit = LAB_ALTITUDE_LIMITS[bodyId];
  const points: CircularSweepPoint[] = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    const altitudeKm =
      limit.min + ((limit.max - limit.min) * index) / sampleCount;
    const radiusM = body.meanRadiusM + kilometresToMetres(altitudeKm);
    points.push({
      altitudeKm,
      radiusKm: metresToKilometres(radiusM),
      speedKms: metresPerSecondToKilometresPerSecond(
        circularOrbitSpeedMps(bodyId, radiusM),
      ),
      periodMinutes: secondsToMinutes(
        orbitalPeriodSeconds(bodyId, radiusM),
      ),
    });
  }
  return points;
}

export interface ForceSweepPoint {
  distanceKm: number;
  forceKn: number;
}

/**
 * Gravitational force on the spacecraft from the body's surface to the top of
 * the lab altitude range, as a function of distance from the body centre.
 */
export function forceDistanceSweep(
  bodyId: CentralBodyId,
  spacecraftMassKg: number,
  sampleCount = 48,
): ForceSweepPoint[] {
  if (!Number.isInteger(sampleCount) || sampleCount < 2 || sampleCount > 240) {
    throw new RangeError("sampleCount must be an integer from 2 to 240.");
  }
  const body = getCentralBody(bodyId);
  const limit = LAB_ALTITUDE_LIMITS[bodyId];
  const minRadiusM = body.meanRadiusM;
  const maxRadiusM = body.meanRadiusM + kilometresToMetres(limit.max);
  const points: ForceSweepPoint[] = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    const radiusM = minRadiusM + ((maxRadiusM - minRadiusM) * index) / sampleCount;
    points.push({
      distanceKm: metresToKilometres(radiusM),
      forceKn: newtonsToKilonewtons(
        gravitationalForceOnSpacecraftN(bodyId, spacecraftMassKg, radiusM),
      ),
    });
  }
  return points;
}

export interface SpeedProfilePoint {
  meanAnomalyDeg: number;
  speedKms: number;
  radiusKm: number;
}

/** Speed through one orbit from the Kepler propagation profile. */
export function speedProfileForChart(
  orbit: BoundOrbit,
  sampleCount = 72,
): SpeedProfilePoint[] {
  return orbitSpeedProfile(orbit, sampleCount).map((point) => ({
    meanAnomalyDeg: point.meanAnomalyDeg,
    speedKms: metresPerSecondToKilometresPerSecond(point.speedMps),
    radiusKm: metresToKilometres(point.radiusM),
  }));
}

// ---------------------------------------------------------------------------
// Dynamic explanations (built from actual engine results)
// ---------------------------------------------------------------------------

function formatKm(value: number): string {
  return `${formatAdaptive(value)} km`;
}

function formatSpeed(valueMps: number): string {
  return `${formatFixed(metresPerSecondToKilometresPerSecond(valueMps), 3)} km/s`;
}

function formatPeriodLong(periodSeconds: number): string {
  const minutes = secondsToMinutes(periodSeconds);
  const hours = secondsToHours(periodSeconds);
  return `${formatNumber(minutes, 1)} min (${formatNumber(periodSeconds, 0)} s; ${
    hours >= 10 ? formatNumber(hours, 1) : formatNumber(hours, 2)
  } h)`;
}

function formatEnergy(valueJPerKg: number): string {
  return `${formatNumber(valueJPerKg / 1e6, 2)} MJ/kg`;
}

function formatForce(forceN: number): string {
  return `${formatNumber(newtonsToKilonewtons(forceN), 2)} kN`;
}

const SUPERSCRIPTS: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻",
};

/** Scientific notation with superscript exponent, e.g. 3.9860 × 10¹⁴. */
export function formatMuScientific(muM3S2: number): string {
  const exponent = Math.floor(Math.log10(muM3S2));
  const mantissa = muM3S2 / 10 ** exponent;
  const exponentText = String(exponent)
    .split("")
    .map((character) => SUPERSCRIPTS[character] ?? character)
    .join("");
  return `${mantissa.toFixed(4)} × 10${exponentText}`;
}

export type LabResultMetricId =
  | "period"
  | "velocity"
  | "apsides"
  | "periapsis"
  | "apoapsis"
  | "eccentricity"
  | "energy"
  | "semiMajorAxis"
  | "escapeVelocity"
  | "force";

export interface LabResultMetric {
  id: LabResultMetricId;
  label: string;
  /** Calculated value with display units. */
  value: string;
  /** Short calculated context shown below the value. */
  detail: string;
  /** One-sentence meaning of the value. */
  meaning: string;
  equation: string;
  units: string;
  /** How this value responds to a change in the lab. */
  effect: string;
}

export interface LabResultMetrics {
  isCircular: boolean;
  bodyName: string;
  summary: string;
  core: readonly LabResultMetric[];
  extra: readonly LabResultMetric[];
}

/**
 * Build the adaptive results panel from engine outputs. Circular orbits show
 * one shared apsis value; elliptical orbits show separate periapsis and
 * apoapsis values. No orbital quantity is recalculated here: this function
 * only converts engine results for display and attaches explanatory copy.
 */
export function buildLabResultMetrics(
  orbit: BoundOrbit,
  params: LabParams,
): LabResultMetrics {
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
  const circularSpeedKms =
    circularOrbitSpeedMps(orbit.bodyId, orbit.periapsisRadiusM) / 1000;
  const escapeSpeedKms =
    escapeVelocityMps(orbit.bodyId, orbit.periapsisRadiusM) / 1000;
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

  const period: LabResultMetric = {
    id: "period",
    label: "Orbital period",
    value: `${formatNumber(periodMinutes, 1)} min`,
    detail: `${formatNumber(periodSeconds, 0)} s · ${formatNumber(periodHours, 2)} h`,
    meaning: "Time for the spacecraft to complete one full orbit.",
    equation: "T = 2π√(a³/μ)",
    units: "minutes (SI: seconds); 60 s = 1 min",
    effect: isCircular
      ? "Raise the altitude: r grows, so the period grows. Switch to a body with larger μ: the period shrinks."
      : "Increase eccentricity or altitude: a grows, so the period grows. The period depends on a, not on shape alone.",
  };

  const velocity: LabResultMetric = {
    id: "velocity",
    label: isCircular ? "Orbital velocity" : "Periapsis velocity",
    value: `${formatFixed(periapsisSpeedKms, 3)} km/s`,
    detail: isCircular
      ? "Constant around this circular orbit"
      : `Maximum speed · apoapsis ${formatFixed(apoapsisSpeedKms, 3)} km/s`,
    meaning: isCircular
      ? "The sideways speed that keeps the spacecraft at a constant radius."
      : "The fastest point in the orbit, where the spacecraft is closest to the body.",
    equation: isCircular
      ? "v = √(μ/r)"
      : "v_p = √(μ(1 + e)/r_p)",
    units: "km/s (SI: m/s); 1 km/s = 1,000 m/s",
    effect: isCircular
      ? "Raising the altitude lowers circular speed. At the same altitude, a larger μ means a higher speed."
      : "Raising periapsis velocity at a fixed periapsis altitude makes the ellipse longer and raises apoapsis.",
  };

  const apsides: LabResultMetric = {
    id: "apsides",
    label: "Periapsis / apoapsis altitude",
    value: `${formatNumber(periapsisAltitudeKm, 0)} km`,
    detail: `Circular: r_p = r_a = ${formatNumber(periapsisRadiusKm, 1)} km from centre`,
    meaning: "For a circle, the closest and farthest points are the same radius.",
    equation: "r_p = r_a = a = R + h",
    units: "km above the body's mean spherical surface",
    effect: "Raising the altitude moves the whole circle outward and lengthens the period. Add velocity to make a separate apoapsis.",
  };

  const periapsis: LabResultMetric = {
    id: "periapsis",
    label: "Periapsis altitude",
    value: `${formatNumber(periapsisAltitudeKm, 0)} km`,
    detail: `r_p = ${formatNumber(periapsisRadiusKm, 1)} km from centre · closest point`,
    meaning: "The lowest altitude in the orbit, where the spacecraft moves fastest.",
    equation: "r_p = a(1 − e)",
    units: "km above the body's mean spherical surface",
    effect: "Changing the altitude anchor moves periapsis. Increasing eccentricity at a fixed anchor keeps periapsis fixed and moves apoapsis.",
  };

  const apoapsis: LabResultMetric = {
    id: "apoapsis",
    label: "Apoapsis altitude",
    value: `${formatNumber(apoapsisAltitudeKm, 0)} km`,
    detail: `r_a = ${formatNumber(apoapsisRadiusKm, 1)} km from centre · ${formatFixed(apoapsisSpeedKms, 3)} km/s`,
    meaning: "The highest altitude in the orbit, where the spacecraft moves slowest.",
    equation: "r_a = a(1 + e)",
    units: "km above the body's mean spherical surface",
    effect: "Raising periapsis velocity or eccentricity at a fixed periapsis moves apoapsis farther out and lengthens the orbit.",
  };

  const eccentricity: LabResultMetric = {
    id: "eccentricity",
    label: "Eccentricity",
    value: formatFixed(orbit.eccentricity, 3),
    detail: isCircular
      ? "Circular orbit: e = 0"
      : `r_a / r_p = ${formatFixed(apoapsisRadiusKm / periapsisRadiusKm, 2)}`,
    meaning: "A unitless number that describes how stretched the orbit is.",
    equation: "e = (r_a − r_p) / (r_a + r_p)",
    units: "unitless; 0 is a circle, 0 < e < 1 is a bound ellipse (lab maximum 0.9)",
    effect: "At a fixed periapsis, raising eccentricity moves apoapsis outward, raises semi-major axis, and lengthens the period.",
  };

  const energy: LabResultMetric = {
    id: "energy",
    label: "Specific orbital energy",
    value: `${formatNumber(energyMJPerKg, 2)} MJ/kg`,
    detail: "Negative value → bound orbit",
    meaning: "Total mechanical energy per kilogram of spacecraft mass. Its sign shows whether the orbit is bound.",
    equation: "ε = v²/2 − μ/r = −μ/(2a)",
    units: "MJ/kg (SI: J/kg); 1 MJ/kg = 1,000,000 J/kg",
    effect: "Adding speed raises ε toward zero and makes the orbit larger. A bound orbit always has ε < 0; escape has ε = 0.",
  };

  const core: LabResultMetric[] = isCircular
    ? [period, velocity, apsides, eccentricity, energy]
    : [period, velocity, periapsis, apoapsis, eccentricity, energy];

  const extra: LabResultMetric[] = [
    {
      id: "semiMajorAxis",
      label: "Semi-major axis",
      value: `${formatNumber(semiMajorAxisKm, 1)} km`,
      detail: "Half the longest diameter of the orbit",
      meaning: "Average of the periapsis and apoapsis distances from the body centre. It sets the period.",
      equation: "a = (r_p + r_a) / 2;  T = 2π√(a³/μ)",
      units: "km from the body centre",
      effect: "Increasing a lengthens the period. For a circular orbit, a equals the orbit radius.",
    },
    {
      id: "escapeVelocity",
      label: "Escape velocity",
      value: `${formatFixed(escapeSpeedKms, 3)} km/s`,
      detail: `At periapsis radius · √2 × ${formatFixed(circularSpeedKms, 3)} km/s circular speed`,
      meaning: "Minimum speed needed to leave the body on an unbound path. It is shown for comparison only.",
      equation: "v_esc = √(2μ/r_p)",
      units: "km/s (SI: m/s)",
      effect: `Raising altitude lowers escape speed. This lab stops at e = ${formatFixed(LAB_ECCENTRICITY_LIMITS.max, 1)} and does not simulate unbound orbits.`,
    },
    {
      id: "force",
      label: "Gravitational force",
      value: `${formatNumber(forceKn, 2)} kN`,
      detail: isCircular
        ? `At every point · ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft`
        : `At periapsis (strongest) · ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft`,
      meaning: "The gravitational pull on the spacecraft. More mass means more force, but not a different orbit.",
      equation: "F = G·m₁·m₂ / r²",
      units: "kN (SI: N); 1 kN = 1,000 N",
      effect: "Force falls with distance squared and scales with spacecraft mass. Mass cancels from speed, period, and energy, so it does not change the orbit shape.",
    },
  ];

  return {
    isCircular,
    bodyName: body.name,
    summary: `${body.name} · ${isCircular ? "circular" : "elliptical"} orbit · e = ${formatFixed(orbit.eccentricity, 3)}`,
    core,
    extra,
  };
}

export function describeOrbitHeadline(orbit: BoundOrbit): string {
  const body = getCentralBody(orbit.bodyId);
  if (orbit.classification === "circular") {
    return `Circular orbit around ${body.name}`;
  }
  return `Elliptical orbit around ${body.name} · e = ${formatFixed(orbit.eccentricity, 2)}`;
}

export function describeCurrentOrbit(orbit: BoundOrbit): string {
  const body = getCentralBody(orbit.bodyId);
  const periapsisAltitude = metresToKilometres(orbit.periapsisAltitudeM);
  const periapsisRadius = metresToKilometres(orbit.periapsisRadiusM);
  const circularSpeed = circularOrbitSpeedMps(orbit.bodyId, orbit.periapsisRadiusM);

  if (orbit.classification === "circular") {
    return `Around ${body.name} at ${formatKm(periapsisAltitude)} altitude, the orbit is circular: the radius stays at ${formatKm(periapsisRadius)} from the centre, the speed stays at ${formatSpeed(circularSpeed)}, and one orbit takes ${formatPeriodLong(orbit.periodSeconds)}.`;
  }

  return `Around ${body.name} with the periapsis anchored at ${formatKm(periapsisAltitude)} altitude (r_p = ${formatKm(periapsisRadius)}), e = ${formatFixed(orbit.eccentricity, 3)} gives an apoapsis altitude of ${formatKm(metresToKilometres(orbit.apoapsisAltitudeM))} (r_a = ${formatKm(metresToKilometres(orbit.apoapsisRadiusM))}). Periapsis speed is ${formatSpeed(orbit.periapsisSpeedMps)} and apoapsis speed is ${formatSpeed(orbit.apoapsisSpeedMps)}; one orbit takes ${formatPeriodLong(orbit.periodSeconds)}.`;
}

export interface LabExplanation {
  title: string;
  paragraphs: string[];
}

/**
 * Explain the current orbit and the most recent input change using only
 * calculated values from the engine. Each call is a pure function of the
 * current orbit, lab parameters, and the last change.
 */
export function describeOrbitChange(
  orbit: BoundOrbit,
  params: LabParams,
  change: LabChange,
): LabExplanation {
  const body = getCentralBody(orbit.bodyId);
  const periapsisAltitudeKm = metresToKilometres(orbit.periapsisAltitudeM);
  const periapsisRadiusKm = metresToKilometres(orbit.periapsisRadiusM);
  const circularSpeed = circularOrbitSpeedMps(orbit.bodyId, orbit.periapsisRadiusM);
  const escapeSpeed = escapeVelocityMps(orbit.bodyId, orbit.periapsisRadiusM);
  const periapsisForce = gravitationalForceOnSpacecraftN(
    orbit.bodyId,
    params.spacecraftMassKg,
    orbit.periapsisRadiusM,
  );
  const apoapsisForce = gravitationalForceOnSpacecraftN(
    orbit.bodyId,
    params.spacecraftMassKg,
    orbit.apoapsisRadiusM,
  );

  switch (change.kind) {
    case "altitude": {
      const limit = LAB_ALTITUDE_LIMITS[orbit.bodyId];
      const delta =
        periapsisAltitudeKm + 100 <= limit.max
          ? 100
          : periapsisAltitudeKm - 100 >= limit.min
            ? -100
            : 0;
      let comparison = "";
      if (delta !== 0) {
        const nextParams = {
          ...params,
          periapsisAltitudeKm: periapsisAltitudeKm + delta,
        };
        const next = deriveLabOrbit(nextParams);
        const direction = delta > 0 ? "raise" : "lower";
        const target = periapsisAltitudeKm + delta;
        if (orbit.classification === "circular") {
          comparison =
            delta > 0
              ? ` If you raise the altitude by 100 km to ${formatKm(target)}, circular speed falls to ${formatSpeed(circularOrbitSpeedMps(next.bodyId, next.periapsisRadiusM))} and the period rises to ${formatPeriodLong(next.periodSeconds)}.`
              : ` If you lower the altitude by 100 km to ${formatKm(target)}, circular speed rises to ${formatSpeed(circularOrbitSpeedMps(next.bodyId, next.periapsisRadiusM))} and the period falls to ${formatPeriodLong(next.periodSeconds)}.`;
        } else {
          comparison = ` If you ${direction} the anchor by 100 km to ${formatKm(target)} at the same e = ${formatFixed(orbit.eccentricity, 2)}, periapsis speed becomes ${formatSpeed(next.periapsisSpeedMps)} and the period becomes ${formatPeriodLong(next.periodSeconds)}.`;
        }
      }
      const shapeNote =
        orbit.classification === "circular"
          ? "For a circular orbit, v = √(μ/r) and T = 2π√(r³/μ), so radius and period grow together while circular speed falls."
          : "With nonzero eccentricity, the altitude anchor fixes r_p and a = r_p/(1 − e), so moving the anchor shifts the whole ellipse.";
      return {
        title: `Altitude → ${formatKm(periapsisAltitudeKm)} periapsis`,
        paragraphs: [
          describeCurrentOrbit(orbit),
          `${shapeNote}${comparison}`,
        ],
      };
    }

    case "eccentricity": {
      const step = LAB_ECCENTRICITY_LIMITS.step;
      let comparison: string;
      if (orbit.eccentricity + step <= LAB_ECCENTRICITY_LIMITS.max + 1e-12) {
        const next = deriveLabOrbit({
          ...params,
          eccentricity: Math.min(
            LAB_ECCENTRICITY_LIMITS.max,
            orbit.eccentricity + step,
          ),
        });
        comparison = `One slider step higher (e = ${formatFixed(next.eccentricity, 2)}) would move apoapsis to ${formatKm(metresToKilometres(next.apoapsisAltitudeM))} altitude and change the period to ${formatPeriodLong(next.periodSeconds)}.`;
      } else {
        comparison =
          "This is the lab's maximum eccentricity (0.9). A bound orbit can approach e = 1, where apoapsis becomes arbitrarily far compared with periapsis.";
      }
      const geometry =
        orbit.classification === "circular"
          ? `With e = 0, r_p = r_a = a = ${formatKm(metresToKilometres(orbit.semiMajorAxisM))}; the orbit is circular.`
          : `With periapsis held at r_p = ${formatKm(periapsisRadiusKm)}, a = r_p/(1 − e) = ${formatKm(metresToKilometres(orbit.semiMajorAxisM))}, and r_a = a(1 + e) = ${formatKm(metresToKilometres(orbit.apoapsisRadiusM))}. Because a grew, the period is now ${formatPeriodLong(orbit.periodSeconds)}; the spacecraft moves at ${formatSpeed(orbit.periapsisSpeedMps)} at periapsis and ${formatSpeed(orbit.apoapsisSpeedMps)} at apoapsis.`;
      return {
        title: `Eccentricity → ${formatFixed(orbit.eccentricity, 2)}`,
        paragraphs: [
          describeCurrentOrbit(orbit),
          `${geometry} ${comparison}`,
        ],
      };
    }

    case "semiMajorAxis": {
      return {
        title: `Semi-major axis → ${formatKm(metresToKilometres(orbit.semiMajorAxisM))}`,
        paragraphs: [
          describeCurrentOrbit(orbit),
          `With the periapsis fixed at r_p = ${formatKm(periapsisRadiusKm)}, a semi-major axis of ${formatKm(metresToKilometres(orbit.semiMajorAxisM))} implies e = 1 − r_p/a = ${formatFixed(orbit.eccentricity, 3)}. The orbit's period is ${formatPeriodLong(orbit.periodSeconds)}, periapsis speed is ${formatSpeed(orbit.periapsisSpeedMps)}, and apoapsis speed is ${formatSpeed(orbit.apoapsisSpeedMps)}. A larger semi-major axis stretches the ellipse and lengthens the period.`,
        ],
      };
    }

    case "velocity": {
      const percentAboveCircular =
        ((orbit.periapsisSpeedMps - circularSpeed) / circularSpeed) * 100;
      const percentBelowEscape =
        ((escapeSpeed - orbit.periapsisSpeedMps) / escapeSpeed) * 100;
      const shapeText =
        orbit.classification === "circular"
          ? "Within input rounding this equals the local circular speed, so gravity supplies exactly the centripetal acceleration needed and the orbit is circular."
          : `That is ${formatFixed(percentAboveCircular, 1)}% above circular speed and ${formatFixed(percentBelowEscape, 1)}% below escape speed. The excess speed stretches the orbit into an ellipse with e = v_p²·r_p/μ − 1 = ${formatFixed(orbit.eccentricity, 3)} and apoapsis altitude ${formatKm(metresToKilometres(orbit.apoapsisAltitudeM))}.`;
      return {
        title: `Periapsis speed → ${formatSpeed(orbit.periapsisSpeedMps)}`,
        paragraphs: [
          describeCurrentOrbit(orbit),
          `At periapsis radius ${formatKm(periapsisRadiusKm)}, circular speed is ${formatSpeed(circularSpeed)} and escape speed is ${formatSpeed(escapeSpeed)}; the model's specific orbital energy is ${formatEnergy(orbit.specificEnergyJPerKg)}. ${shapeText} Angular momentum conservation makes the spacecraft slow to ${formatSpeed(orbit.apoapsisSpeedMps)} at apoapsis. Speeds at or above escape speed would give ε ≥ 0 and an unbound path, so the lab stops at e = ${formatFixed(LAB_ECCENTRICITY_LIMITS.max, 1)}.`,
        ],
      };
    }

    case "body": {
      const earth = getCentralBody("earth");
      const muRatio = body.muM3S2 / earth.muM3S2;
      const ratioText =
        body.id === "earth"
          ? `For comparison, Earth's μ is ${formatMuScientific(earth.muM3S2)} m³/s².`
          : `For comparison, ${body.name}'s μ is ${formatAdaptive(muRatio * 100)}% of Earth's (${formatMuScientific(earth.muM3S2)} m³/s²).`;
      return {
        title: `Central body → ${body.name}`,
        paragraphs: [
          describeCurrentOrbit(orbit),
          `You switched the central body to ${body.name}: μ = ${formatMuScientific(body.muM3S2)} m³/s², mean radius R = ${formatKm(metresToKilometres(body.meanRadiusM))}. At the current periapsis radius r_p = ${formatKm(periapsisRadiusKm)}, circular speed is ${formatSpeed(circularSpeed)}, escape speed is ${formatSpeed(escapeSpeed)}, and gravity on the ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft is ${formatForce(periapsisForce)}. ${ratioText} Because v = √(μ/r), a larger μ raises speed and shortens the period, while a larger radius lowers speed.`,
        ],
      };
    }

    case "mass": {
      const sameRadius =
        Math.abs(orbit.apoapsisRadiusM - orbit.periapsisRadiusM) < 1;
      const forceText = sameRadius
        ? `At the orbit radius r = ${formatKm(periapsisRadiusKm)}, the gravitational force is F = G·m₁·m₂/r² = ${formatForce(periapsisForce)}.`
        : `At periapsis (r_p = ${formatKm(periapsisRadiusKm)}) the force is ${formatForce(periapsisForce)}; at apoapsis (r_a = ${formatKm(metresToKilometres(orbit.apoapsisRadiusM))}) it is ${formatForce(apoapsisForce)}.`;
      return {
        title: `Spacecraft mass → ${formatNumber(params.spacecraftMassKg, 0)} kg`,
        paragraphs: [
          forceText,
          "In this two-body model the spacecraft is a test particle: spacecraft mass cancels from gravitational acceleration (a = μ/r²), orbital speed, period, and specific energy, so the trajectory does not change. The force readout and the Gravitational force vs distance graph scale in direct proportion to mass.",
        ],
      };
    }

    case "mission": {
      const source = change.label ?? "a published mission profile";
      return {
        title: `Mission starting orbit → ${formatKm(periapsisAltitudeKm)}`,
        paragraphs: [
          describeCurrentOrbit(orbit),
          `Loaded from ${source}: the published altitude sets the circular periapsis altitude, with e = 0 and Earth as the central body. The other inputs keep their lab defaults. The profile is a static snapshot; every value here is recalculated by the two-body model. Inclination and RAAN are not inputs to this planar lab, so use the circular orbit lab to study them.`,
        ],
      };
    }

    case "experiment":
      return {
        title: describeOrbitHeadline(orbit),
        paragraphs: [
          describeCurrentOrbit(orbit),
          `${change.label ? `Experiment setup loaded: ${change.label}.` : "Experiment setup loaded."} Use the experiment's control and compare the changing readouts. At this periapsis radius, circular speed is ${formatSpeed(circularSpeed)}, escape speed is ${formatSpeed(escapeSpeed)}, and specific orbital energy is ${formatEnergy(orbit.specificEnergyJPerKg)}.`,
        ],
      };

    case "reset":
      return {
        title: describeOrbitHeadline(orbit),
        paragraphs: [
          describeCurrentOrbit(orbit),
          `All lab inputs returned to their defaults: ${body.name}, ${formatKm(periapsisAltitudeKm)} periapsis altitude, e = 0, and a ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft. Circular speed here is ${formatSpeed(circularSpeed)}, escape speed is ${formatSpeed(escapeSpeed)}, and specific orbital energy is ${formatEnergy(orbit.specificEnergyJPerKg)}.`,
        ],
      };

    case "initial":
    default:
      return {
        title: describeOrbitHeadline(orbit),
        paragraphs: [
          describeCurrentOrbit(orbit),
          `Every value comes from the two-body model. At this periapsis radius, circular speed is ${formatSpeed(circularSpeed)}, escape speed is ${formatSpeed(escapeSpeed)}, specific orbital energy is ${formatEnergy(orbit.specificEnergyJPerKg)}, and gravity on the ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft is ${formatForce(periapsisForce)}. Change a control to see how the orbit responds.`,
        ],
      };
  }
}
