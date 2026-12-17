import { describe, expect, it } from "vitest";
import {
  EARTH_MEAN_RADIUS_KM,
  EARTH_MU_KM3_S2,
  apogeeCircularizationDeltaVKmPerSecond,
  apogeeRaiseTotalDeltaVKmPerSecond,
  createCircularOrbit,
  createEllipticalOrbit,
  ellipsePlanePoints,
  ellipsePositionAtTime,
  perigeeBurnDeltaVKmPerSecond,
  speedAtRadiusKm,
} from "@/modules/orbits";

const circular = createEllipticalOrbit({
  perigeeAltitudeKm: 420,
  apogeeAltitudeKm: 420,
});

const ellipse = createEllipticalOrbit({
  perigeeAltitudeKm: 420,
  apogeeAltitudeKm: 20200,
});

describe("createEllipticalOrbit", () => {
  it("builds a circular orbit when perigee equals apogee", () => {
    const reference = createCircularOrbit({
      altitudeKm: 420,
      inclinationDeg: 0,
    });

    expect(circular.eccentricity).toBe(0);
    expect(circular.semiMajorAxisKm).toBe(reference.radiusKm);
    expect(circular.semiMinorAxisKm).toBe(reference.radiusKm);
    expect(circular.focalDistanceKm).toBe(0);
    expect(circular.perigeeRadiusKm).toBe(
      EARTH_MEAN_RADIUS_KM + 420,
    );
    expect(circular.apogeeRadiusKm).toBe(
      EARTH_MEAN_RADIUS_KM + 420,
    );
    expect(circular.periodSeconds).toBeCloseTo(reference.periodSeconds, 9);
    expect(circular.perigeeSpeedKmPerSecond).toBeCloseTo(
      reference.speedKmPerSecond,
      9,
    );
    expect(circular.apogeeSpeedKmPerSecond).toBeCloseTo(
      reference.speedKmPerSecond,
      9,
    );
    expect(circular.specificEnergyKm2S2).toBeCloseTo(
      -EARTH_MU_KM3_S2 / (2 * reference.radiusKm),
      9,
    );
    expect(circular.halfPeriodSeconds).toBeCloseTo(
      circular.periodSeconds / 2,
      12,
    );
  });

  it("computes ellipse geometry and derived values", () => {
    expect(ellipse.perigeeRadiusKm).toBe(EARTH_MEAN_RADIUS_KM + 420);
    expect(ellipse.apogeeRadiusKm).toBe(EARTH_MEAN_RADIUS_KM + 20200);
    expect(ellipse.semiMajorAxisKm).toBeCloseTo(16681, 9);
    expect(ellipse.eccentricity).toBeCloseTo(0.5928901145, 9);
    expect(ellipse.semiMinorAxisKm).toBeCloseTo(13432.931958, 6);
    expect(ellipse.focalDistanceKm).toBeCloseTo(
      ellipse.semiMajorAxisKm * ellipse.eccentricity,
      9,
    );
    expect(ellipse.periodSeconds / 60).toBeCloseTo(357.349, 2);
    expect(ellipse.halfPeriodSeconds / 3600).toBeCloseTo(2.978, 3);
    expect(ellipse.perigeeSpeedKmPerSecond).toBeCloseTo(9.6693, 4);
    expect(ellipse.apogeeSpeedKmPerSecond).toBeCloseTo(2.4713, 4);
    expect(ellipse.specificEnergyKm2S2).toBeCloseTo(-11.9477, 4);
    expect(ellipse.meanMotionRadPerSec).toBeCloseTo(
      (2 * Math.PI) / ellipse.periodSeconds,
      9,
    );
    expect(Object.isFrozen(ellipse)).toBe(true);
  });

  it("obeys the vis-viva and energy identities at perigee and apogee", () => {
    const perigeeVisViva = Math.sqrt(
      EARTH_MU_KM3_S2 *
        (2 / ellipse.perigeeRadiusKm - 1 / ellipse.semiMajorAxisKm),
    );
    const apogeeVisViva = Math.sqrt(
      EARTH_MU_KM3_S2 *
        (2 / ellipse.apogeeRadiusKm - 1 / ellipse.semiMajorAxisKm),
    );
    const perigeeEnergy =
      ellipse.perigeeSpeedKmPerSecond ** 2 / 2 -
      EARTH_MU_KM3_S2 / ellipse.perigeeRadiusKm;
    const apogeeEnergy =
      ellipse.apogeeSpeedKmPerSecond ** 2 / 2 -
      EARTH_MU_KM3_S2 / ellipse.apogeeRadiusKm;

    expect(ellipse.perigeeSpeedKmPerSecond).toBeCloseTo(perigeeVisViva, 9);
    expect(ellipse.apogeeSpeedKmPerSecond).toBeCloseTo(apogeeVisViva, 9);
    expect(perigeeEnergy).toBeCloseTo(ellipse.specificEnergyKm2S2, 9);
    expect(apogeeEnergy).toBeCloseTo(ellipse.specificEnergyKm2S2, 9);
    expect(ellipse.perigeeSpeedKmPerSecond).toBeGreaterThan(
      ellipse.apogeeSpeedKmPerSecond,
    );
  });

  it("validates inputs and rejects invalid ranges", () => {
    expect(() =>
      createEllipticalOrbit({
        perigeeAltitudeKm: 100,
        apogeeAltitudeKm: 100000,
      }),
    ).not.toThrow();
    expect(() =>
      createEllipticalOrbit(null as unknown as Parameters<typeof createEllipticalOrbit>[0]),
    ).toThrow(RangeError);
    expect(() =>
      createEllipticalOrbit({
        perigeeAltitudeKm: Number.NaN,
        apogeeAltitudeKm: 500,
      }),
    ).toThrow(RangeError);
    expect(() =>
      createEllipticalOrbit({
        perigeeAltitudeKm: 500,
        apogeeAltitudeKm: Number.POSITIVE_INFINITY,
      }),
    ).toThrow(RangeError);
    expect(() =>
      createEllipticalOrbit({
        perigeeAltitudeKm: 99,
        apogeeAltitudeKm: 500,
      }),
    ).toThrow(RangeError);
    expect(() =>
      createEllipticalOrbit({
        perigeeAltitudeKm: 500,
        apogeeAltitudeKm: 100001,
      }),
    ).toThrow(RangeError);
    expect(() =>
      createEllipticalOrbit({
        perigeeAltitudeKm: 500,
        apogeeAltitudeKm: 400,
      }),
    ).toThrow(RangeError);
  });

  it("raising apogee at fixed perigee raises period, energy, and eccentricity", () => {
    const middle = createEllipticalOrbit({
      perigeeAltitudeKm: 420,
      apogeeAltitudeKm: 10000,
    });
    const higher = createEllipticalOrbit({
      perigeeAltitudeKm: 420,
      apogeeAltitudeKm: 30000,
    });

    expect(higher.eccentricity).toBeGreaterThan(middle.eccentricity);
    expect(higher.semiMajorAxisKm).toBeGreaterThan(middle.semiMajorAxisKm);
    expect(higher.periodSeconds).toBeGreaterThan(middle.periodSeconds);
    expect(higher.specificEnergyKm2S2).toBeGreaterThan(
      middle.specificEnergyKm2S2,
    );
    expect(higher.specificEnergyKm2S2).toBeLessThan(0);
    expect(higher.perigeeSpeedKmPerSecond).toBeGreaterThan(
      middle.perigeeSpeedKmPerSecond,
    );
    expect(higher.apogeeSpeedKmPerSecond).toBeLessThan(
      middle.apogeeSpeedKmPerSecond,
    );
  });
});

