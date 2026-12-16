import {
  EARTH_MEAN_RADIUS_KM,
  EARTH_MU_KM3_S2,
  EARTH_ROTATION_RATE_RAD_S,
  MAX_CIRCULAR_ALTITUDE_KM,
  MIN_CIRCULAR_ALTITUDE_KM,
} from "./constants";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
/** Mean solar day, seconds. Used only to express orbital cadence in orbits per day. */
const SECONDS_PER_DAY = 86400;

/** Position vector in the Earth-centred inertial (ECI) frame, in kilometres. */
export interface Vec3Kilometers {
  x: number;
  y: number;
  z: number;
}

export interface CircularOrbitInput {
  /** Mean altitude above the spherical Earth surface, km. */
  altitudeKm: number;
  /** Orbital inclination from the equatorial plane, degrees (0–180). */
  inclinationDeg: number;
  /** Right ascension of the ascending node, degrees. Normalised to [0, 360). */
  raanDeg?: number;
  /** Argument of latitude at t = 0, degrees. Normalised to [0, 360). */
  initialArgumentOfLatitudeDeg?: number;
}

/**
 * A validated circular orbit described in the Earth-centred inertial frame.
 * All angles are stored in degrees (for display) and radians (for calculation).
 */
export interface CircularOrbit {
  altitudeKm: number;
  radiusKm: number;
  inclinationDeg: number;
  inclinationRad: number;
  raanDeg: number;
  raanRad: number;
  initialArgumentOfLatitudeDeg: number;
  initialArgumentOfLatitudeRad: number;
  /** Orbital period from Kepler's third law, seconds. */
  periodSeconds: number;
  /** Mean motion n = sqrt(mu / r^3), rad / s. */
  meanMotionRadPerSec: number;
  /** Constant orbital speed sqrt(mu / r), km / s. */
  speedKmPerSecond: number;
}

/** One sampled point on an altitude sweep curve, for charts and comparisons. */
export interface AltitudeSweepPoint {
  altitudeKm: number;
  radiusKm: number;
  periodSeconds: number;
  periodMinutes: number;
  speedKmPerSecond: number;
  orbitsPerDay: number;
}

export interface AltitudeSweepInput {
  minAltitudeKm: number;
  maxAltitudeKm: number;
  /**
   * Number of equal intervals over the altitude range. The result has
   * `sampleCount + 1` points. Defaults to 48.
   */
  sampleCount?: number;
}

/** One time sample from one orbital period in the Earth-fixed frame. */
export interface GroundTrackPoint {
  elapsedSeconds: number;
  elapsedMinutes: number;
  /** Geocentric latitude on the spherical Earth, degrees north (+). */
  latitudeDeg: number;
  /** Earth-fixed longitude relative to the simulation epoch, degrees east (+). */
  longitudeDeg: number;
}

/** A ground-track sample tagged with its zero-based orbit number. */
export interface MultiOrbitGroundTrackPoint extends GroundTrackPoint {
  orbitIndex: number;
}

export interface GroundTrackOverOrbitsInput {
  /** Number of complete orbits to sample. Integer from 1 to 10. Defaults to 2. */
  orbitCount?: number;
  /** Samples per orbit. Integer from 8 to 2000. Defaults to 120. */
  samplesPerOrbit?: number;
}

/** Instantaneous state of the reference satellite in the simplified model. */
export interface OrbitState {
  /** Inertial position vector, km, with Earth at the origin. */
  positionKm: Vec3Kilometers;
  altitudeKm: number;
  speedKmPerSecond: number;
  /** Argument of latitude u = u0 + n t, normalised to [0, 360). */
  argumentOfLatitudeDeg: number;
  /** Geocentric latitude on a spherical Earth, degrees north (+). */
  latitudeDeg: number;
  /**
   * Earth-fixed longitude, degrees east (+), relative to the simulation epoch.
   * The epoch offset (GMST) is intentionally omitted; see the model notes.
   */
  longitudeDeg: number;
}

