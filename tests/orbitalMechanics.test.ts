import { describe, expect, it } from "vitest";
import {
  CENTRAL_BODIES,
  CENTRAL_BODY_IDS,
  GRAVITATIONAL_CONSTANT_SI,
  circularOrbitSpeedMps,
  createBoundOrbitFromPeriapsis,
  createBoundOrbitFromSemiMajorAxis,
  degreesToRadians,
  eccentricityFromPeriapsisSpeed,
  eccentricityFromSemiMajorAxis,
  escapeVelocityMps,
  getCentralBody,
  gravitationalForceN,
  gravitationalForceOnSpacecraftN,
  joulesPerKilogramToMegajoulesPerKilogram,
  kilometresPerSecondToMetresPerSecond,
  kilometresToMetres,
  metresPerSecondToKilometresPerSecond,
  metresToKilometres,
  newtonsToKilonewtons,
  orbitalPeriodSeconds,
  orbitPlanePointsM,
  orbitSpeedProfile,
  periapsisSpeedForEccentricity,
  propagateBoundOrbit,
  radiansToDegrees,
  secondsToHours,
  secondsToMinutes,
  solveKeplerEquation,
  specificOrbitalEnergyJPerKg,
  visVivaSpeedMps,
  type CentralBodyId,
} from "@/modules/orbital-mechanics";

function expectRelativeClose(
  actual: number,
  expected: number,
  relativeTolerance = 1e-9,
) {
  expect(Math.abs(actual - expected) / Math.abs(expected)).toBeLessThan(
    relativeTolerance,
  );
}

describe("orbital mechanics units and constants", () => {
  it("round-trips length, speed, time, energy, force, and angle conversions", () => {
    expect(kilometresToMetres(420)).toBe(420_000);
    expect(metresToKilometres(420_000)).toBe(420);
    expect(kilometresPerSecondToMetresPerSecond(7.66)).toBeCloseTo(7660, 9);
    expect(metresPerSecondToKilometresPerSecond(7661.292)).toBeCloseTo(7.661292, 9);
    expect(secondsToMinutes(5569.44)).toBeCloseTo(92.824, 9);
    expect(secondsToHours(5569.44)).toBeCloseTo(5569.44 / 3600, 12);
    expect(joulesPerKilogramToMegajoulesPerKilogram(-29_347_700)).toBeCloseTo(
      -29.3477,
      9,
    );
    expect(newtonsToKilonewtons(8643.115)).toBeCloseTo(8.643115, 9);
    expect(degreesToRadians(180)).toBeCloseTo(Math.PI, 12);
    expect(radiansToDegrees(Math.PI / 2)).toBeCloseTo(90, 12);

    for (const value of [NaN, Infinity, -Infinity]) {
      expect(() => kilometresToMetres(value)).toThrow(RangeError);
      expect(() => secondsToHours(value)).toThrow(RangeError);
      expect(() => degreesToRadians(value)).toThrow(RangeError);
    }
  });

  it("defines Earth, Moon, and Mars with consistent mass and gravity data", () => {
    expect(CENTRAL_BODY_IDS).toEqual(["earth", "moon", "mars"]);
    expect(CENTRAL_BODIES).toHaveLength(3);
    expect(getCentralBody("earth").muM3S2).toBe(3.986004418e14);
    expect(getCentralBody("earth").meanRadiusM).toBe(6_371_000);
    expect(getCentralBody("moon").muM3S2).toBe(4.902800118e12);
    expect(getCentralBody("moon").meanRadiusM).toBe(1_737_400);
    expect(getCentralBody("mars").muM3S2).toBe(4.2828375214e13);
    expect(getCentralBody("mars").meanRadiusM).toBe(3_389_500);

    expect(GRAVITATIONAL_CONSTANT_SI).toBe(6.6743e-11);
    for (const body of CENTRAL_BODIES) {
      expectRelativeClose(GRAVITATIONAL_CONSTANT_SI * body.massKg, body.muM3S2);
      expect(body.massKg).toBeGreaterThan(0);
    }
    // The implied masses agree with the NASA fact-sheet values to 4 digits.
    expect(getCentralBody("earth").massKg / 5.9722e24).toBeCloseTo(1, 4);
    expect(getCentralBody("moon").massKg / 7.346e22).toBeCloseTo(1, 3);
    expect(getCentralBody("mars").massKg / 6.4169e23).toBeCloseTo(1, 4);
    expect(() => getCentralBody("venus")).toThrow(RangeError);
  });
});