describe("speedAtRadiusKm", () => {
  it("matches perigee and apogee speeds at the boundaries", () => {
    expect(
      speedAtRadiusKm(ellipse, ellipse.perigeeRadiusKm),
    ).toBeCloseTo(ellipse.perigeeSpeedKmPerSecond, 9);
    expect(
      speedAtRadiusKm(ellipse, ellipse.apogeeRadiusKm),
    ).toBeCloseTo(ellipse.apogeeSpeedKmPerSecond, 9);
    expect(
      speedAtRadiusKm(ellipse, ellipse.semiMajorAxisKm),
    ).toBeCloseTo(
      Math.sqrt(EARTH_MU_KM3_S2 / ellipse.semiMajorAxisKm),
      9,
    );
  });

  it("rejects radii outside the orbit or non-finite values", () => {
    expect(() =>
      speedAtRadiusKm(ellipse, ellipse.perigeeRadiusKm - 1),
    ).toThrow(RangeError);
    expect(() =>
      speedAtRadiusKm(ellipse, ellipse.apogeeRadiusKm + 1),
    ).toThrow(RangeError);
    expect(() => speedAtRadiusKm(ellipse, Number.NaN)).toThrow(RangeError);
  });
});

describe("ellipsePlanePoints", () => {
  it("samples one closed ellipse with perigee on +x and apogee on -x", () => {
    const points = ellipsePlanePoints(ellipse, 180);

    expect(points).toHaveLength(181);
    expect(points[0].xKm).toBeCloseTo(ellipse.perigeeRadiusKm, 7);
    expect(points[0].yKm).toBeCloseTo(0, 7);
    expect(points[90].xKm).toBeCloseTo(-ellipse.apogeeRadiusKm, 7);
    expect(points[90].yKm).toBeCloseTo(0, 7);
    expect(points[180].xKm).toBeCloseTo(ellipse.perigeeRadiusKm, 7);
    expect(points[180].yKm).toBeCloseTo(0, 7);
  });

  it("keeps every point on the ellipse with Earth at one focus", () => {
    const points = ellipsePlanePoints(ellipse, 72);
    const centerX = -ellipse.focalDistanceKm;

    for (const point of points) {
      const radius = Math.hypot(point.xKm, point.yKm);
      expect(radius).toBeGreaterThanOrEqual(
        ellipse.perigeeRadiusKm - 1e-6,
      );
      expect(radius).toBeLessThanOrEqual(ellipse.apogeeRadiusKm + 1e-6);
      const ellipseEquation =
        ((point.xKm - centerX) / ellipse.semiMajorAxisKm) ** 2 +
        (point.yKm / ellipse.semiMinorAxisKm) ** 2;
      expect(ellipseEquation).toBeCloseTo(1, 9);
    }
  });

  it("gives a circle of radius a when eccentricity is zero", () => {
    const points = ellipsePlanePoints(circular, 36);
    for (const point of points) {
      expect(Math.hypot(point.xKm, point.yKm)).toBeCloseTo(
        circular.semiMajorAxisKm,
        8,
      );
    }
  });

  it.each([7, 2001, 36.5, Number.NaN])(
    "rejects invalid sampleCount %s",
    (sampleCount) => {
      expect(() => ellipsePlanePoints(ellipse, sampleCount)).toThrow(
        RangeError,
      );
    },
  );
});

