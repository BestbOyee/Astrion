import { describe, expect, it } from "vitest";
import {
  altitudeSweep,
  createCircularOrbit,
  EARTH_MEAN_RADIUS_KM,
  EARTH_MU_KM3_S2,
  EARTH_ROTATION_RATE_RAD_S,
  earthRotationDuringOrbitDeg,
  eciToThreeScene,
  geostationaryAltitudeKm,
  groundTrackOverOrbits,
  groundTrackSamples,
  maxLatitudeDeg,
  orbitPathPoints,
  orbitsPerDay,
  positionAtTime,
  stateAtTime,
  type CircularOrbitInput,
  type Vec3Kilometers,
} from "@/modules/orbits";

const referenceInput: CircularOrbitInput = {
  altitudeKm: 420,
  inclinationDeg: 51.6,
  raanDeg: 40,
  initialArgumentOfLatitudeDeg: 25,
};

const RAD_TO_DEG = 180 / Math.PI;

function magnitude(vector: Vec3Kilometers): number {
  return Math.hypot(vector.x, vector.y, vector.z);
}

describe("createCircularOrbit", () => {
  it("derives radius, period, speed, and mean motion from first principles", () => {
    const orbit = createCircularOrbit(referenceInput);
    const radius = EARTH_MEAN_RADIUS_KM + referenceInput.altitudeKm;

    const expectedPeriod =
      2 * Math.PI * Math.sqrt(radius ** 3 / EARTH_MU_KM3_S2);
    const expectedSpeed = Math.sqrt(EARTH_MU_KM3_S2 / radius);
    const expectedMeanMotion = Math.sqrt(EARTH_MU_KM3_S2 / radius ** 3);

    expect(orbit.radiusKm).toBeCloseTo(radius, 10);
    expect(orbit.periodSeconds).toBeCloseTo(expectedPeriod, 9);
    expect(orbit.speedKmPerSecond).toBeCloseTo(expectedSpeed, 12);
    expect(orbit.meanMotionRadPerSec).toBeCloseTo(expectedMeanMotion, 15);
    expect(orbit.meanMotionRadPerSec * orbit.periodSeconds).toBeCloseTo(
      2 * Math.PI,
      10,
    );
  });

  it("matches the textbook LEO values for a 420 km, 51.6 degree orbit", () => {
    const orbit = createCircularOrbit(referenceInput);

    // Independent checks against commonly cited approximate values:
    // period is about 92.8 minutes, speed is about 7.66 km/s.
    expect(orbit.periodSeconds / 60).toBeCloseTo(92.83, 1);
    expect(orbit.speedKmPerSecond).toBeCloseTo(7.66, 2);
  });

  it("normalises angles and freezes the returned model", () => {
    const orbit = createCircularOrbit({
      altitudeKm: 500,
      inclinationDeg: 97.4,
      raanDeg: -30,
      initialArgumentOfLatitudeDeg: 390,
    });

    expect(orbit.raanDeg).toBe(330);
    expect(orbit.initialArgumentOfLatitudeDeg).toBe(30);
    expect(orbit.inclinationDeg).toBe(97.4);
    expect(Object.isFrozen(orbit)).toBe(true);
  });

  it("defaults RAAN and initial argument of latitude to zero", () => {
    const orbit = createCircularOrbit({
      altitudeKm: 600,
      inclinationDeg: 30,
    });

    expect(orbit.raanDeg).toBe(0);
    expect(orbit.initialArgumentOfLatitudeDeg).toBe(0);
  });

  it("accepts the boundaries of the valid domain", () => {
    expect(() =>
      createCircularOrbit({ altitudeKm: 100, inclinationDeg: 0 }),
    ).not.toThrow();
    expect(() =>
      createCircularOrbit({ altitudeKm: 100000, inclinationDeg: 180 }),
    ).not.toThrow();
  });

  it.each([
    ["altitude below 100 km", { altitudeKm: 99.9, inclinationDeg: 51.6 }],
    ["altitude above 100000 km", { altitudeKm: 100001, inclinationDeg: 51.6 }],
    ["negative inclination", { altitudeKm: 420, inclinationDeg: -0.1 }],
    ["inclination above 180 degrees", { altitudeKm: 420, inclinationDeg: 180.1 }],
    ["NaN altitude", { altitudeKm: Number.NaN, inclinationDeg: 51.6 }],
    ["infinite inclination", { altitudeKm: 420, inclinationDeg: Infinity }],
    ["NaN RAAN", { altitudeKm: 420, inclinationDeg: 51.6, raanDeg: Number.NaN }],
    [
      "infinite initial argument of latitude",
      {
        altitudeKm: 420,
        inclinationDeg: 51.6,
        initialArgumentOfLatitudeDeg: Infinity,
      },
    ],
  ])("rejects %s", (_label, input) => {
    expect(() => createCircularOrbit(input as CircularOrbitInput)).toThrow(
      RangeError,
    );
  });
});