describe("circular orbits, escape speed, force, and energy", () => {
  it("calculates circular speed for each body and known reference cases", () => {
    expectRelativeClose(
      circularOrbitSpeedMps("earth", 6_791_000),
      7661.292,
      1e-6,
    );
    expectRelativeClose(
      circularOrbitSpeedMps("earth", 6_371_000),
      7909.792,
      1e-6,
    );
    expectRelativeClose(
      circularOrbitSpeedMps("moon", 1_837_400),
      1633.504,
      1e-6,
    );
    expectRelativeClose(
      circularOrbitSpeedMps("mars", 3_789_500),
      3361.823,
      1e-6,
    );

    // Speed falls as radius grows for every body.
    expect(
      circularOrbitSpeedMps("earth", 10_000_000),
    ).toBeLessThan(circularOrbitSpeedMps("earth", 7_000_000));

    for (const body of CENTRAL_BODIES) {
      const radius = body.meanRadiusM * 1.2;
      const speed = circularOrbitSpeedMps(body.id, radius);
      expectRelativeClose(speed * speed * radius, body.muM3S2);
    }

    expect(() => circularOrbitSpeedMps("earth", 0)).toThrow(RangeError);
    expect(() => circularOrbitSpeedMps("earth", -1)).toThrow(RangeError);
    expect(() => circularOrbitSpeedMps("earth", Number.NaN)).toThrow(RangeError);
    expect(() => circularOrbitSpeedMps("pluto" as CentralBodyId, 1e7)).toThrow(
      RangeError,
    );
  });

  it("calculates orbital period and agrees with Kepler's third law", () => {
    expectRelativeClose(
      orbitalPeriodSeconds("earth", 6_791_000),
      5569.44,
      1e-6,
    );
    expect(secondsToMinutes(orbitalPeriodSeconds("earth", 6_791_000))).toBeCloseTo(
      92.824,
      2,
    );
    expectRelativeClose(
      orbitalPeriodSeconds("moon", 1_837_400),
      7067.46,
      1e-6,
    );
    expectRelativeClose(
      orbitalPeriodSeconds("mars", 3_789_500),
      7082.51,
      1e-6,
    );

    // T^2 / a^3 equals 4*pi^2 / mu for a larger orbit.
    const semiMajorAxis = 20_000_000;
    const period = orbitalPeriodSeconds("earth", semiMajorAxis);
    expectRelativeClose(
      (period * period) / semiMajorAxis ** 3,
      (4 * Math.PI * Math.PI) / getCentralBody("earth").muM3S2,
    );

    expect(() => orbitalPeriodSeconds("earth", 0)).toThrow(RangeError);
    expect(() => orbitalPeriodSeconds("earth", Infinity)).toThrow(RangeError);
  });

  it("calculates escape speed and its relation to circular speed", () => {
    expectRelativeClose(escapeVelocityMps("earth", 6_371_000), 11186.136, 1e-6);
    expectRelativeClose(escapeVelocityMps("moon", 1_737_400), 2375.676, 1e-6);
    expectRelativeClose(escapeVelocityMps("mars", 3_389_500), 5027.047, 1e-6);

    for (const body of CENTRAL_BODIES) {
      const radius = body.meanRadiusM * 1.5;
      const circular = circularOrbitSpeedMps(body.id, radius);
      const escape = escapeVelocityMps(body.id, radius);
      expectRelativeClose(escape, Math.SQRT2 * circular);
    }

    expect(() => escapeVelocityMps("earth", 0)).toThrow(RangeError);
    expect(() => escapeVelocityMps("mars", NaN)).toThrow(RangeError);
  });

  it("calculates gravitational force with the inverse-square law", () => {
    const earth = getCentralBody("earth");
    const distance = 6_791_000;
    const force = gravitationalForceN(earth.massKg, 1000, distance);
    expectRelativeClose(force, 8643.115, 1e-6);
    expectRelativeClose(
      force,
      gravitationalForceOnSpacecraftN("earth", 1000, distance),
    );
    // Symmetry in the two masses and inverse-square scaling with distance.
    expect(gravitationalForceN(1000, earth.massKg, distance)).toBeCloseTo(
      force,
      9,
    );
    expect(gravitationalForceN(earth.massKg, 1000, distance * 2)).toBeCloseTo(
      force / 4,
      9,
    );
    // Force per unit mass equals mu / r^2.
    expectRelativeClose(force / 1000, earth.muM3S2 / (distance * distance));

    expect(() => gravitationalForceN(0, 1000, distance)).toThrow(RangeError);
    expect(() => gravitationalForceN(earth.massKg, 0, distance)).toThrow(
      RangeError,
    );
    expect(() => gravitationalForceN(earth.massKg, 1000, 0)).toThrow(RangeError);
    expect(() => gravitationalForceN(earth.massKg, 1000, NaN)).toThrow(
      RangeError,
    );
  });

  it("calculates specific orbital energy for bound, escape, and unbound cases", () => {
    const earth = getCentralBody("earth");
    const radius = 6_791_000;
    const circularSpeed = circularOrbitSpeedMps("earth", radius);
    const circularEnergy = specificOrbitalEnergyJPerKg(
      "earth",
      radius,
      circularSpeed,
    );
    expectRelativeClose(circularEnergy, -29_347_698, 1e-5);
    expectRelativeClose(circularEnergy, -earth.muM3S2 / (2 * radius));
    expectRelativeClose(circularEnergy, (-circularSpeed * circularSpeed) / 2);

    const escapeSpeed = escapeVelocityMps("earth", radius);
    expect(
      Math.abs(specificOrbitalEnergyJPerKg("earth", radius, escapeSpeed)),
    ).toBeLessThan(1);
    expect(
      specificOrbitalEnergyJPerKg("earth", radius, escapeSpeed * 1.1),
    ).toBeGreaterThan(0);
    expect(
      specificOrbitalEnergyJPerKg("earth", radius, circularSpeed * 0.5),
    ).toBeLessThan(circularEnergy);

    expect(() => specificOrbitalEnergyJPerKg("earth", 0, 1000)).toThrow(
      RangeError,
    );
    expect(() => specificOrbitalEnergyJPerKg("earth", radius, -1)).toThrow(
      RangeError,
    );
    expect(() => specificOrbitalEnergyJPerKg("earth", radius, NaN)).toThrow(
      RangeError,
    );
  });
});