describe("apogee-raise burn helpers", () => {
  it("are zero for a circular orbit", () => {
    expect(perigeeBurnDeltaVKmPerSecond(circular)).toBe(0);
    expect(apogeeCircularizationDeltaVKmPerSecond(circular)).toBe(0);
    expect(apogeeRaiseTotalDeltaVKmPerSecond(circular)).toBe(0);
  });

  it("give the perigee raise and apogee circularization for 420 x 20200 km", () => {
    expect(perigeeBurnDeltaVKmPerSecond(ellipse)).toBeCloseTo(2.008, 3);
    expect(apogeeCircularizationDeltaVKmPerSecond(ellipse)).toBeCloseTo(
      1.4019,
      3,
    );
    expect(apogeeRaiseTotalDeltaVKmPerSecond(ellipse)).toBeCloseTo(
      3.4099,
      3,
    );
    expect(apogeeRaiseTotalDeltaVKmPerSecond(ellipse)).toBeCloseTo(
      perigeeBurnDeltaVKmPerSecond(ellipse) +
        apogeeCircularizationDeltaVKmPerSecond(ellipse),
      12,
    );
  });

  it("burns are positive for an eccentric orbit and grow with apogee", () => {
    const higher = createEllipticalOrbit({
      perigeeAltitudeKm: 420,
      apogeeAltitudeKm: 36000,
    });

    expect(perigeeBurnDeltaVKmPerSecond(ellipse)).toBeGreaterThan(0);
    expect(apogeeCircularizationDeltaVKmPerSecond(ellipse)).toBeGreaterThan(0);
    expect(perigeeBurnDeltaVKmPerSecond(higher)).toBeGreaterThan(
      perigeeBurnDeltaVKmPerSecond(ellipse),
    );
    expect(apogeeRaiseTotalDeltaVKmPerSecond(higher)).toBeGreaterThan(
      apogeeRaiseTotalDeltaVKmPerSecond(ellipse),
    );
  });

  it("matches the vis-viva energy change at perigee", () => {
    const circularSpeed = Math.sqrt(
      EARTH_MU_KM3_S2 / ellipse.perigeeRadiusKm,
    );
    const perigeeBurn = perigeeBurnDeltaVKmPerSecond(ellipse);
    const speedAfterBurn = circularSpeed + perigeeBurn;
    const energyAfter =
      speedAfterBurn ** 2 / 2 -
      EARTH_MU_KM3_S2 / ellipse.perigeeRadiusKm;

    expect(speedAfterBurn).toBeCloseTo(
      ellipse.perigeeSpeedKmPerSecond,
      9,
    );
    expect(energyAfter).toBeCloseTo(ellipse.specificEnergyKm2S2, 9);
  });
});