function assertFiniteNumber(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

function normalizeDegrees(value: number): number {
  const wrapped = value % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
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

/** Normalise an Earth-fixed longitude to the half-open range [-180, 180). */
function normalizeLongitude(degrees: number): number {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  // Avoid returning -180 for inputs that sit exactly on the antimeridian.
  return wrapped === -180 ? 180 : wrapped;
}

/**
 * Validate inputs and build a circular-orbit model.
 *
 * Governing equations (two-body problem, spherical Earth):
 *   r = R_earth + h
 *   T = 2 * pi * sqrt(r^3 / mu)      (Kepler's third law)
 *   v = sqrt(mu / r)                 (circular orbital speed)
 *   n = 2 * pi / T = sqrt(mu / r^3)  (mean motion)
 *
 * Inclination is measured from the equatorial plane. A circular orbit has no
 * argument of periapsis, so the in-plane angle is the argument of latitude u.
 */
export function createCircularOrbit(input: CircularOrbitInput): CircularOrbit {
  if (typeof input !== "object" || input === null) {
    throw new RangeError("Orbit input must be an object.");
  }

  const {
    altitudeKm,
    inclinationDeg,
    raanDeg = 0,
    initialArgumentOfLatitudeDeg = 0,
  } = input;

  assertFiniteNumber(altitudeKm, "altitudeKm");
  assertFiniteNumber(inclinationDeg, "inclinationDeg");
  assertFiniteNumber(raanDeg, "raanDeg");
  assertFiniteNumber(initialArgumentOfLatitudeDeg, "initialArgumentOfLatitudeDeg");

  if (
    altitudeKm < MIN_CIRCULAR_ALTITUDE_KM ||
    altitudeKm > MAX_CIRCULAR_ALTITUDE_KM
  ) {
    throw new RangeError(
      `altitudeKm must be between ${MIN_CIRCULAR_ALTITUDE_KM} and ${MAX_CIRCULAR_ALTITUDE_KM} km.`,
    );
  }

  if (inclinationDeg < 0 || inclinationDeg > 180) {
    throw new RangeError("inclinationDeg must be between 0 and 180 degrees.");
  }

  const radiusKm = EARTH_MEAN_RADIUS_KM + altitudeKm;
  const periodSeconds =
    2 * Math.PI * Math.sqrt(radiusKm ** 3 / EARTH_MU_KM3_S2);
  const meanMotionRadPerSec = Math.sqrt(
    EARTH_MU_KM3_S2 / radiusKm ** 3,
  );
  const speedKmPerSecond = Math.sqrt(EARTH_MU_KM3_S2 / radiusKm);

  const normalisedRaanDeg = normalizeDegrees(raanDeg);
  const normalisedInitialUDeg = normalizeDegrees(
    initialArgumentOfLatitudeDeg,
  );
  const normalisedInclinationDeg = inclinationDeg;

  return Object.freeze({
    altitudeKm,
    radiusKm,
    inclinationDeg: normalisedInclinationDeg,
    inclinationRad: normalisedInclinationDeg * DEG_TO_RAD,
    raanDeg: normalisedRaanDeg,
    raanRad: normalisedRaanDeg * DEG_TO_RAD,
    initialArgumentOfLatitudeDeg: normalisedInitialUDeg,
    initialArgumentOfLatitudeRad: normalisedInitialUDeg * DEG_TO_RAD,
    periodSeconds,
    meanMotionRadPerSec,
    speedKmPerSecond,
  });
}

/**
 * Position in the Earth-centred inertial frame at time t (seconds).
 *
 * For a circular orbit the argument of latitude is u(t) = u0 + n * t.
 * Rotating the perifocal vector by inclination i about the line of nodes and
 * then by RAAN Omega about the inertial z-axis gives:
 *
 *   x = r (cos Omega cos u - sin Omega sin u cos i)
 *   y = r (sin Omega cos u + cos Omega sin u cos i)
 *   z = r (sin u sin i)
 */
export function positionAtTime(
  orbit: CircularOrbit,
  seconds: number,
): Vec3Kilometers {
  assertFiniteNumber(seconds, "seconds");

  const u =
    orbit.initialArgumentOfLatitudeRad +
    orbit.meanMotionRadPerSec * seconds;
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  const cosOmega = Math.cos(orbit.raanRad);
  const sinOmega = Math.sin(orbit.raanRad);
  const cosI = Math.cos(orbit.inclinationRad);
  const sinI = Math.sin(orbit.inclinationRad);
  const r = orbit.radiusKm;

  return {
    x: r * (cosOmega * cosU - sinOmega * sinU * cosI),
    y: r * (sinOmega * cosU + cosOmega * sinU * cosI),
    z: r * sinU * sinI,
  };
}

/**
 * Full educational state at time t. The orbit is circular, so altitude and
 * speed are constant. Latitude and longitude use a spherical Earth and a
 * simulation epoch (no GMST offset, no oblateness, no perturbations).
 */
export function stateAtTime(
  orbit: CircularOrbit,
  seconds: number,
): OrbitState {
  const positionKm = positionAtTime(orbit, seconds);
  const u =
    orbit.initialArgumentOfLatitudeRad +
    orbit.meanMotionRadPerSec * seconds;

  // z / r = sin(latitude) = sin(u) sin(i) on a spherical Earth.
  const sinLatitude = Math.sin(u) * Math.sin(orbit.inclinationRad);
  const latitudeRad = Math.asin(
    Math.max(-1, Math.min(1, sinLatitude)),
  );

  const inertialLongitudeRad = Math.atan2(positionKm.y, positionKm.x);
  const earthFixedLongitudeDeg = normalizeLongitude(
    inertialLongitudeRad * RAD_TO_DEG -
      EARTH_ROTATION_RATE_RAD_S * seconds * RAD_TO_DEG,
  );

  return {
    positionKm,
    altitudeKm: orbit.altitudeKm,
    speedKmPerSecond: orbit.speedKmPerSecond,
    argumentOfLatitudeDeg: normalizeDegrees(u * RAD_TO_DEG),
    latitudeDeg: latitudeRad * RAD_TO_DEG,
    longitudeDeg: earthFixedLongitudeDeg,
  };
}

/**
 * Sample one full orbit in the inertial frame.
 * Returns `sampleCount + 1` points so the final point closes the path.
 */
export function orbitPathPoints(
  orbit: CircularOrbit,
  sampleCount = 180,
): Vec3Kilometers[] {
  assertSampleCount(sampleCount);

  const points: Vec3Kilometers[] = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    points.push(
      positionAtTime(orbit, (orbit.periodSeconds * index) / sampleCount),
    );
  }
  return points;
}

/** Number of orbital revolutions in one 86400 s mean solar day. */
export function orbitsPerDay(orbit: CircularOrbit): number {
  return SECONDS_PER_DAY / orbit.periodSeconds;
}

/**
 * Highest latitude reached by the sub-satellite point on a spherical Earth:
 * |lat|_max = asin(|sin i|). This equals inclination for prograde orbits
 * (0–90°) and 180° − inclination for retrograde orbits (90–180°).
 */
export function maxLatitudeDeg(orbit: CircularOrbit): number {
  return (
    Math.asin(Math.min(1, Math.abs(Math.sin(orbit.inclinationRad)))) *
    RAD_TO_DEG
  );
}

/**
 * Circular equator altitude whose period equals Earth's sidereal rotation
 * period (a geostationary orbit in this spherical model).
 *
 *   n = sqrt(mu / r^3) = omega_Earth  =>  r = (mu / omega_Earth^2)^(1/3)
 *   h = r - R_earth
 *
 * With R_earth = 6371.0 km this is about 35,793 km. The commonly quoted
 * 35,786 km altitude uses the equatorial radius 6378.137 km, which this
 * spherical model does not use.
 */
export function geostationaryAltitudeKm(): number {
  const radiusKm = Math.cbrt(
    EARTH_MU_KM3_S2 / EARTH_ROTATION_RATE_RAD_S ** 2,
  );
  return radiusKm - EARTH_MEAN_RADIUS_KM;
}

/**
 * Sample how circular-orbit period and speed change with altitude.
 * Inclination is set to zero because period and speed do not depend on it.
 * Each point comes from `createCircularOrbit`, so the same formulas and
 * validation apply.
 */
export function altitudeSweep({
  minAltitudeKm,
  maxAltitudeKm,
  sampleCount = 48,
}: AltitudeSweepInput): AltitudeSweepPoint[] {
  assertFiniteNumber(minAltitudeKm, "minAltitudeKm");
  assertFiniteNumber(maxAltitudeKm, "maxAltitudeKm");

  if (
    minAltitudeKm < MIN_CIRCULAR_ALTITUDE_KM ||
    minAltitudeKm > MAX_CIRCULAR_ALTITUDE_KM
  ) {
    throw new RangeError(
      `minAltitudeKm must be between ${MIN_CIRCULAR_ALTITUDE_KM} and ${MAX_CIRCULAR_ALTITUDE_KM} km.`,
    );
  }
  if (
    maxAltitudeKm < MIN_CIRCULAR_ALTITUDE_KM ||
    maxAltitudeKm > MAX_CIRCULAR_ALTITUDE_KM
  ) {
    throw new RangeError(
      `maxAltitudeKm must be between ${MIN_CIRCULAR_ALTITUDE_KM} and ${MAX_CIRCULAR_ALTITUDE_KM} km.`,
    );
  }
  if (minAltitudeKm >= maxAltitudeKm) {
    throw new RangeError(
      "minAltitudeKm must be less than maxAltitudeKm.",
    );
  }
  if (
    !Number.isInteger(sampleCount) ||
    sampleCount < 2 ||
    sampleCount > 1000
  ) {
    throw new RangeError("sampleCount must be an integer between 2 and 1000.");
  }

  const points: AltitudeSweepPoint[] = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    const fraction = index / sampleCount;
    const altitudeKm =
      minAltitudeKm + (maxAltitudeKm - minAltitudeKm) * fraction;
    const orbit = createCircularOrbit({
      altitudeKm,
      inclinationDeg: 0,
    });
    points.push({
      altitudeKm,
      radiusKm: orbit.radiusKm,
      periodSeconds: orbit.periodSeconds,
      periodMinutes: orbit.periodSeconds / 60,
      speedKmPerSecond: orbit.speedKmPerSecond,
      orbitsPerDay: orbitsPerDay(orbit),
    });
  }
  return points;
}