describe("bound elliptical orbits", () => {
  it("builds geometry, speeds, period, and energy from periapsis radius", () => {
    const earth = getCentralBody("earth");
    const periapsisRadius = earth.meanRadiusM + 420_000;
    const orbit = createBoundOrbitFromPeriapsis({
      bodyId: "earth",
      periapsisRadiusM: periapsisRadius,
      eccentricity: 0.5,
    });

    expect(orbit.classification).toBe("elliptical");
    expect(orbit.semiMajorAxisM).toBeCloseTo(13_582_000, 6);
    expect(orbit.periapsisRadiusM).toBeCloseTo(periapsisRadius, 6);
    expect(orbit.apoapsisRadiusM).toBeCloseTo(20_373_000, 6);
    expect(orbit.periapsisAltitudeM).toBeCloseTo(420_000, 6);
    expect(orbit.apoapsisAltitudeM).toBeCloseTo(14_002_000, 6);
    expectRelativeClose(orbit.semiMajorAxisM, (orbit.periapsisRadiusM + orbit.apoapsisRadiusM) / 2);
    expectRelativeClose(orbit.eccentricity, (orbit.apoapsisRadiusM - orbit.periapsisRadiusM) / (orbit.apoapsisRadiusM + orbit.periapsisRadiusM));
    expectRelativeClose(orbit.periapsisSpeedMps, 9383.128, 1e-6);
    expectRelativeClose(orbit.apoapsisSpeedMps, 3127.709, 1e-6);
    expectRelativeClose(orbit.periodSeconds, 15752.757, 1e-6);
    expectRelativeClose(orbit.specificEnergyJPerKg, -14_673_849.28, 1e-6);
    expectRelativeClose(orbit.specificEnergyJPerKg, -earth.muM3S2 / (2 * orbit.semiMajorAxisM));
    expectRelativeClose(orbit.meanMotionRadPerS, (2 * Math.PI) / orbit.periodSeconds);

    const circularAtPeriapsis = circularOrbitSpeedMps("earth", periapsisRadius);
    expect(orbit.periapsisSpeedMps).toBeGreaterThan(circularAtPeriapsis);
    expect(circularAtPeriapsis).toBeGreaterThan(orbit.apoapsisSpeedMps);
    expectRelativeClose(
      visVivaSpeedMps("earth", orbit.periapsisRadiusM, orbit.semiMajorAxisM),
      orbit.periapsisSpeedMps,
    );
    expectRelativeClose(
      visVivaSpeedMps("earth", orbit.apoapsisRadiusM, orbit.semiMajorAxisM),
      orbit.apoapsisSpeedMps,
    );
  });

  it("classifies equal-radius orbits as circular with equal periapsis and apoapsis speeds", () => {
    const orbit = createBoundOrbitFromPeriapsis({
      bodyId: "moon",
      periapsisRadiusM: 1_837_400,
      eccentricity: 0,
    });
    expect(orbit.classification).toBe("circular");
    expect(orbit.periapsisRadiusM).toBe(orbit.apoapsisRadiusM);
    expect(orbit.periapsisAltitudeM).toBeCloseTo(100_000, 6);
    expect(orbit.periapsisSpeedMps).toBe(orbit.apoapsisSpeedMps);
    expectRelativeClose(
      orbit.periapsisSpeedMps,
      circularOrbitSpeedMps("moon", 1_837_400),
    );
    expectRelativeClose(
      orbit.periodSeconds,
      orbitalPeriodSeconds("moon", 1_837_400),
    );
    expectRelativeClose(
      orbit.specificEnergyJPerKg,
      -getCentralBody("moon").muM3S2 / (2 * 1_837_400),
    );
  });

  it("builds the same orbit from semi-major axis and eccentricity", () => {
    const orbit = createBoundOrbitFromSemiMajorAxis({
      bodyId: "mars",
      semiMajorAxisM: 12_000_000,
      eccentricity: 0.25,
    });
    expect(orbit.periapsisRadiusM).toBe(9_000_000);
    expect(orbit.apoapsisRadiusM).toBe(15_000_000);
    expect(orbit.periapsisAltitudeM).toBe(9_000_000 - 3_389_500);
    expect(orbit.apoapsisAltitudeM).toBe(15_000_000 - 3_389_500);
    expectRelativeClose(
      orbit.periodSeconds,
      orbitalPeriodSeconds("mars", 12_000_000),
    );
    expectRelativeClose(orbit.specificEnergyJPerKg, -getCentralBody("mars").muM3S2 / 24_000_000);
  });

  it("rejects invalid semi-major axes, eccentricities, and surface-crossing orbits", () => {
    expect(() =>
      createBoundOrbitFromPeriapsis({
        bodyId: "earth",
        periapsisRadiusM: 6_371_000,
        eccentricity: 0,
      }),
    ).toThrow(RangeError);
    expect(() =>
      createBoundOrbitFromPeriapsis({
        bodyId: "earth",
        periapsisRadiusM: 6_371_000 - 1,
        eccentricity: 0,
      }),
    ).toThrow(RangeError);
    for (const eccentricity of [-0.01, 1, 1.2, NaN, Infinity]) {
      expect(() =>
        createBoundOrbitFromPeriapsis({
          bodyId: "earth",
          periapsisRadiusM: 7_000_000,
          eccentricity,
        }),
      ).toThrow(RangeError);
    }
    expect(() =>
      createBoundOrbitFromSemiMajorAxis({
        bodyId: "earth",
        semiMajorAxisM: 0,
        eccentricity: 0,
      }),
    ).toThrow(RangeError);
    expect(() =>
      createBoundOrbitFromSemiMajorAxis({
        bodyId: "earth",
        semiMajorAxisM: 3_000_000,
        eccentricity: 0.2,
      }),
    ).toThrow(RangeError);
    expect(() =>
      createBoundOrbitFromSemiMajorAxis({
        bodyId: "moon",
        semiMajorAxisM: 2_000_000,
        eccentricity: 0.2,
      }),
    ).toThrow(RangeError);
    expect(() => visVivaSpeedMps("earth", 0, 6_791_000)).toThrow(RangeError);
    expect(() => visVivaSpeedMps("earth", 100_000, 0)).toThrow(RangeError);
    expect(() =>
      visVivaSpeedMps("earth", 2 * 6_791_000, 6_791_000),
    ).toThrow(RangeError);
  });

  it("derives eccentricity from periapsis speed and inverse, with validation", () => {
    const radius = 6_791_000;
    const circular = circularOrbitSpeedMps("earth", radius);
    const escape = escapeVelocityMps("earth", radius);
    const targetSpeed = 9383.128;
    const eccentricity = eccentricityFromPeriapsisSpeed({
      bodyId: "earth",
      periapsisRadiusM: radius,
      periapsisSpeedMps: targetSpeed,
    });
    expect(eccentricity).toBeCloseTo(0.5, 5);
    expectRelativeClose(
      periapsisSpeedForEccentricity("earth", radius, eccentricity),
      targetSpeed,
      1e-6,
    );
    expectRelativeClose(
      periapsisSpeedForEccentricity("earth", radius, 0),
      circular,
    );
    expect(
      periapsisSpeedForEccentricity("earth", radius, 0.8),
    ).toBeGreaterThan(periapsisSpeedForEccentricity("earth", radius, 0.4));
    expect(
      eccentricityFromPeriapsisSpeed({
        bodyId: "earth",
        periapsisRadiusM: radius,
        periapsisSpeedMps: circular,
      }),
    ).toBeCloseTo(0, 10);

    expect(() =>
      eccentricityFromPeriapsisSpeed({
        bodyId: "earth",
        periapsisRadiusM: radius,
        periapsisSpeedMps: circular * 0.99,
      }),
    ).toThrow(RangeError);
    expect(() =>
      eccentricityFromPeriapsisSpeed({
        bodyId: "earth",
        periapsisRadiusM: radius,
        periapsisSpeedMps: escape,
      }),
    ).toThrow(RangeError);
    expect(() =>
      eccentricityFromPeriapsisSpeed({
        bodyId: "earth",
        periapsisRadiusM: radius,
        periapsisSpeedMps: escape * 1.05,
      }),
    ).toThrow(RangeError);
    expect(() =>
      eccentricityFromPeriapsisSpeed({
        bodyId: "earth",
        periapsisRadiusM: 6_000_000,
        periapsisSpeedMps: 7000,
      }),
    ).toThrow(RangeError);
  });

  it("derives eccentricity from semi-major axis and rejects impossible shapes", () => {
    const radius = 6_791_000;
    const circularE = eccentricityFromSemiMajorAxis({
      bodyId: "earth",
      periapsisRadiusM: radius,
      semiMajorAxisM: radius,
    });
    expect(circularE).toBeCloseTo(0, 10);

    const eccentricity = eccentricityFromSemiMajorAxis({
      bodyId: "earth",
      periapsisRadiusM: radius,
      semiMajorAxisM: radius / 0.5,
    });
    expect(eccentricity).toBeCloseTo(0.5, 10);
    expect(() =>
      eccentricityFromSemiMajorAxis({
        bodyId: "earth",
        periapsisRadiusM: radius,
        semiMajorAxisM: radius - 1,
      }),
    ).toThrow(RangeError);
    expect(() =>
      eccentricityFromSemiMajorAxis({
        bodyId: "earth",
        periapsisRadiusM: 6_000_000,
        semiMajorAxisM: 8_000_000,
      }),
    ).toThrow(RangeError);
    expect(() =>
      eccentricityFromSemiMajorAxis({
        bodyId: "earth",
        periapsisRadiusM: radius,
        semiMajorAxisM: Infinity,
      }),
    ).toThrow(RangeError);
  });
});