describe("ellipsePositionAtTime", () => {
  it("starts at perigee, reaches apogee at half a period, and closes the orbit", () => {
    const start = ellipsePositionAtTime(ellipse, 0);
    expect(start.xKm).toBeCloseTo(ellipse.perigeeRadiusKm, 6);
    expect(start.yKm).toBeCloseTo(0, 6);

    const half = ellipsePositionAtTime(ellipse, ellipse.halfPeriodSeconds);
    expect(half.xKm).toBeCloseTo(-ellipse.apogeeRadiusKm, 6);
    expect(half.yKm).toBeCloseTo(0, 6);

    const full = ellipsePositionAtTime(ellipse, ellipse.periodSeconds);
    expect(full.xKm).toBeCloseTo(ellipse.perigeeRadiusKm, 6);
    expect(full.yKm).toBeCloseTo(0, 6);
  });

  it("keeps the radius between perigee and apogee with the vis-viva speed", () => {
    for (const fraction of [0.1, 0.25, 0.4, 0.6, 0.85]) {
      const point = ellipsePositionAtTime(
        ellipse,
        ellipse.periodSeconds * fraction,
      );
      const radiusKm = Math.hypot(point.xKm, point.yKm);
      expect(radiusKm).toBeGreaterThanOrEqual(ellipse.perigeeRadiusKm - 1e-6);
      expect(radiusKm).toBeLessThanOrEqual(ellipse.apogeeRadiusKm + 1e-6);
      const visViva = Math.sqrt(
        EARTH_MU_KM3_S2 * (2 / radiusKm - 1 / ellipse.semiMajorAxisKm),
      );
      expect(visViva).toBeCloseTo(speedAtRadiusKm(ellipse, radiusKm), 9);
    }
  });

  it("keeps a constant radius for a circular orbit", () => {
    for (const fraction of [0, 0.25, 0.5, 0.75]) {
      const point = ellipsePositionAtTime(
        circular,
        circular.periodSeconds * fraction,
      );
      expect(Math.hypot(point.xKm, point.yKm)).toBeCloseTo(
        circular.perigeeRadiusKm,
        6,
      );
    }
  });
});