/**
 * Sample one full orbital period in the Earth-fixed frame. Returns
 * `sampleCount + 1` points so the final point shows the ground-track shift
 * caused by Earth's rotation during one orbit.
 */
export function groundTrackSamples(
  orbit: CircularOrbit,
  sampleCount = 180,
): GroundTrackPoint[] {
  assertSampleCount(sampleCount);

  const points: GroundTrackPoint[] = [];
  for (let index = 0; index <= sampleCount; index += 1) {
    const elapsedSeconds = (orbit.periodSeconds * index) / sampleCount;
    const state = stateAtTime(orbit, elapsedSeconds);
    points.push({
      elapsedSeconds,
      elapsedMinutes: elapsedSeconds / 60,
      latitudeDeg: state.latitudeDeg,
      longitudeDeg: state.longitudeDeg,
    });
  }
  return points;
}

/**
 * Earth's sidereal rotation during one orbital period, degrees. Earth rotates
 * eastward, so this is also the westward shift of the ground track from one
 * orbit to the next before wrapping. A geostationary orbit gives 360° because
 * its period equals Earth's sidereal rotation period.
 */
export function earthRotationDuringOrbitDeg(orbit: CircularOrbit): number {
  return EARTH_ROTATION_RATE_RAD_S * orbit.periodSeconds * RAD_TO_DEG;
}