describe("positionAtTime", () => {
  const orbit = createCircularOrbit(referenceInput);

  it("keeps the satellite at a constant radius", () => {
    for (const fraction of [0, 0.13, 0.5, 0.77]) {
      const position = positionAtTime(orbit, orbit.periodSeconds * fraction);
      expect(magnitude(position)).toBeCloseTo(orbit.radiusKm, 6);
    }
  });

  it("returns to the same position after one full period", () => {
    const start = positionAtTime(orbit, 0);
    const afterOneOrbit = positionAtTime(orbit, orbit.periodSeconds);

    expect(afterOneOrbit.x).toBeCloseTo(start.x, 6);
    expect(afterOneOrbit.y).toBeCloseTo(start.y, 6);
    expect(afterOneOrbit.z).toBeCloseTo(start.z, 6);
  });

  it("reaches the opposite side of the orbit after half a period", () => {
    const start = positionAtTime(orbit, 0);
    const afterHalfOrbit = positionAtTime(orbit, orbit.periodSeconds / 2);

    expect(afterHalfOrbit.x + start.x).toBeCloseTo(0, 6);
    expect(afterHalfOrbit.y + start.y).toBeCloseTo(0, 6);
    expect(afterHalfOrbit.z + start.z).toBeCloseTo(0, 6);
  });

  it("starts at the ascending node when u0 = 0", () => {
    const equatorialRaan = createCircularOrbit({
      altitudeKm: 500,
      inclinationDeg: 51.6,
      raanDeg: 40,
      initialArgumentOfLatitudeDeg: 0,
    });
    const position = positionAtTime(equatorialRaan, 0);

    expect(position.x).toBeCloseTo(
      equatorialRaan.radiusKm * Math.cos((40 * Math.PI) / 180),
      6,
    );
    expect(position.y).toBeCloseTo(
      equatorialRaan.radiusKm * Math.sin((40 * Math.PI) / 180),
      6,
    );
    expect(position.z).toBeCloseTo(0, 9);
  });

  it("rejects non-finite times", () => {
    expect(() => positionAtTime(orbit, Number.NaN)).toThrow(RangeError);
    expect(() => positionAtTime(orbit, Infinity)).toThrow(RangeError);
  });
});

