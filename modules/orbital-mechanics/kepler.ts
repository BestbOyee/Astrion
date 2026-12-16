/**
 * Keplerian propagation for bound circular and elliptical orbits.
 *
 * The orbit is planar, with the central body at one focus and periapsis on
 * the +x axis. Position is found from the eccentric anomaly E, which solves
 * Kepler's equation M = E - e*sin(E), where M = n*t is the mean anomaly.
 * Time is always passed in by the caller; this module keeps no clock state.
 */

import type { BoundOrbit } from "./mechanics";
import { radiansToDegrees } from "./units";

const TWO_PI = Math.PI * 2;

export interface KeplerState {
  elapsedSeconds: number;
  /** Mean anomaly M in [0, 2*pi), rad. */
  meanAnomalyRad: number;
  /** Eccentric anomaly E in [0, 2*pi), rad. */
  eccentricAnomalyRad: number;
  /** True anomaly nu in [0, 2*pi), rad, measured from periapsis. */
  trueAnomalyRad: number;
  /** Fraction of one period elapsed, in [0, 1). */
  orbitFraction: number;
  radiusM: number;
  altitudeM: number;
  /** Instantaneous speed from the propagated velocity vector, m/s. */
  speedMps: number;
  /** Position in the orbital plane relative to the central body, m. */
  positionM: { xM: number; yM: number };
  /** Velocity in the orbital plane, m/s. */
  velocityMps: { xMps: number; yMps: number };
}

export interface OrbitPlanePointM {
  xM: number;
  yM: number;
}

export interface OrbitSpeedPoint {
  meanAnomalyDeg: number;
  radiusM: number;
  speedMps: number;
  trueAnomalyDeg: number;
}

