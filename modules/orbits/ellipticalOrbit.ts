import {
  EARTH_MEAN_RADIUS_KM,
  EARTH_MU_KM3_S2,
  MAX_CIRCULAR_ALTITUDE_KM,
  MIN_CIRCULAR_ALTITUDE_KM,
} from "./constants";

/**
 * Elliptical two-body orbit model around a spherical Earth.
 *
 * Units: kilometres (km), seconds (s), radians (rad), km/s, and km²/s².
 * A bound orbit is an ellipse with Earth at one focus. It is described by its
 * perigee and apogee altitudes above the spherical Earth surface.
 *
 * Governing equations:
 *   r_p = R_earth + h_p,  r_a = R_earth + h_a
 *   a = (r_p + r_a) / 2,  e = (r_a - r_p) / (r_a + r_p)
 *   b = a * sqrt(1 - e^2),  c = a * e
 *   T = 2 * pi * sqrt(a^3 / mu)          (Kepler's third law)
 *   v_p = sqrt(mu (1 + e) / (a (1 - e)))
 *   v_a = sqrt(mu (1 - e) / (a (1 + e)))
 *   v(r) = sqrt(mu (2 / r - 1 / a))      (vis-viva equation)
 *   epsilon = v^2 / 2 - mu / r = -mu / (2 a)
 *
 * The model ignores inclination, Earth's oblateness (J2), drag, third-body
 * gravity, and thrust. Burn estimates assume instantaneous tangential impulses
 * in the orbital plane.
 */

export interface EllipticalOrbitInput {
  /** Perigee altitude above the spherical Earth surface, km. */
  perigeeAltitudeKm: number;
  /** Apogee altitude above the spherical Earth surface, km. Must be >= perigee. */
  apogeeAltitudeKm: number;
}

/** A validated bound elliptical orbit in the two-body model. */
export interface EllipticalOrbit {
  perigeeAltitudeKm: number;
  apogeeAltitudeKm: number;
  /** Closest distance from Earth's centre, km. */
  perigeeRadiusKm: number;
  /** Farthest distance from Earth's centre, km. */
  apogeeRadiusKm: number;
  semiMajorAxisKm: number;
  semiMinorAxisKm: number;
  /** Dimensionless eccentricity in [0, 1). Zero means a circular orbit. */
  eccentricity: number;
  /** Distance from the ellipse centre to either focus, c = a e, km. */
  focalDistanceKm: number;
  /** Speed at perigee, km/s. */
  perigeeSpeedKmPerSecond: number;
  /** Speed at apogee, km/s. */
  apogeeSpeedKmPerSecond: number;
  /** Orbital period from Kepler's third law, seconds. */
  periodSeconds: number;
  /** Half the orbital period: time from perigee to apogee, seconds. */
  halfPeriodSeconds: number;
  /** Mean motion n = sqrt(mu / a^3), rad/s. */
  meanMotionRadPerSec: number;
  /**
   * Specific orbital energy epsilon = v^2 / 2 - mu / r = -mu / (2 a),
   * km²/s². One km²/s² equals one MJ/kg. Bound orbits always have negative
   * energy; a larger semi-major axis has energy closer to zero.
   */
  specificEnergyKm2S2: number;
}

/** One point on the elliptical orbit in the orbital plane, km. */
export interface EllipsePlanePoint {
  /** Perigee lies on +x; Earth's centre is the origin. */
  xKm: number;
  yKm: number;
}