describe("stateAtTime", () => {
  const orbit = createCircularOrbit(referenceInput);

  it("reports constant altitude and speed on a circular orbit", () => {
    const state = stateAtTime(orbit, 1234.5);

    expect(state.altitudeKm).toBe(420);
    expect(state.speedKmPerSecond).toBeCloseTo(orbit.speedKmPerSecond, 12);
  });

  it("reaches maximum latitude equal to the inclination for a prograde orbit", () => {
    const equatorialPhase = createCircularOrbit({
      altitudeKm: 420,
      inclinationDeg: 51.6,
    });
    const state = stateAtTime(equatorialPhase, equatorialPhase.periodSeconds / 4);

    expect(state.argumentOfLatitudeDeg).toBeCloseTo(90, 8);
    expect(state.latitudeDeg).toBeCloseTo(51.6, 8);
  });

  it("crosses the equator at the ascending node", () => {
    const equatorialPhase = createCircularOrbit({
      altitudeKm: 420,
      inclinationDeg: 51.6,
    });
    const start = stateAtTime(equatorialPhase, 0);

    expect(start.argumentOfLatitudeDeg).toBeCloseTo(0, 9);
    expect(start.latitudeDeg).toBeCloseTo(0, 9);
    expect(start.positionKm.z).toBeCloseTo(0, 9);
    expect(start.longitudeDeg).toBeCloseTo(0, 9);
  });

  it("reaches the poles for a 90 degree inclination", () => {
    const polar = createCircularOrbit({
      altitudeKm: 800,
      inclinationDeg: 90,
    });
    const northPole = stateAtTime(polar, polar.periodSeconds / 4);

    expect(northPole.positionKm.x).toBeCloseTo(0, 6);
    expect(northPole.positionKm.y).toBeCloseTo(0, 6);
    expect(northPole.positionKm.z).toBeCloseTo(polar.radiusKm, 6);
    expect(northPole.latitudeDeg).toBeCloseTo(90, 8);
  });

  it("subtracts Earth rotation from inertial longitude for the Earth-fixed longitude", () => {
    const equatorial = createCircularOrbit({
      altitudeKm: 500,
      inclinationDeg: 0,
    });
    const quarterPeriod = equatorial.periodSeconds / 4;
    const state = stateAtTime(equatorial, quarterPeriod);

    const expectedLongitude =
      90 - EARTH_ROTATION_RATE_RAD_S * quarterPeriod * RAD_TO_DEG;

    expect(state.argumentOfLatitudeDeg).toBeCloseTo(90, 8);
    expect(state.longitudeDeg).toBeCloseTo(expectedLongitude, 8);
    expect(state.longitudeDeg).toBeLessThan(90);
  });

  it("wraps earth-fixed longitude into [-180, 180)", () => {
    const equatorial = createCircularOrbit({
      altitudeKm: 500,
      inclinationDeg: 0,
    });
    const state = stateAtTime(equatorial, (equatorial.periodSeconds * 3) / 4);

    expect(state.longitudeDeg).toBeGreaterThanOrEqual(-180);
    expect(state.longitudeDeg).toBeLessThan(180);
    expect(state.longitudeDeg).toBeCloseTo(
      270 - EARTH_ROTATION_RATE_RAD_S * (equatorial.periodSeconds * 3 / 4) * RAD_TO_DEG - 360,
      8,
    );
  });

  it("reports argument of latitude in [0, 360) even after many orbits", () => {
    const state = stateAtTime(orbit, orbit.periodSeconds * 7 + 1);

    expect(state.argumentOfLatitudeDeg).toBeGreaterThanOrEqual(0);
    expect(state.argumentOfLatitudeDeg).toBeLessThan(360);
  });
});

describe("orbitPathPoints", () => {
  const orbit = createCircularOrbit(referenceInput);

  it("returns sampleCount + 1 points that close the orbit", () => {
    const points = orbitPathPoints(orbit, 36);

    expect(points).toHaveLength(37);
    expect(magnitude(points[0])).toBeCloseTo(orbit.radiusKm, 6);
    expect(magnitude(points[36])).toBeCloseTo(orbit.radiusKm, 6);
    expect(points[36].x).toBeCloseTo(points[0].x, 6);
    expect(points[36].y).toBeCloseTo(points[0].y, 6);
    expect(points[36].z).toBeCloseTo(points[0].z, 6);
  });

  it("uses a default of 180 samples", () => {
    expect(orbitPathPoints(orbit)).toHaveLength(181);
  });

  it.each([7, 2001, 100.5, Number.NaN])(
    "rejects invalid sample count %s",
    (sampleCount) => {
      expect(() => orbitPathPoints(orbit, sampleCount)).toThrow(RangeError);
    },
  );
});