describe("Kepler propagation and sampled geometry", () => {
  const earthOrbit = createBoundOrbitFromPeriapsis({
    bodyId: "earth",
    periapsisRadiusM: 6_791_000,
    eccentricity: 0.5,
  });
  const circularOrbit = createBoundOrbitFromPeriapsis({
    bodyId: "earth",
    periapsisRadiusM: 6_791_000,
    eccentricity: 0,
  });

  it("solves Kepler's equation accurately for circular and eccentric orbits", () => {
    const expectations: Array<[number, number]> = [
      [0, 0],
      [Math.PI / 2, 0],
      [Math.PI, 0],
      [2 * Math.PI, 0],
      [0.4, 0.3],
      [2.1, 0.7],
      [5.9, 0.9],
      [Math.PI, 0.9],
    ];
    for (const [meanAnomaly, eccentricity] of expectations) {
      const E = solveKeplerEquation(meanAnomaly, eccentricity);
      expect(E).toBeGreaterThanOrEqual(0);
      expect(E).toBeLessThan(2 * Math.PI + 1e-12);
      const residual = E - eccentricity * Math.sin(E) - (meanAnomaly % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      expect(Math.abs(residual)).toBeLessThan(1e-10);
    }
    expect(solveKeplerEquation(Math.PI / 2, 0)).toBeCloseTo(Math.PI / 2, 12);
    expect(() => solveKeplerEquation(NaN, 0.2)).toThrow(RangeError);
    expect(() => solveKeplerEquation(1, 1)).toThrow(RangeError);
    expect(() => solveKeplerEquation(1, -0.1)).toThrow(RangeError);
  });

  it("starts at periapsis at t = 0 and reaches apoapsis at half a period", () => {
    const start = propagateBoundOrbit(earthOrbit, 0);
    expect(start.positionM.xM).toBeCloseTo(earthOrbit.periapsisRadiusM, 6);
    expect(start.positionM.yM).toBeCloseTo(0, 6);
    expect(start.radiusM).toBeCloseTo(earthOrbit.periapsisRadiusM, 6);
    expect(start.altitudeM).toBeCloseTo(420_000, 6);
    expect(start.speedMps).toBeCloseTo(earthOrbit.periapsisSpeedMps, 6);
    expect(start.meanAnomalyRad).toBe(0);
    expect(start.trueAnomalyRad).toBe(0);

    const half = propagateBoundOrbit(earthOrbit, earthOrbit.periodSeconds / 2);
    expect(half.positionM.xM).toBeCloseTo(-earthOrbit.apoapsisRadiusM, 3);
    expect(Math.abs(half.positionM.yM)).toBeLessThan(2);
    expect(half.radiusM).toBeCloseTo(earthOrbit.apoapsisRadiusM, 3);
    expect(half.altitudeM).toBeCloseTo(14_002_000, 2);
    expect(half.speedMps).toBeCloseTo(earthOrbit.apoapsisSpeedMps, 6);
    expect(half.trueAnomalyRad).toBeCloseTo(Math.PI, 6);
    expect(half.speedMps).toBeLessThan(start.speedMps);

    const quarter = propagateBoundOrbit(earthOrbit, earthOrbit.periodSeconds / 4);
    expect(quarter.positionM.xM).toBeLessThan(0);
    expect(quarter.positionM.yM).toBeGreaterThan(0);
    expect(quarter.radiusM).toBeGreaterThan(earthOrbit.periapsisRadiusM);
    expect(quarter.radiusM).toBeLessThan(earthOrbit.apoapsisRadiusM);
  });

  it("closes the orbit after one period and conserves energy and angular momentum", () => {
    const samples = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 0.999].map((fraction) =>
      propagateBoundOrbit(earthOrbit, fraction * earthOrbit.periodSeconds),
    );
    for (const state of samples) {
      expect(state.radiusM).toBeGreaterThanOrEqual(
        earthOrbit.periapsisRadiusM - 1e-4,
      );
      expect(state.radiusM).toBeLessThanOrEqual(
        earthOrbit.apoapsisRadiusM + 1e-4,
      );
      expect(state.altitudeM).toBeGreaterThan(0);
      const energy =
        (state.speedMps * state.speedMps) / 2 -
        earthOrbit.muM3S2 / state.radiusM;
      expectRelativeClose(energy, earthOrbit.specificEnergyJPerKg, 1e-8);
      const angularMomentum =
        state.positionM.xM * state.velocityMps.yMps -
        state.positionM.yM * state.velocityMps.xMps;
      expectRelativeClose(
        Math.abs(angularMomentum),
        Math.sqrt(
          earthOrbit.muM3S2 *
            earthOrbit.semiMajorAxisM *
            (1 - earthOrbit.eccentricity * earthOrbit.eccentricity),
        ),
        1e-8,
      );
      expectRelativeClose(
        state.speedMps,
        visVivaSpeedMps("earth", state.radiusM, earthOrbit.semiMajorAxisM),
        1e-8,
      );
    }

    const afterOnePeriod = propagateBoundOrbit(
      earthOrbit,
      earthOrbit.periodSeconds,
    );
    expect(afterOnePeriod.positionM.xM).toBeCloseTo(
      earthOrbit.periapsisRadiusM,
      3,
    );
    expect(afterOnePeriod.positionM.yM).toBeCloseTo(0, 3);
    expect(afterOnePeriod.speedMps).toBeCloseTo(earthOrbit.periapsisSpeedMps, 5);
    expect(afterOnePeriod.orbitFraction).toBeCloseTo(0, 8);
  });

  it("keeps circular orbits at constant radius and speed for all times", () => {
    const quarter = propagateBoundOrbit(
      circularOrbit,
      circularOrbit.periodSeconds / 4,
    );
    expect(quarter.radiusM).toBeCloseTo(6_791_000, 6);
    expect(quarter.speedMps).toBeCloseTo(circularOrbit.periapsisSpeedMps, 9);
    expect(quarter.positionM.xM).toBeCloseTo(0, 3);
    expect(quarter.positionM.yM).toBeCloseTo(6_791_000, 3);
    expect(quarter.trueAnomalyRad).toBeCloseTo(Math.PI / 2, 8);

    for (const fraction of [0.1, 0.3, 0.6, 0.85]) {
      const state = propagateBoundOrbit(
        circularOrbit,
        fraction * circularOrbit.periodSeconds,
      );
      expect(state.radiusM).toBeCloseTo(6_791_000, 5);
      expect(state.speedMps).toBeCloseTo(circularOrbit.periapsisSpeedMps, 8);
      expect(state.radiusM).toBeCloseTo(state.altitudeM + 6_371_000, 5);
    }
  });

  it("handles high eccentricity and rejects invalid propagation inputs", () => {
    const highE = createBoundOrbitFromPeriapsis({
      bodyId: "mars",
      periapsisRadiusM: 3_789_500,
      eccentricity: 0.9,
    });
    const samples = [0, 0.1, 0.25, 0.5, 0.75, 0.95].map((fraction) => {
      const state = propagateBoundOrbit(highE, fraction * highE.periodSeconds);
      expect(Number.isFinite(state.radiusM)).toBe(true);
      expect(Number.isFinite(state.speedMps)).toBe(true);
      expect(state.radiusM).toBeGreaterThanOrEqual(
        highE.periapsisRadiusM - 1e-3,
      );
      expect(state.radiusM).toBeLessThanOrEqual(highE.apoapsisRadiusM + 1e-3);
      return state;
    });
    expect(samples[0].speedMps).toBeGreaterThan(samples[3].speedMps);

    expect(() => propagateBoundOrbit(earthOrbit, NaN)).toThrow(RangeError);
    expect(() => propagateBoundOrbit(earthOrbit, Infinity)).toThrow(RangeError);
  });

  it("samples closed orbit paths and speed profiles from the model", () => {
    const points = orbitPlanePointsM(earthOrbit, 64);
    expect(points).toHaveLength(65);
    expect(points[0].xM).toBeCloseTo(earthOrbit.periapsisRadiusM, 6);
    expect(points[0].yM).toBeCloseTo(0, 6);
    expect(points[64].xM).toBeCloseTo(points[0].xM, 9);
    expect(points[64].yM).toBeCloseTo(points[0].yM, 9);
    const radii = points.map((point) => Math.hypot(point.xM, point.yM));
    expect(Math.min(...radii)).toBeGreaterThanOrEqual(
      earthOrbit.periapsisRadiusM - 1e-3,
    );
    expect(Math.max(...radii)).toBeLessThanOrEqual(
      earthOrbit.apoapsisRadiusM + 1e-3,
    );
    // The minimum radius is approximately one periapsis sample away.
    expect(Math.min(...radii)).toBeLessThan(earthOrbit.periapsisRadiusM * 1.03);
    expect(() => orbitPlanePointsM(earthOrbit, 7)).toThrow(RangeError);
    expect(() => orbitPlanePointsM(earthOrbit, 2001)).toThrow(RangeError);
    expect(() => orbitPlanePointsM(earthOrbit, 64.5)).toThrow(RangeError);

    const profile = orbitSpeedProfile(earthOrbit, 72);
    expect(profile).toHaveLength(73);
    expect(profile[0].meanAnomalyDeg).toBe(0);
    expect(profile[72].meanAnomalyDeg).toBe(360);
    expect(profile[0].speedMps).toBeCloseTo(earthOrbit.periapsisSpeedMps, 6);
    expect(profile[36].speedMps).toBeCloseTo(earthOrbit.apoapsisSpeedMps, 6);
    expect(profile[0].speedMps).toBeGreaterThan(profile[36].speedMps);
    expect(profile[0].speedMps).toBeCloseTo(profile[72].speedMps, 8);
    expect(profile[0].trueAnomalyDeg).toBeCloseTo(0, 6);

    const circularProfile = orbitSpeedProfile(circularOrbit, 24);
    for (const point of circularProfile) {
      expect(point.speedMps).toBeCloseTo(circularOrbit.periapsisSpeedMps, 8);
      expect(point.radiusM).toBeCloseTo(6_791_000, 5);
    }
    expect(() => orbitSpeedProfile(earthOrbit, 4)).toThrow(RangeError);
    expect(() => orbitSpeedProfile(earthOrbit, 721)).toThrow(RangeError);
  });
});