function assertFiniteNumber(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

function assertSampleCount(sampleCount: number): void {
  if (
    !Number.isInteger(sampleCount) ||
    sampleCount < 8 ||
    sampleCount > 2000
  ) {
    throw new RangeError("sampleCount must be an integer between 8 and 2000.");
  }
}

/**
 * Validate inputs and build an elliptical-orbit model.
 *
 * Perigee and apogee altitudes must lie inside the module altitude domain
 * (100–100000 km), and apogee must be at least perigee. Equal altitudes give
 * a circular orbit with eccentricity zero.
 */
export function createEllipticalOrbit(
  input: EllipticalOrbitInput,
): EllipticalOrbit {
  if (typeof input !== "object" || input === null) {
    throw new RangeError("Elliptical orbit input must be an object.");
  }

  const { perigeeAltitudeKm, apogeeAltitudeKm } = input;
  assertFiniteNumber(perigeeAltitudeKm, "perigeeAltitudeKm");
  assertFiniteNumber(apogeeAltitudeKm, "apogeeAltitudeKm");

  if (
    perigeeAltitudeKm < MIN_CIRCULAR_ALTITUDE_KM ||
    perigeeAltitudeKm > MAX_CIRCULAR_ALTITUDE_KM
  ) {
    throw new RangeError(
      `perigeeAltitudeKm must be between ${MIN_CIRCULAR_ALTITUDE_KM} and ${MAX_CIRCULAR_ALTITUDE_KM} km.`,
    );
  }
  if (
    apogeeAltitudeKm < MIN_CIRCULAR_ALTITUDE_KM ||
    apogeeAltitudeKm > MAX_CIRCULAR_ALTITUDE_KM
  ) {
    throw new RangeError(
      `apogeeAltitudeKm must be between ${MIN_CIRCULAR_ALTITUDE_KM} and ${MAX_CIRCULAR_ALTITUDE_KM} km.`,
    );
  }
  if (apogeeAltitudeKm < perigeeAltitudeKm) {
    throw new RangeError(
      "apogeeAltitudeKm must be greater than or equal to perigeeAltitudeKm.",
    );
  }

  const perigeeRadiusKm = EARTH_MEAN_RADIUS_KM + perigeeAltitudeKm;
  const apogeeRadiusKm = EARTH_MEAN_RADIUS_KM + apogeeAltitudeKm;
  const semiMajorAxisKm = (perigeeRadiusKm + apogeeRadiusKm) / 2;
  const eccentricity =
    (apogeeRadiusKm - perigeeRadiusKm) /
    (apogeeRadiusKm + perigeeRadiusKm);
  const semiMinorAxisKm =
    semiMajorAxisKm * Math.sqrt(1 - eccentricity ** 2);
  const focalDistanceKm = semiMajorAxisKm * eccentricity;
  const periodSeconds =
    2 * Math.PI * Math.sqrt(semiMajorAxisKm ** 3 / EARTH_MU_KM3_S2);
  const meanMotionRadPerSec = Math.sqrt(
    EARTH_MU_KM3_S2 / semiMajorAxisKm ** 3,
  );

  // Closed forms that are exactly zero when eccentricity is zero.
  const perigeeSpeedKmPerSecond = Math.sqrt(
    (EARTH_MU_KM3_S2 * (1 + eccentricity)) /
      (semiMajorAxisKm * (1 - eccentricity)),
  );
  const apogeeSpeedKmPerSecond = Math.sqrt(
    (EARTH_MU_KM3_S2 * (1 - eccentricity)) /
      (semiMajorAxisKm * (1 + eccentricity)),
  );
  const specificEnergyKm2S2 = -EARTH_MU_KM3_S2 / (2 * semiMajorAxisKm);

  return Object.freeze({
    perigeeAltitudeKm,
    apogeeAltitudeKm,
    perigeeRadiusKm,
    apogeeRadiusKm,
    semiMajorAxisKm,
    semiMinorAxisKm,
    eccentricity,
    focalDistanceKm,
    perigeeSpeedKmPerSecond,
    apogeeSpeedKmPerSecond,
    periodSeconds,
    halfPeriodSeconds: periodSeconds / 2,
    meanMotionRadPerSec,
    specificEnergyKm2S2,
  });
}

/**
 * Speed at a radius on the ellipse from the vis-viva equation:
 *   v(r) = sqrt(mu (2 / r - 1 / a))
 * The radius must lie between perigee and apogee radius (inclusive).
 */
export function speedAtRadiusKm(
  orbit: EllipticalOrbit,
  radiusKm: number,
): number {
  assertFiniteNumber(radiusKm, "radiusKm");
  if (
    radiusKm < orbit.perigeeRadiusKm ||
    radiusKm > orbit.apogeeRadiusKm
  ) {
    throw new RangeError(
      "radiusKm must be between perigeeRadiusKm and apogeeRadiusKm.",
    );
  }
  return Math.sqrt(
    EARTH_MU_KM3_S2 * (2 / radiusKm - 1 / orbit.semiMajorAxisKm),
  );
}

/**
 * Sample one full ellipse in the orbital plane for drawing and geometry
 * checks. Returns `sampleCount + 1` points. Earth's centre is at the origin,
 * perigee is on +x, and the final point closes the path. Points come from
 * r(trueAnomaly) = a (1 - e^2) / (1 + e cos(trueAnomaly)).
 */
export function ellipsePlanePoints(
  orbit: EllipticalOrbit,
  sampleCount = 180,
): EllipsePlanePoint[] {
  assertSampleCount(sampleCount);

  const semiLatusRectum =
    orbit.semiMajorAxisKm * (1 - orbit.eccentricity ** 2);
  const points: EllipsePlanePoint[] = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    const trueAnomaly = (2 * Math.PI * index) / sampleCount;
    const cosNu = Math.cos(trueAnomaly);
    const sinNu = Math.sin(trueAnomaly);
    const radiusKm =
      semiLatusRectum / (1 + orbit.eccentricity * cosNu);
    points.push({
      xKm: radiusKm * cosNu,
      yKm: radiusKm * sinNu,
    });
  }
  return points;
}