describe("eciToThreeScene", () => {
  it("maps ECI to a Y-up right-handed frame at Earth-radius scale", () => {
    const orbit = createCircularOrbit(referenceInput);
    const position = positionAtTime(orbit, orbit.periodSeconds * 0.2);
    const scene = eciToThreeScene(position);

    const expectedLength = orbit.radiusKm / EARTH_MEAN_RADIUS_KM;
    expect(Math.hypot(...scene)).toBeCloseTo(expectedLength, 10);

    // Inertial +z (north) becomes scene +y; inertial +y becomes scene -z.
    expect(eciToThreeScene({ x: 0, y: 0, z: 10 }, 10)).toEqual([0, 1, 0]);
    expect(eciToThreeScene({ x: 0, y: 10, z: 0 }, 10)).toEqual([0, 0, -1]);
  });

  it("supports a custom reference radius and rejects invalid scales", () => {
    expect(eciToThreeScene({ x: 100, y: 0, z: 0 }, 50)).toEqual([2, 0, 0]);
    expect(() => eciToThreeScene({ x: 1, y: 0, z: 0 }, 0)).toThrow(RangeError);
  });
});

describe("orbit cadence and latitude helpers", () => {
  const orbit = createCircularOrbit(referenceInput);

  it("computes orbits per day from the orbital period", () => {
    expect(orbitsPerDay(orbit)).toBeCloseTo(86400 / orbit.periodSeconds, 12);
    expect(orbitsPerDay(orbit)).toBeCloseTo(15.51, 1);
  });

  it("reports peak latitude from inclination, including retrograde orbits", () => {
    const peak = (inclinationDeg: number) =>
      maxLatitudeDeg(
        createCircularOrbit({ altitudeKm: 500, inclinationDeg }),
      );

    expect(peak(0)).toBeCloseTo(0, 10);
    expect(peak(51.6)).toBeCloseTo(51.6, 8);
    expect(peak(90)).toBeCloseTo(90, 8);
    expect(peak(120)).toBeCloseTo(60, 8);
    expect(peak(180)).toBeCloseTo(0, 8);
  });

  it("derives the geostationary altitude for the model's spherical Earth", () => {
    const altitudeKm = geostationaryAltitudeKm();
    const geoOrbit = createCircularOrbit({
      altitudeKm,
      inclinationDeg: 0,
    });

    expect(altitudeKm).toBeGreaterThan(35700);
    expect(altitudeKm).toBeLessThan(35800);
    expect(geoOrbit.meanMotionRadPerSec).toBeCloseTo(
      EARTH_ROTATION_RATE_RAD_S,
      12,
    );
    expect(geoOrbit.periodSeconds).toBeCloseTo(
      (2 * Math.PI) / EARTH_ROTATION_RATE_RAD_S,
      5,
    );
    // One sidereal day is 86,164 s, so a geostationary orbit makes
    // 86400 / 86164 ≈ 1.0027 revolutions per mean solar day.
    expect(orbitsPerDay(geoOrbit)).toBeCloseTo(1.0027, 3);
  });
});

describe("altitudeSweep", () => {
  it("returns sampleCount + 1 points matching the orbit model", () => {
    const points = altitudeSweep({
      minAltitudeKm: 160,
      maxAltitudeKm: 36000,
      sampleCount: 24,
    });

    expect(points).toHaveLength(25);
    expect(points[0].altitudeKm).toBeCloseTo(160, 9);
    expect(points[24].altitudeKm).toBeCloseTo(36000, 9);

    const firstOrbit = createCircularOrbit({
      altitudeKm: 160,
      inclinationDeg: 0,
    });
    expect(points[0].radiusKm).toBeCloseTo(
      EARTH_MEAN_RADIUS_KM + 160,
      10,
    );
    expect(points[0].periodSeconds).toBeCloseTo(firstOrbit.periodSeconds, 9);
    expect(points[0].periodMinutes).toBeCloseTo(
      firstOrbit.periodSeconds / 60,
      10,
    );
    expect(points[0].speedKmPerSecond).toBeCloseTo(
      firstOrbit.speedKmPerSecond,
      12,
    );
    expect(points[0].orbitsPerDay).toBeCloseTo(
      86400 / firstOrbit.periodSeconds,
      12,
    );
  });

  it("shows period increasing and speed decreasing with altitude", () => {
    const points = altitudeSweep({
      minAltitudeKm: 160,
      maxAltitudeKm: 36000,
      sampleCount: 12,
    });

    for (let index = 1; index < points.length; index += 1) {
      expect(points[index].periodSeconds).toBeGreaterThan(
        points[index - 1].periodSeconds,
      );
      expect(points[index].speedKmPerSecond).toBeLessThan(
        points[index - 1].speedKmPerSecond,
      );
      expect(points[index].orbitsPerDay).toBeLessThan(
        points[index - 1].orbitsPerDay,
      );
      expect(points[index].radiusKm).toBeGreaterThan(
        points[index - 1].radiusKm,
      );
    }
  });

  it("uses a default of 48 intervals", () => {
    expect(
      altitudeSweep({ minAltitudeKm: 160, maxAltitudeKm: 2000 }),
    ).toHaveLength(49);
  });

  it.each([
    ["min below model lower bound", { minAltitudeKm: 99, maxAltitudeKm: 2000 }],
    ["max above model upper bound", { minAltitudeKm: 160, maxAltitudeKm: 100001 }],
    ["equal bounds", { minAltitudeKm: 500, maxAltitudeKm: 500 }],
    ["reversed bounds", { minAltitudeKm: 2000, maxAltitudeKm: 160 }],
    ["NaN bound", { minAltitudeKm: Number.NaN, maxAltitudeKm: 2000 }],
    ["infinite bound", { minAltitudeKm: 160, maxAltitudeKm: Infinity }],
  ])("rejects %s", (_label, input) => {
    expect(() => altitudeSweep(input)).toThrow(RangeError);
  });

  it.each([1, 1001, 12.5, Number.NaN])(
    "rejects invalid sampleCount %s",
    (sampleCount) => {
      expect(() =>
        altitudeSweep({
          minAltitudeKm: 160,
          maxAltitudeKm: 2000,
          sampleCount,
        }),
      ).toThrow(RangeError);
    },
  );
});