/**
 * Sample several consecutive orbits in the Earth-fixed frame for ground-track
 * drawing. Returns `orbitCount * samplesPerOrbit + 1` points. Each point
 * carries its zero-based orbit number; the final closing point belongs to the
 * last orbit. Earth's rotation makes each orbit's track start farther west.
 */
export function groundTrackOverOrbits(
  orbit: CircularOrbit,
  { orbitCount = 2, samplesPerOrbit = 120 }: GroundTrackOverOrbitsInput = {},
): MultiOrbitGroundTrackPoint[] {
  if (!Number.isInteger(orbitCount) || orbitCount < 1 || orbitCount > 10) {
    throw new RangeError("orbitCount must be an integer between 1 and 10.");
  }
  assertSampleCount(samplesPerOrbit);

  const points: MultiOrbitGroundTrackPoint[] = [];
  const totalSamples = orbitCount * samplesPerOrbit;
  for (let index = 0; index <= totalSamples; index += 1) {
    const elapsedSeconds = (orbit.periodSeconds * index) / samplesPerOrbit;
    const state = stateAtTime(orbit, elapsedSeconds);
    points.push({
      elapsedSeconds,
      elapsedMinutes: elapsedSeconds / 60,
      latitudeDeg: state.latitudeDeg,
      longitudeDeg: state.longitudeDeg,
      orbitIndex: Math.min(orbitCount - 1, Math.floor(index / samplesPerOrbit)),
    });
  }
  return points;
}

/**
 * Convert an inertial position (km) to Three.js scene coordinates.
 *
 * Scale: 1 scene unit = `referenceRadiusKm` (Earth mean radius by default).
 * Axes: Three.js is Y-up and right-handed, so (x, y, z)_ECI maps to
 * (x, z, -y)_scene. This keeps the inertial +z (north) axis pointing up.
 */
export function eciToThreeScene(
  positionKm: Vec3Kilometers,
  referenceRadiusKm: number = EARTH_MEAN_RADIUS_KM,
): [number, number, number] {
  assertFiniteNumber(referenceRadiusKm, "referenceRadiusKm");
  if (referenceRadiusKm <= 0) {
    throw new RangeError("referenceRadiusKm must be greater than zero.");
  }
  const sceneX = positionKm.x / referenceRadiusKm;
  const sceneY = positionKm.z / referenceRadiusKm;
  // Normalise negative zero so callers get clean numeric output.
  const sceneZ =
    positionKm.y === 0 ? 0 : -positionKm.y / referenceRadiusKm;
  return [sceneX, sceneY, sceneZ];
}