function assertFinite(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

function assertSampleCount(sampleCount: number, max: number): void {
  if (
    typeof sampleCount !== "number" ||
    !Number.isInteger(sampleCount) ||
    sampleCount < 8 ||
    sampleCount > max
  ) {
    throw new RangeError(
      `sampleCount must be an integer from 8 to ${max}.`,
    );
  }
}

function normalizeAngle(angleRad: number): number {
  const wrapped = angleRad % TWO_PI;
  return wrapped < 0 ? wrapped + TWO_PI : wrapped;
}

/**
 * Solve Kepler's equation E - e*sin(E) = M for the eccentric anomaly E.
 * Uses a bracketed Newton iteration so it stays reliable for eccentricities
 * near 1. Returns E in [0, 2*pi).
 */
export function solveKeplerEquation(
  meanAnomalyRad: number,
  eccentricity: number,
): number {
  assertFinite(meanAnomalyRad, "meanAnomalyRad");
  assertFinite(eccentricity, "eccentricity");
  if (eccentricity < 0 || eccentricity >= 1) {
    throw new RangeError(
      "eccentricity must satisfy 0 <= e < 1 for a bound orbit.",
    );
  }

  const meanAnomaly = normalizeAngle(meanAnomalyRad);
  if (eccentricity === 0) return meanAnomaly;
  if (meanAnomaly === 0) return 0;

  // f(E) = E - e*sin(E) - M is strictly increasing for e < 1 with roots in
  // [0, 2*pi). Keep a bracket and fall back to bisection if Newton leaves it.
  let low = 0;
  let high = TWO_PI;
  let eccentricAnomaly = meanAnomaly + eccentricity * Math.sin(meanAnomaly);
  if (eccentricAnomaly <= low || eccentricAnomaly >= high) {
    eccentricAnomaly = Math.PI;
  }

  for (let iteration = 0; iteration < 60; iteration += 1) {
    const residual =
      eccentricAnomaly -
      eccentricity * Math.sin(eccentricAnomaly) -
      meanAnomaly;
    if (Math.abs(residual) < 1e-13) return eccentricAnomaly;

    if (residual < 0) {
      low = eccentricAnomaly;
    } else {
      high = eccentricAnomaly;
    }

    const derivative = 1 - eccentricity * Math.cos(eccentricAnomaly);
    let next = eccentricAnomaly - residual / derivative;
    if (!Number.isFinite(next) || next <= low || next >= high) {
      next = (low + high) / 2;
    }
    if (Math.abs(next - eccentricAnomaly) < 1e-14) return next;
    eccentricAnomaly = next;
  }

  return eccentricAnomaly;
}

/**
 * Propagate a bound orbit to a simulation time elapsed since periapsis
 * passage, seconds. Returns position, velocity, radius, and anomalies.
 */
export function propagateBoundOrbit(
  orbit: BoundOrbit,
  elapsedSeconds: number,
): KeplerState {
  assertFinite(elapsedSeconds, "elapsedSeconds");

  const meanMotion = orbit.meanMotionRadPerS;
  const meanAnomalyRad = normalizeAngle(meanMotion * elapsedSeconds);
  const eccentricAnomalyRad = solveKeplerEquation(
    meanAnomalyRad,
    orbit.eccentricity,
  );

  const eccentricity = orbit.eccentricity;
  const semiMajorAxis = orbit.semiMajorAxisM;
  const cosE = Math.cos(eccentricAnomalyRad);
  const sinE = Math.sin(eccentricAnomalyRad);
  const oneMinusECosE = 1 - eccentricity * cosE;
  const sqrtOneMinusESquared = Math.sqrt(1 - eccentricity * eccentricity);

  const radiusM = semiMajorAxis * oneMinusECosE;
  const xM = semiMajorAxis * (cosE - eccentricity);
  const yM = semiMajorAxis * sqrtOneMinusESquared * sinE;

  const speedFactor = (semiMajorAxis * meanMotion) / oneMinusECosE;
  const xMps = -speedFactor * sinE;
  const yMps = speedFactor * sqrtOneMinusESquared * cosE;
  const speedMps = Math.hypot(xMps, yMps);

  const trueAnomalyRad = normalizeAngle(
    Math.atan2(sqrtOneMinusESquared * sinE, cosE - eccentricity),
  );

  return Object.freeze({
    elapsedSeconds,
    meanAnomalyRad,
    eccentricAnomalyRad,
    trueAnomalyRad,
    orbitFraction: meanAnomalyRad / TWO_PI,
    radiusM,
    altitudeM: radiusM - orbit.bodyMeanRadiusM,
    speedMps,
    positionM: Object.freeze({ xM, yM }),
    velocityMps: Object.freeze({ xMps, yMps }),
  });
}

/**
 * Sample a closed path around a bound orbit in its plane, in metres relative
 * to the central body. Points are spaced evenly in eccentric anomaly, which
 * keeps the drawing smooth near periapsis for highly eccentric orbits. This
 * is a geometry sample, not a time-spaced telemetry sample. Returns
 * sampleCount + 1 points; the last point equals the first to close the path.
 */
export function orbitPlanePointsM(
  orbit: BoundOrbit,
  sampleCount = 192,
): OrbitPlanePointM[] {
  assertSampleCount(sampleCount, 2000);
  const eccentricity = orbit.eccentricity;
  const semiMajorAxis = orbit.semiMajorAxisM;
  const sqrtOneMinusESquared = Math.sqrt(1 - eccentricity * eccentricity);
  const points: OrbitPlanePointM[] = [];

  for (let index = 0; index <= sampleCount; index += 1) {
    if (index === sampleCount) {
      points.push({ ...points[0] });
    } else {
      const eccentricAnomalyRad = (TWO_PI * index) / sampleCount;
      points.push({
        xM:
          semiMajorAxis * (Math.cos(eccentricAnomalyRad) - eccentricity),
        yM:
          semiMajorAxis * sqrtOneMinusESquared * Math.sin(eccentricAnomalyRad),
      });
    }
  }
  return points;
}

/**
 * Sample radius and speed through one complete orbit for graphs. Points are
 * spaced evenly in mean anomaly from 0 to 360 degrees; the calculation uses
 * the propagated Kepler state, not an arbitrary curve.
 */
export function orbitSpeedProfile(
  orbit: BoundOrbit,
  sampleCount = 72,
): OrbitSpeedPoint[] {
  assertSampleCount(sampleCount, 720);
  const points: OrbitSpeedPoint[] = [];

  for (let index = 0; index <= sampleCount; index += 1) {
    const meanAnomalyDeg = (360 * index) / sampleCount;
    const meanAnomalyRad = normalizeAngle((TWO_PI * index) / sampleCount);
    const eccentricAnomaly = solveKeplerEquation(
      meanAnomalyRad,
      orbit.eccentricity,
    );
    const radiusM =
      orbit.semiMajorAxisM *
      (1 - orbit.eccentricity * Math.cos(eccentricAnomaly));
    const sqrtOneMinusESquared = Math.sqrt(
      1 - orbit.eccentricity * orbit.eccentricity,
    );
    const trueAnomalyRad = normalizeAngle(
      Math.atan2(
        sqrtOneMinusESquared * Math.sin(eccentricAnomaly),
        Math.cos(eccentricAnomaly) - orbit.eccentricity,
      ),
    );
    const speedMps = Math.sqrt(
      orbit.muM3S2 * (2 / radiusM - 1 / orbit.semiMajorAxisM),
    );

    points.push({
      meanAnomalyDeg,
      radiusM,
      speedMps,
      trueAnomalyDeg: radiansToDegrees(trueAnomalyRad),
    });
  }

  return points;
}