describe("groundTrackSamples", () => {
  const orbit = createCircularOrbit({
    ...referenceInput,
    initialArgumentOfLatitudeDeg: 0,
  });

  it("starts at the initial state and spans exactly one period", () => {
    const points = groundTrackSamples(orbit, 60);

    expect(points).toHaveLength(61);
    const start = stateAtTime(orbit, 0);
    expect(points[0].elapsedSeconds).toBe(0);
    expect(points[0].elapsedMinutes).toBe(0);
    expect(points[0].latitudeDeg).toBeCloseTo(start.latitudeDeg, 10);
    expect(points[0].longitudeDeg).toBeCloseTo(start.longitudeDeg, 10);
    expect(points[60].elapsedSeconds).toBeCloseTo(orbit.periodSeconds, 9);
    expect(points[60].elapsedMinutes).toBeCloseTo(
      orbit.periodSeconds / 60,
      9,
    );
  });

  it("returns to the same latitude after one orbit while longitude shifts west", () => {
    const points = groundTrackSamples(orbit, 36);
    const first = points[0];
    const last = points[points.length - 1];

    expect(last.latitudeDeg).toBeCloseTo(first.latitudeDeg, 8);

    const earthRotationDeg =
      EARTH_ROTATION_RATE_RAD_S * orbit.periodSeconds * RAD_TO_DEG;
    const expectedLambda = first.longitudeDeg - earthRotationDeg;

    // Unwrap the expected shifted longitude by multiples of 360 degrees.
    const difference = ((((last.longitudeDeg - expectedLambda) % 360) + 540) % 360) - 180;
    expect(Math.abs(difference)).toBeLessThan(1e-6);
    expect(last.longitudeDeg).toBeGreaterThanOrEqual(-180);
    expect(last.longitudeDeg).toBeLessThan(180);
  });

  it("reaches the inclination as peak latitude for a prograde orbit", () => {
    const points = groundTrackSamples(orbit, 360);
    const peak = Math.max(...points.map((point) => point.latitudeDeg));

    expect(peak).toBeCloseTo(51.6, 1);
    expect(peak).toBeCloseTo(maxLatitudeDeg(orbit), 1);
  });

  it("uses a default of 180 samples", () => {
    expect(groundTrackSamples(orbit)).toHaveLength(181);
  });

  it.each([7, 2001, 100.5, Number.NaN])(
    "rejects invalid sampleCount %s",
    (sampleCount) => {
      expect(() => groundTrackSamples(orbit, sampleCount)).toThrow(RangeError);
    },
  );
});

