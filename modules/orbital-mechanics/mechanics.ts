/**
 * Two-body orbital mechanics in SI units.
 *
 * Assumptions: the central body is a fixed point mass surrounded by a
 * spherically symmetric gravity field, and the orbiting spacecraft is a test
 * particle small compared with the central body. The model omits atmospheric
 * drag, Earth's oblateness (J2), third-body gravity, solar radiation pressure,
 * thrust, and relativity.
 *
 * Inputs are validated and invalid operations throw RangeError. All returned
 * values use metres, seconds, kilograms, newtons, and joules per kilogram.
 */

import {
  GRAVITATIONAL_CONSTANT_SI,
  getCentralBody,
  type CentralBody,
  type CentralBodyId,
} from "./constants";

export type OrbitClassification = "circular" | "elliptical";

/**
 * Eccentricities below this threshold are treated as circular in the
 * classification label. This only affects wording; formulas still use the
 * exact eccentricity value.
 */
export const CIRCULAR_ECCENTRICITY_TOLERANCE = 1e-6;

const TWO_PI = Math.PI * 2;

export interface BoundOrbit {
  bodyId: CentralBodyId;
  /** Standard gravitational parameter of the central body, m^3/s^2. */
  muM3S2: number;
  /** Central-body mass implied by mu / G, kg. */
  primaryMassKg: number;
  /** Central-body mean radius used for altitude, m. */
  bodyMeanRadiusM: number;
  /** Semi-major axis a, m. */
  semiMajorAxisM: number;
  /** Eccentricity e in [0, 1). Zero is a circle. */
  eccentricity: number;
  /** Periapsis distance from the body centre, a(1 - e), m. */
  periapsisRadiusM: number;
  /** Apoapsis distance from the body centre, a(1 + e), m. */
  apoapsisRadiusM: number;
  /** Periapsis altitude above the spherical surface, r_p - R, m. */
  periapsisAltitudeM: number;
  /** Apoapsis altitude above the spherical surface, r_a - R, m. */
  apoapsisAltitudeM: number;
  /** Orbital period T = 2*pi*sqrt(a^3 / mu), s. */
  periodSeconds: number;
  /** Mean motion n = sqrt(mu / a^3), rad/s. */
  meanMotionRadPerS: number;
  /** Speed at periapsis, m/s. */
  periapsisSpeedMps: number;
  /** Speed at apoapsis, m/s. */
  apoapsisSpeedMps: number;
  /** Specific orbital energy epsilon = -mu / (2a), J/kg. */
  specificEnergyJPerKg: number;
  classification: OrbitClassification;
}

export interface OrbitFromPeriapsisInput {
  bodyId: CentralBodyId;
  /** Periapsis distance from the body centre, m. Must exceed mean radius. */
  periapsisRadiusM: number;
  /** Eccentricity in [0, 1). Zero gives a circular orbit. */
  eccentricity: number;
}

export interface OrbitFromSemiMajorAxisInput {
  bodyId: CentralBodyId;
  /** Semi-major axis a > 0, m. */
  semiMajorAxisM: number;
  /** Eccentricity in [0, 1). Zero gives a circular orbit. */
  eccentricity: number;
}

export interface EccentricityFromSpeedInput {
  bodyId: CentralBodyId;
  /** Periapsis distance from the body centre, m. */
  periapsisRadiusM: number;
  /** Tangential speed at periapsis, m/s. */
  periapsisSpeedMps: number;
}

export interface EccentricityFromSemiMajorAxisInput {
  bodyId: CentralBodyId;
  /** Periapsis distance from the body centre, m. */
  periapsisRadiusM: number;
  /** Semi-major axis at least as large as the periapsis radius, m. */
  semiMajorAxisM: number;
}

