import { describe, expect, it } from "vitest";
import {
  MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS,
  MANEUVER_PLANE_CHANGE_LIMITS,
  MANEUVER_TARGET_ALTITUDE_LIMITS,
} from "@/content/orbitalLab";
import {
  CENTRAL_BODY_IDS,
  circularOrbitSpeedMps,
  getCentralBody,
  kilometresToMetres,
  metresToKilometres,
  orbitalPeriodSeconds,
  planeChangeDeltaVMps,
  planBiEllipticTransfer,
  planHohmannTransfer,
  planPlaneChange,
  secondsToHours,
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

describe("Hohmann transfers", () => {
  it("matches the reference LEO-to-GEO transfer around Earth", () => {
    const startRadiusM = 6_791_000;
    const targetRadiusM = 42_157_000;
    const plan = planHohmannTransfer({
      bodyId: "earth",
      startRadiusM,
      targetRadiusM,
    });

    expect(plan.kind).toBe("hohmann");
    expect(plan.bodyId).toBe("earth");
    expect(plan.startAltitudeM).toBeCloseTo(420_000, 6);
    expect(plan.targetAltitudeM).toBeCloseTo(35_786_000, 6);
    expect(plan.transferSemiMajorAxisM).toBeCloseTo(24_474_000, 6);
    expect(plan.transferEccentricity).toBeCloseTo(0.72252186, 8);
    expect(plan.burns).toHaveLength(2);
    expect(plan.burns.map((burn) => burn.order)).toEqual([1, 2]);
    expect(plan.burns.map((burn) => burn.direction)).toEqual([
      "prograde",
      "prograde",
    ]);

    expect(plan.burns[0].deltaVMps).toBeCloseTo(2393.7616, 4);
    expect(plan.burns[1].deltaVMps).toBeCloseTo(1455.1699, 4);
    expectRelativeClose(plan.totalDeltaVMps, 3848.931463, 1e-8);
    expectRelativeClose(plan.totalTimeSeconds, 19051.905487, 1e-8);
    expectRelativeClose(
      plan.totalDeltaVMps,
      plan.burns.reduce((sum, burn) => sum + burn.deltaVMps, 0),
    );

    // Each burn is the difference between the transfer and circular speeds.
    expect(plan.burns[0].speedBeforeMps).toBeCloseTo(
      circularOrbitSpeedMps("earth", startRadiusM),
      6,
    );
    expect(plan.burns[1].speedAfterMps).toBeCloseTo(
      circularOrbitSpeedMps("earth", targetRadiusM),
      6,
    );
    expect(plan.burns[0].speedAfterMps).toBeCloseTo(
      plan.burns[0].speedBeforeMps + plan.burns[0].deltaVMps,
      6,
    );
    expect(plan.burns[1].speedAfterMps).toBeCloseTo(
      plan.burns[1].speedBeforeMps + plan.burns[1].deltaVMps,
      6,
    );

    // Transfer time is half the period of the transfer ellipse.
    expectRelativeClose(
      plan.totalTimeSeconds,
      orbitalPeriodSeconds("earth", plan.transferSemiMajorAxisM) / 2,
      1e-9,
    );

    expect(plan.paths).toHaveLength(2);
    expect(plan.paths.map((path) => path.role)).toEqual(["transfer", "target"]);
    const transferPath = plan.paths[0].orbit;
    expect(transferPath.periapsisRadiusM).toBeCloseTo(startRadiusM, 3);
    expect(transferPath.apoapsisRadiusM).toBeCloseTo(targetRadiusM, 3);
    expectRelativeClose(
      transferPath.eccentricity,
      plan.transferEccentricity,
      1e-10,
    );
    const targetPath = plan.paths[1].orbit;
    expect(targetPath.classification).toBe("circular");
    expect(targetPath.periapsisRadiusM).toBeCloseTo(targetRadiusM, 3);
    expect(targetPath.apoapsisRadiusM).toBeCloseTo(targetRadiusM, 3);
  });

  it("matches reference Moon and Mars transfers and scales with radius ratio", () => {
    const moonPlan = planHohmannTransfer({
      bodyId: "moon",
      startRadiusM: 1_837_400,
      targetRadiusM: 6_737_400,
    });
    expectRelativeClose(moonPlan.totalDeltaVMps, 708.817697, 1e-6);
    expectRelativeClose(moonPlan.totalTimeSeconds, 12595.597794, 1e-6);

    const marsPlan = planHohmannTransfer({
      bodyId: "mars",
      startRadiusM: 3_789_500,
      targetRadiusM: 20_421_500,
    });
    expectRelativeClose(marsPlan.totalDeltaVMps, 1642.538389, 1e-6);
    expectRelativeClose(marsPlan.totalTimeSeconds, 20218.930124, 1e-6);

    // A higher target orbit needs more total delta-v and a longer coast.
    const earthLow = planHohmannTransfer({
      bodyId: "earth",
      startRadiusM: 6_791_000,
      targetRadiusM: 10_000_000,
    });
    const earthHigh = planHohmannTransfer({
      bodyId: "earth",
      startRadiusM: 6_791_000,
      targetRadiusM: 20_000_000,
    });
    expect(earthHigh.totalDeltaVMps).toBeGreaterThan(earthLow.totalDeltaVMps);
    expect(earthHigh.totalTimeSeconds).toBeGreaterThan(earthLow.totalTimeSeconds);
  });

  it("rejects invalid radii and non-raising transfers", () => {
    expect(() =>
      planHohmannTransfer({
        bodyId: "earth",
        startRadiusM: 6_371_000,
        targetRadiusM: 10_000_000,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planHohmannTransfer({
        bodyId: "earth",
        startRadiusM: 8_000_000,
        targetRadiusM: 8_000_000,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planHohmannTransfer({
        bodyId: "earth",
        startRadiusM: 8_000_000,
        targetRadiusM: 7_000_000,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planHohmannTransfer({
        bodyId: "moon",
        startRadiusM: 1_837_400,
        targetRadiusM: 1_737_400,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planHohmannTransfer({
        bodyId: "mars",
        startRadiusM: NaN,
        targetRadiusM: 10_000_000,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planHohmannTransfer({
        bodyId: "earth",
        startRadiusM: 6_791_000,
        targetRadiusM: Infinity,
      }),
    ).toThrow(RangeError);
  });
});

describe("bi-elliptic transfers", () => {
  it("computes three burns and can save delta-v for a large radius ratio", () => {
    const startRadiusM = 6_791_000;
    const targetRadiusM = 156_371_000; // 150,000 km altitude above Earth
    const intermediateApoapsisRadiusM = 506_371_000; // 500,000 km altitude
    const biElliptic = planBiEllipticTransfer({
      bodyId: "earth",
      startRadiusM,
      targetRadiusM,
      intermediateApoapsisRadiusM,
    });
    const hohmann = planHohmannTransfer({
      bodyId: "earth",
      startRadiusM,
      targetRadiusM,
    });

    expect(biElliptic.kind).toBe("bi-elliptic");
    expect(biElliptic.burns).toHaveLength(3);
    expect(biElliptic.burns.map((burn) => burn.direction)).toEqual([
      "prograde",
      "prograde",
      "retrograde",
    ]);
    expect(biElliptic.intermediateApoapsisRadiusM).toBe(
      intermediateApoapsisRadiusM,
    );
    expect(biElliptic.intermediateApoapsisAltitudeM).toBeCloseTo(
      500_000_000,
      6,
    );
    expect(biElliptic.firstTransferSemiMajorAxisM).toBeCloseTo(
      (startRadiusM + intermediateApoapsisRadiusM) / 2,
      6,
    );
    expect(biElliptic.secondTransferSemiMajorAxisM).toBeCloseTo(
      (targetRadiusM + intermediateApoapsisRadiusM) / 2,
      6,
    );

    expectRelativeClose(
      biElliptic.totalDeltaVMps,
      3943.674158,
      1e-6,
    );
    expect(biElliptic.totalDeltaVMps).toBeLessThan(hohmann.totalDeltaVMps);
    expect(hohmann.totalDeltaVMps).toBeCloseTo(4081.476863, 4);
    expectRelativeClose(
      biElliptic.totalTimeSeconds,
      443.3086700953 * 3600,
      1e-6,
    );
    expect(biElliptic.totalTimeSeconds).toBeGreaterThan(
      hohmann.totalTimeSeconds,
    );

    // Total delta-v is the sum of the three burn magnitudes, and the final
    // retrograde burn ends at the target circular speed.
    expectRelativeClose(
      biElliptic.totalDeltaVMps,
      biElliptic.burns.reduce((sum, burn) => sum + burn.deltaVMps, 0),
    );
    const finalBurn = biElliptic.burns[2];
    expect(finalBurn.speedAfterMps).toBeCloseTo(
      circularOrbitSpeedMps("earth", targetRadiusM),
      6,
    );
    expect(finalBurn.speedBeforeMps - finalBurn.speedAfterMps).toBeCloseTo(
      finalBurn.deltaVMps,
      6,
    );

    expect(biElliptic.paths).toHaveLength(3);
    expect(biElliptic.paths.map((path) => path.role)).toEqual([
      "transfer",
      "transfer",
      "target",
    ]);
    expect(biElliptic.paths[0].orbit.periapsisRadiusM).toBeCloseTo(
      startRadiusM,
      3,
    );
    expect(biElliptic.paths[0].orbit.apoapsisRadiusM).toBeCloseTo(
      intermediateApoapsisRadiusM,
      3,
    );
    expect(biElliptic.paths[1].orbit.periapsisRadiusM).toBeCloseTo(
      targetRadiusM,
      3,
    );
    expect(biElliptic.paths[1].orbit.apoapsisRadiusM).toBeCloseTo(
      intermediateApoapsisRadiusM,
      3,
    );
    expect(biElliptic.paths[2].orbit.classification).toBe("circular");
    expect(biElliptic.paths[2].orbit.periapsisRadiusM).toBeCloseTo(
      targetRadiusM,
      3,
    );
  });

  it("uses more delta-v than Hohmann for the default LEO-to-GEO case", () => {
    const hohmann = planHohmannTransfer({
      bodyId: "earth",
      startRadiusM: 6_791_000,
      targetRadiusM: 42_157_000,
    });
    const biElliptic = planBiEllipticTransfer({
      bodyId: "earth",
      startRadiusM: 6_791_000,
      targetRadiusM: 42_157_000,
      intermediateApoapsisRadiusM: 200_000_000 + 6_371_000,
    });
    expect(biElliptic.totalDeltaVMps).toBeGreaterThan(hohmann.totalDeltaVMps);
    expectRelativeClose(biElliptic.totalDeltaVMps, 4345.825922, 1e-6);
    expect(biElliptic.totalTimeSeconds).toBeGreaterThan(
      hohmann.totalTimeSeconds,
    );
  });

  it("rejects intermediate apoapsides at or below the target orbit", () => {
    const base = {
      bodyId: "earth" as CentralBodyId,
      startRadiusM: 6_791_000,
      targetRadiusM: 42_157_000,
    };
    expect(() =>
      planBiEllipticTransfer({
        ...base,
        intermediateApoapsisRadiusM: 42_157_000,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planBiEllipticTransfer({
        ...base,
        intermediateApoapsisRadiusM: 40_000_000,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planBiEllipticTransfer({
        ...base,
        intermediateApoapsisRadiusM: NaN,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planBiEllipticTransfer({
        ...base,
        startRadiusM: 6_000_000,
        intermediateApoapsisRadiusM: 100_000_000,
      }),
    ).toThrow(RangeError);
  });
});

describe("plane changes and planner limits", () => {
  it("computes ideal plane-change delta-v and the cheaper high-orbit case", () => {
    const startRadiusM = 6_791_000;
    const targetRadiusM = 42_157_000;
    const startSpeed = circularOrbitSpeedMps("earth", startRadiusM);
    const targetSpeed = circularOrbitSpeedMps("earth", targetRadiusM);

    expect(planeChangeDeltaVMps(startSpeed, 0)).toBeCloseTo(0, 9);
    expect(planeChangeDeltaVMps(startSpeed, 15)).toBeCloseTo(1999.998579, 5);
    expect(planeChangeDeltaVMps(startSpeed, 180)).toBeCloseTo(
      2 * startSpeed,
      6,
    );
    expect(planeChangeDeltaVMps(startSpeed, 30)).toBeCloseTo(
      2 * startSpeed * Math.sin(Math.PI / 12),
      9,
    );

    const atStart = planPlaneChange({
      bodyId: "earth",
      radiusM: startRadiusM,
      planeChangeDeg: 15,
    });
    const atTarget = planPlaneChange({
      bodyId: "earth",
      radiusM: targetRadiusM,
      planeChangeDeg: 15,
    });
    expect(atStart.deltaVMps).toBeCloseTo(1999.998579, 5);
    expect(atTarget.deltaVMps).toBeCloseTo(802.715600, 5);
    expect(atTarget.deltaVMps).toBeLessThan(atStart.deltaVMps);
    expect(atStart.altitudeM).toBeCloseTo(420_000, 6);
    expect(atTarget.altitudeM).toBeCloseTo(35_786_000, 6);
    expect(atStart.circularSpeedMps).toBeCloseTo(startSpeed, 9);
    expect(atTarget.circularSpeedMps).toBeCloseTo(targetSpeed, 9);
  });

  it("rejects invalid plane-change and radius inputs", () => {
    expect(() => planeChangeDeltaVMps(0, 15)).toThrow(RangeError);
    expect(() => planeChangeDeltaVMps(7600, -1)).toThrow(RangeError);
    expect(() => planeChangeDeltaVMps(7600, 181)).toThrow(RangeError);
    expect(() => planeChangeDeltaVMps(7600, NaN)).toThrow(RangeError);
    expect(() =>
      planPlaneChange({
        bodyId: "earth",
        radiusM: 6_371_000,
        planeChangeDeg: 10,
      }),
    ).toThrow(RangeError);
    expect(() =>
      planPlaneChange({
        bodyId: "mars",
        radiusM: 4_000_000,
        planeChangeDeg: Infinity,
      }),
    ).toThrow(RangeError);
  });

  it("keeps planner defaults inside their valid ranges", () => {
    for (const bodyId of CENTRAL_BODY_IDS) {
      const body = getCentralBody(bodyId);
      const limit = MANEUVER_TARGET_ALTITUDE_LIMITS[bodyId];
      expect(limit.defaultValue).toBeGreaterThan(limit.min);
      expect(limit.defaultValue).toBeLessThanOrEqual(limit.max);
      expect(limit.max).toBeGreaterThan(limit.min);
      // The default should allow a target above the body surface.
      expect(
        body.meanRadiusM + kilometresToMetres(limit.defaultValue),
      ).toBeGreaterThan(body.meanRadiusM);
      expect(metresToKilometres(body.meanRadiusM)).toBeGreaterThan(0);
    }

    expect(MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.max).toBeGreaterThan(
      MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.minGapAboveTargetKm,
    );
    expect(MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.defaultGapAboveTargetKm).toBeGreaterThanOrEqual(
      MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.minGapAboveTargetKm,
    );
    expect(MANEUVER_PLANE_CHANGE_LIMITS.defaultValue).toBeGreaterThanOrEqual(
      MANEUVER_PLANE_CHANGE_LIMITS.min,
    );
    expect(MANEUVER_PLANE_CHANGE_LIMITS.defaultValue).toBeLessThanOrEqual(
      MANEUVER_PLANE_CHANGE_LIMITS.max,
    );

    // Transfer time formatting sanity: LEO-to-GEO Hohmann is about 5.3 hours.
    const earth = getCentralBody("earth");
    const plan = planHohmannTransfer({
      bodyId: "earth",
      startRadiusM: earth.meanRadiusM + 420_000,
      targetRadiusM: earth.meanRadiusM + 35_786_000,
    });
    expect(secondsToHours(plan.totalTimeSeconds)).toBeCloseTo(5.292, 2);
  });
});