describe("earthRotationDuringOrbitDeg", () => {
  it("scales with the orbital period", () => {
    const low = createCircularOrbit({
      altitudeKm: 420,
      inclinationDeg: 51.6,
    });
    const higher = createCircularOrbit({
      altitudeKm: 2000,
      inclinationDeg: 51.6,
    });

    expect(earthRotationDuringOrbitDeg(low)).toBeCloseTo(
      EARTH_ROTATION_RATE_RAD_S * low.periodSeconds * (180 / Math.PI),
      10,
    );
    expect(earthRotationDuringOrbitDeg(low)).toBeCloseTo(23.27, 1);
    expect(earthRotationDuringOrbitDeg(higher)).toBeGreaterThan(
      earthRotationDuringOrbitDeg(low),
    );
  });

  it("is 360 degrees for a geostationary orbit", () => {
    const geo = createCircularOrbit({
      altitudeKm: geostationaryAltitudeKm(),
      inclinationDeg: 0,
    });
    expect(earthRotationDuringOrbitDeg(geo)).toBeCloseTo(360, 8);
  });
});

describe("groundTrackOverOrbits", () => {
  const orbit = createCircularOrbit({
    altitudeKm: 420,
    inclinationDeg: 51.6,
    raanDeg: 40,
    initialArgumentOfLatitudeDeg: 0,
  });

  it("returns orbitCount * samplesPerOrbit + 1 tagged points", () => {
    const points = groundTrackOverOrbits(orbit, {
      orbitCount: 3,
      samplesPerOrbit: 24,
    });

    expect(points).toHaveLength(73);
    expect(points[0].orbitIndex).toBe(0);
    expect(points[24].orbitIndex).toBe(1);
    expect(points[48].orbitIndex).toBe(2);
    expect(points[72].orbitIndex).toBe(2);
    expect(points[72].elapsedSeconds).toBeCloseTo(orbit.periodSeconds * 3, 8);
  });

  it("matches single-orbit groundTrackSamples when orbitCount is 1", () => {
    const single = groundTrackSamples(orbit, 36);
    const multi = groundTrackOverOrbits(orbit, {
      orbitCount: 1,
      samplesPerOrbit: 36,
    });

    expect(multi).toHaveLength(single.length);
    multi.forEach((point, index) => {
      expect(point.orbitIndex).toBe(0);
      expect(point.elapsedSeconds).toBeCloseTo(single[index].elapsedSeconds, 9);
      expect(point.latitudeDeg).toBeCloseTo(single[index].latitudeDeg, 9);
      expect(point.longitudeDeg).toBeCloseTo(single[index].longitudeDeg, 9);
    });
  });

  it("starts the second orbit west of the first by Earth's rotation", () => {
    const points = groundTrackOverOrbits(orbit, {
      orbitCount: 2,
      samplesPerOrbit: 36,
    });
    const firstStart = points[0];
    const secondStart = points[36];
    const expectedShift = earthRotationDuringOrbitDeg(orbit);

    expect(secondStart.latitudeDeg).toBeCloseTo(firstStart.latitudeDeg, 8);
    // Earth turns east, so the Earth-fixed longitude shifts west (smaller).
    expect(secondStart.longitudeDeg).toBeCloseTo(
      firstStart.longitudeDeg - expectedShift,
      8,
    );
  });

  it("uses defaults of 2 orbits and 120 samples per orbit", () => {
    const points = groundTrackOverOrbits(orbit);
    expect(points).toHaveLength(241);
    expect(points[120].orbitIndex).toBe(1);
  });

  it.each([0, 11, 2.5, Number.NaN])(
    "rejects invalid orbitCount %s",
    (orbitCount) => {
      expect(() =>
        groundTrackOverOrbits(orbit, {
          orbitCount,
          samplesPerOrbit: 24,
        }),
      ).toThrow(RangeError);
    },
  );

  it.each([7, 2001, 24.5, Number.NaN])(
    "rejects invalid samplesPerOrbit %s",
    (samplesPerOrbit) => {
      expect(() =>
        groundTrackOverOrbits(orbit, {
          orbitCount: 2,
          samplesPerOrbit,
        }),
      ).toThrow(RangeError);
    },
  );
});