function assertFinite(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

function assertPositive(value: number, name: string): void {
  assertFinite(value, name);
  if (value <= 0) {
    throw new RangeError(`${name} must be greater than zero.`);
  }
}

function assertEccentricity(eccentricity: number): void {
  assertFinite(eccentricity, "eccentricity");
  if (eccentricity < 0 || eccentricity >= 1) {
    throw new RangeError("eccentricity must satisfy 0 <= e < 1 for a bound orbit.");
  }
}

function classify(eccentricity: number): OrbitClassification {
  return eccentricity < CIRCULAR_ECCENTRICITY_TOLERANCE
    ? "circular"
    : "elliptical";
}

function buildBoundOrbit(
  body: CentralBody,
  semiMajorAxisM: number,
  eccentricity: number,
): BoundOrbit {
  assertPositive(semiMajorAxisM, "semiMajorAxisM");
  assertEccentricity(eccentricity);

  const periapsisRadiusM = semiMajorAxisM * (1 - eccentricity);
  const apoapsisRadiusM = semiMajorAxisM * (1 + eccentricity);

  if (!Number.isFinite(periapsisRadiusM) || !Number.isFinite(apoapsisRadiusM)) {
    throw new RangeError("Orbit radii are not finite for these inputs.");
  }

  if (periapsisRadiusM <= body.meanRadiusM) {
    throw new RangeError(
      `Periapsis lies at or below the surface of ${body.name}. Increase periapsis altitude or lower eccentricity.`,
    );
  }

  const mu = body.muM3S2;
  const oneMinusE = 1 - eccentricity;
  const onePlusE = 1 + eccentricity;
  const periodSeconds =
    TWO_PI * Math.sqrt((semiMajorAxisM * semiMajorAxisM * semiMajorAxisM) / mu);
  const meanMotionRadPerS = Math.sqrt(mu / (semiMajorAxisM ** 3));

  if (
    !Number.isFinite(periodSeconds) ||
    !Number.isFinite(meanMotionRadPerS) ||
    periodSeconds <= 0
  ) {
    throw new RangeError("Orbital period is not finite for these inputs.");
  }

  const periapsisSpeedMps = Math.sqrt(
    (mu * onePlusE) / (semiMajorAxisM * oneMinusE),
  );
  const apoapsisSpeedMps = Math.sqrt(
    (mu * (1 - eccentricity)) / (semiMajorAxisM * onePlusE),
  );
  const specificEnergyJPerKg = -mu / (2 * semiMajorAxisM);

  return Object.freeze({
    bodyId: body.id,
    muM3S2: mu,
    primaryMassKg: body.massKg,
    bodyMeanRadiusM: body.meanRadiusM,
    semiMajorAxisM,
    eccentricity,
    periapsisRadiusM,
    apoapsisRadiusM,
    periapsisAltitudeM: periapsisRadiusM - body.meanRadiusM,
    apoapsisAltitudeM: apoapsisRadiusM - body.meanRadiusM,
    periodSeconds,
    meanMotionRadPerS,
    periapsisSpeedMps,
    apoapsisSpeedMps,
    specificEnergyJPerKg,
    classification: classify(eccentricity),
  });
}

/**
 * Build a bound circular or elliptical orbit anchored at a given periapsis
 * radius. The periapsis must lie above the spherical body surface.
 */
export function createBoundOrbitFromPeriapsis({
  bodyId,
  periapsisRadiusM,
  eccentricity,
}: OrbitFromPeriapsisInput): BoundOrbit {
  const body = getCentralBody(bodyId);
  assertFinite(periapsisRadiusM, "periapsisRadiusM");
  if (periapsisRadiusM <= body.meanRadiusM) {
    throw new RangeError(
      `Periapsis radius must be above the mean radius of ${body.name}.`,
    );
  }
  assertEccentricity(eccentricity);

  const semiMajorAxisM = periapsisRadiusM / (1 - eccentricity);
  return buildBoundOrbit(body, semiMajorAxisM, eccentricity);
}

/**
 * Build a bound circular or elliptical orbit from semi-major axis and
 * eccentricity. Rejects shapes whose periapsis would intersect the body.
 */
export function createBoundOrbitFromSemiMajorAxis({
  bodyId,
  semiMajorAxisM,
  eccentricity,
}: OrbitFromSemiMajorAxisInput): BoundOrbit {
  const body = getCentralBody(bodyId);
  return buildBoundOrbit(body, semiMajorAxisM, eccentricity);
}

/** Circular orbital speed v = sqrt(mu / r) for a radius r > 0, m/s. */
export function circularOrbitSpeedMps(
  bodyId: CentralBodyId,
  radiusM: number,
): number {
  const body = getCentralBody(bodyId);
  assertPositive(radiusM, "radiusM");
  return Math.sqrt(body.muM3S2 / radiusM);
}

/** Escape speed v_esc = sqrt(2*mu / r) at radius r > 0, m/s. */
export function escapeVelocityMps(
  bodyId: CentralBodyId,
  radiusM: number,
): number {
  const body = getCentralBody(bodyId);
  assertPositive(radiusM, "radiusM");
  return Math.sqrt((2 * body.muM3S2) / radiusM);
}

/** Orbital period T = 2*pi*sqrt(a^3 / mu) for a bound orbit, seconds. */
export function orbitalPeriodSeconds(
  bodyId: CentralBodyId,
  semiMajorAxisM: number,
): number {
  const body = getCentralBody(bodyId);
  assertPositive(semiMajorAxisM, "semiMajorAxisM");
  const period =
    TWO_PI * Math.sqrt((semiMajorAxisM * semiMajorAxisM * semiMajorAxisM) / body.muM3S2);
  if (!Number.isFinite(period)) {
    throw new RangeError("Orbital period is not finite for these inputs.");
  }
  return period;
}

/** Newtonian gravitational force F = G*m1*m2 / r^2, newtons. */
export function gravitationalForceN(
  primaryMassKg: number,
  secondaryMassKg: number,
  distanceM: number,
): number {
  assertPositive(primaryMassKg, "primaryMassKg");
  assertPositive(secondaryMassKg, "secondaryMassKg");
  assertPositive(distanceM, "distanceM");
  return (
    (GRAVITATIONAL_CONSTANT_SI * primaryMassKg * secondaryMassKg) /
    (distanceM * distanceM)
  );
}

/** Gravitational force on a spacecraft at radius r from a central body, N. */
export function gravitationalForceOnSpacecraftN(
  bodyId: CentralBodyId,
  spacecraftMassKg: number,
  radiusM: number,
): number {
  const body = getCentralBody(bodyId);
  return gravitationalForceN(body.massKg, spacecraftMassKg, radiusM);
}

/**
 * Specific orbital energy epsilon = v^2/2 - mu/r, J/kg. Negative energy means
 * a bound orbit; zero is parabolic escape; positive energy is unbound.
 */
export function specificOrbitalEnergyJPerKg(
  bodyId: CentralBodyId,
  radiusM: number,
  speedMps: number,
): number {
  const body = getCentralBody(bodyId);
  assertPositive(radiusM, "radiusM");
  assertFinite(speedMps, "speedMps");
  if (speedMps < 0) {
    throw new RangeError("speedMps must be zero or greater.");
  }
  return (speedMps * speedMps) / 2 - body.muM3S2 / radiusM;
}

/**
 * Vis-viva speed v = sqrt(mu * (2/r - 1/a)) at radius r on a bound orbit with
 * semi-major axis a, m/s. Throws RangeError if the radicand is not positive.
 */
export function visVivaSpeedMps(
  bodyId: CentralBodyId,
  radiusM: number,
  semiMajorAxisM: number,
): number {
  const body = getCentralBody(bodyId);
  assertPositive(radiusM, "radiusM");
  assertPositive(semiMajorAxisM, "semiMajorAxisM");
  const term = 2 / radiusM - 1 / semiMajorAxisM;
  if (term <= 0) {
    throw new RangeError(
      "Radius is outside the bound-orbit range for this semi-major axis.",
    );
  }
  return Math.sqrt(body.muM3S2 * term);
}

/**
 * Tangential speed at periapsis for a bound orbit with a fixed periapsis
 * radius and eccentricity, m/s.
 */
export function periapsisSpeedForEccentricity(
  bodyId: CentralBodyId,
  periapsisRadiusM: number,
  eccentricity: number,
): number {
  return createBoundOrbitFromPeriapsis({
    bodyId,
    periapsisRadiusM,
    eccentricity,
  }).periapsisSpeedMps;
}

/**
 * Eccentricity implied by a tangential periapsis speed for a bound orbit.
 * The speed must be at least the local circular speed and below the local
 * escape speed. A higher speed at the same periapsis stretches the ellipse.
 */
export function eccentricityFromPeriapsisSpeed({
  bodyId,
  periapsisRadiusM,
  periapsisSpeedMps,
}: EccentricityFromSpeedInput): number {
  const body = getCentralBody(bodyId);
  assertFinite(periapsisRadiusM, "periapsisRadiusM");
  if (periapsisRadiusM <= body.meanRadiusM) {
    throw new RangeError(
      `Periapsis radius must be above the mean radius of ${body.name}.`,
    );
  }
  assertFinite(periapsisSpeedMps, "periapsisSpeedMps");
  if (periapsisSpeedMps < 0) {
    throw new RangeError("periapsisSpeedMps must be zero or greater.");
  }

  const circularSpeed = circularOrbitSpeedMps(bodyId, periapsisRadiusM);
  const escapeSpeed = escapeVelocityMps(bodyId, periapsisRadiusM);
  if (periapsisSpeedMps < circularSpeed || periapsisSpeedMps >= escapeSpeed) {
    throw new RangeError(
      "Periapsis speed must be at least circular speed and below escape speed for a bound orbit.",
    );
  }

  const raw =
    (periapsisSpeedMps * periapsisSpeedMps * periapsisRadiusM) /
      body.muM3S2 -
    1;
  const eccentricity = raw < 0 && raw > -1e-12 ? 0 : raw;
  if (!(eccentricity >= 0 && eccentricity < 1)) {
    throw new RangeError(
      "Periapsis speed does not produce a bound elliptical orbit.",
    );
  }
  return eccentricity;
}

/**
 * Eccentricity for a fixed periapsis radius and semi-major axis (a >= r_p):
 * e = 1 - r_p / a. A larger semi-major axis means a more elongated ellipse.
 */
export function eccentricityFromSemiMajorAxis({
  bodyId,
  periapsisRadiusM,
  semiMajorAxisM,
}: EccentricityFromSemiMajorAxisInput): number {
  const body = getCentralBody(bodyId);
  assertFinite(periapsisRadiusM, "periapsisRadiusM");
  if (periapsisRadiusM <= body.meanRadiusM) {
    throw new RangeError(
      `Periapsis radius must be above the mean radius of ${body.name}.`,
    );
  }
  assertPositive(semiMajorAxisM, "semiMajorAxisM");
  if (semiMajorAxisM < periapsisRadiusM) {
    throw new RangeError(
      "Semi-major axis must be at least the periapsis radius for a bound orbit.",
    );
  }
  const raw = 1 - periapsisRadiusM / semiMajorAxisM;
  const eccentricity = raw < 0 && raw > -1e-12 ? 0 : raw;
  if (!(eccentricity >= 0 && eccentricity < 1)) {
    throw new RangeError("Semi-major axis does not produce a bound orbit.");
  }
  return eccentricity;
}