/**
 * Position on the elliptical orbit in its own plane at time t (seconds after
 * perigee), km. Earth's centre is at the origin, perigee lies on +x, and the
 * satellite moves counter-clockwise.
 *
 * The calculation solves Kepler's equation for the eccentric anomaly E:
 *   M = n t = E - e sin E
 * where M is the mean anomaly and n is the mean motion, then converts E to
 * true anomaly:
 *   r = a (1 - e cos E)
 *   x = r (cos E - e) / (1 - e cos E)
 *   y = r sqrt(1 - e²) sin E / (1 - e cos E)
 *
 * Newton iteration converges in a few steps for all bound ellipses (e < 1).
 * The model is two-body and planar: it ignores inclination, J2, drag, and
 * thrust.
 */
export function ellipsePositionAtTime(
  orbit: EllipticalOrbit,
  seconds: number,
): EllipsePlanePoint {
  assertFiniteNumber(seconds, "seconds");

  const fullTurn = 2 * Math.PI;
  const rawMeanAnomaly = orbit.meanMotionRadPerSec * seconds;
  const meanAnomaly =
    ((rawMeanAnomaly % fullTurn) + fullTurn) % fullTurn;
  const e = orbit.eccentricity;

  let eccentricAnomaly = e < 0.8 ? meanAnomaly : Math.PI;
  for (let iteration = 0; iteration < 30; iteration += 1) {
    const delta =
      (eccentricAnomaly -
        e * Math.sin(eccentricAnomaly) -
        meanAnomaly) /
      (1 - e * Math.cos(eccentricAnomaly));
    eccentricAnomaly -= delta;
    if (Math.abs(delta) < 1e-12) break;
  }

  const cosE = Math.cos(eccentricAnomaly);
  const sinE = Math.sin(eccentricAnomaly);
  const denominator = 1 - e * cosE;
  const radiusKm = orbit.semiMajorAxisKm * denominator;
  const cosNu = (cosE - e) / denominator;
  const sinNu = (Math.sqrt(1 - e * e) * sinE) / denominator;

  return {
    xKm: radiusKm * cosNu,
    yKm: radiusKm * sinNu,
  };
}

/**
 * Tangential speed increase needed at perigee to change the circular orbit at
 * perigee radius into this ellipse. This is the first burn of a two-impulse
 * apogee raise. It is zero when the ellipse is circular.
 */
export function perigeeBurnDeltaVKmPerSecond(
  orbit: EllipticalOrbit,
): number {
  const circularSpeed = Math.sqrt(
    EARTH_MU_KM3_S2 / orbit.perigeeRadiusKm,
  );
  // v_p = circularSpeed * sqrt(1 + e), so the difference is stable at e = 0.
  return circularSpeed * (Math.sqrt(1 + orbit.eccentricity) - 1);
}

/**
 * Tangential speed increase needed at apogee to change this ellipse into the
 * circular orbit at apogee radius. This is the optional second burn after an
 * apogee raise. It is zero when the ellipse is circular.
 */
export function apogeeCircularizationDeltaVKmPerSecond(
  orbit: EllipticalOrbit,
): number {
  const circularSpeed = Math.sqrt(EARTH_MU_KM3_S2 / orbit.apogeeRadiusKm);
  // v_a = circularSpeed * sqrt(1 - e), so the difference is stable at e = 0.
  return circularSpeed * (1 - Math.sqrt(1 - orbit.eccentricity));
}

/**
 * Total tangential speed change for a two-burn transfer from the circular
 * orbit at perigee radius to the circular orbit at apogee radius: perigee
 * raise plus apogee circularization. Zero for a circular orbit.
 */
export function apogeeRaiseTotalDeltaVKmPerSecond(
  orbit: EllipticalOrbit,
): number {
  return (
    perigeeBurnDeltaVKmPerSecond(orbit) +
    apogeeCircularizationDeltaVKmPerSecond(orbit)
  );
}
