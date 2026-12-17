import { describe, expect, it } from "vitest";
import {
  DEFAULT_LAB_PARAMS,
  GUIDED_EXPERIMENTS,
  LAB_ALTITUDE_LIMITS,
  LAB_ECCENTRICITY_LIMITS,
  LAB_MASS_LIMITS,
} from "@/content/orbitalLab";
import {
  buildLabDrafts,
  buildLabResultMetrics,
  circularAltitudeSweep,
  circularPeriapsisSpeedMps,
  deriveLabOrbit,
  describeOrbitChange,
  forceDistanceSweep,
  maxBoundPeriapsisSpeedMps,
  parseLabField,
  semiMajorAxisBoundsKm,
  speedProfileForChart,
  validateLabDrafts,
  withAltitudeKm,
  withBodyId,
  withEccentricity,
  withPeriapsisSpeedKms,
  withSemiMajorAxisKm,
  withSpacecraftMassKg,
  type LabDrafts,
} from "@/lib/orbitalLab";
import {
  circularOrbitSpeedMps,
  escapeVelocityMps,
  getCentralBody,
  gravitationalForceOnSpacecraftN,
  metresToKilometres,
  newtonsToKilonewtons,
  orbitalPeriodSeconds,
  orbitPlanePointsM,
  secondsToMinutes,
  visVivaSpeedMps,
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

describe("orbital lab parameter model", () => {
  it("derives the default Earth circular orbit and round-trips its drafts", () => {
    const orbit = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    expect(orbit.bodyId).toBe("earth");
    expect(orbit.classification).toBe("circular");
    expect(metresToKilometres(orbit.periapsisAltitudeM)).toBeCloseTo(420, 9);
    expectRelativeClose(orbit.periodSeconds, 5569.44, 1e-6);
    expectRelativeClose(orbit.periapsisSpeedMps, 7661.292, 1e-6);
    expectRelativeClose(
      orbit.periapsisSpeedMps,
      circularOrbitSpeedMps("earth", 6_791_000),
    );

    const drafts = buildLabDrafts(DEFAULT_LAB_PARAMS, orbit);
    expect(drafts).toEqual({
      altitudeKm: "420",
      eccentricity: "0",
      semiMajorAxisKm: "6791",
      periapsisSpeedKms: "7.6613",
      spacecraftMassKg: "1000",
    });
    expect(validateLabDrafts(drafts, DEFAULT_LAB_PARAMS)).toEqual({});

    // Every formatted draft is accepted by the numeric parser, so slider and
    // input changes can move between fields without false validation errors.
    for (const field of Object.keys(drafts) as Array<keyof LabDrafts>) {
      const parsed = parseLabField(field, drafts[field], DEFAULT_LAB_PARAMS);
      expect(parsed.error).toBeUndefined();
      expect(parsed.nextParams).toBeDefined();
    }
  });

  it("changes altitude with period, speed, and synchronized drafts updating together", () => {
    const before = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    const nextParams = withAltitudeKm(DEFAULT_LAB_PARAMS, 1000);
    const after = deriveLabOrbit(nextParams);

    expect(metresToKilometres(after.periapsisAltitudeM)).toBeCloseTo(1000, 9);
    expect(after.periodSeconds).toBeGreaterThan(before.periodSeconds);
    expect(after.periapsisSpeedMps).toBeLessThan(before.periapsisSpeedMps);
    expect(after.eccentricity).toBe(0);
    expectRelativeClose(
      after.periodSeconds,
      orbitalPeriodSeconds("earth", 7_371_000),
    );

    const drafts = buildLabDrafts(nextParams, after);
    expect(drafts.altitudeKm).toBe("1000");
    expect(Number(drafts.periapsisSpeedKms)).toBeLessThan(7.6613);
    expect(Number(drafts.semiMajorAxisKm)).toBeCloseTo(7371, 5);
    expect(validateLabDrafts(drafts, nextParams)).toEqual({});

    // Altitude is clamped to the current body's lab range.
    const earthLimit = LAB_ALTITUDE_LIMITS.earth;
    expect(withAltitudeKm(DEFAULT_LAB_PARAMS, -500).periapsisAltitudeKm).toBe(
      earthLimit.min,
    );
    expect(withAltitudeKm(DEFAULT_LAB_PARAMS, 5000).periapsisAltitudeKm).toBe(
      earthLimit.max,
    );
    expect(withAltitudeKm(DEFAULT_LAB_PARAMS, NaN)).toBe(DEFAULT_LAB_PARAMS);
  });

  it("stretches apoapsis while holding periapsis when eccentricity changes", () => {
    const circular = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    const params = withEccentricity(DEFAULT_LAB_PARAMS, 0.5);
    const orbit = deriveLabOrbit(params);

    expect(orbit.classification).toBe("elliptical");
    expect(orbit.periapsisRadiusM).toBeCloseTo(circular.periapsisRadiusM, 6);
    expect(orbit.periapsisAltitudeM).toBeCloseTo(circular.periapsisAltitudeM, 6);
    expectRelativeClose(orbit.apoapsisRadiusM, 20_373_000, 1e-9);
    expect(metresToKilometres(orbit.apoapsisAltitudeM)).toBeCloseTo(14_002, 6);
    expectRelativeClose(orbit.semiMajorAxisM, 13_582_000, 1e-9);
    expectRelativeClose(orbit.periodSeconds, 15752.757, 1e-6);
    expectRelativeClose(orbit.periapsisSpeedMps, 9383.128, 1e-6);
    expectRelativeClose(orbit.apoapsisSpeedMps, 3127.709, 1e-6);
    expectRelativeClose(orbit.specificEnergyJPerKg, -14_673_849.28, 1e-6);

    const drafts = buildLabDrafts(params, orbit);
    expect(drafts.eccentricity).toBe("0.5");
    expect(drafts.semiMajorAxisKm).toBe("13582");
    expect(drafts.periapsisSpeedKms).toBe("9.3831");
    expect(validateLabDrafts(drafts, params)).toEqual({});

    // The geometry used by the 2D/3D views reflects the stretched ellipse.
    const points = orbitPlanePointsM(orbit, 80);
    const xValues = points.map((point) => point.xM);
    expect(Math.max(...xValues)).toBeCloseTo(orbit.periapsisRadiusM, 3);
    expect(Math.min(...xValues)).toBeCloseTo(-orbit.apoapsisRadiusM, 3);

    // Eccentricity is clamped to the lab range [0, 0.9].
    expect(
      withEccentricity(DEFAULT_LAB_PARAMS, -1).eccentricity,
    ).toBe(LAB_ECCENTRICITY_LIMITS.min);
    expect(
      withEccentricity(DEFAULT_LAB_PARAMS, 2).eccentricity,
    ).toBe(LAB_ECCENTRICITY_LIMITS.max);
  });

  it("switches central bodies, clamps altitude, and recalculates speed and period", () => {
    const earthOrbit = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    const moonParams = withBodyId(DEFAULT_LAB_PARAMS, "moon");
    const moonOrbit = deriveLabOrbit(moonParams);

    expect(moonParams.bodyId).toBe("moon");
    expect(moonParams.periapsisAltitudeKm).toBe(420);
    expect(metresToKilometres(moonOrbit.periapsisRadiusM)).toBeCloseTo(
      1_737.4 + 420,
      6,
    );
    expect(moonOrbit.periapsisSpeedMps).toBeLessThan(earthOrbit.periapsisSpeedMps);
    expect(moonOrbit.periodSeconds).toBeGreaterThan(earthOrbit.periodSeconds);
    expectRelativeClose(moonOrbit.periapsisSpeedMps, 1507.498, 1e-6);
    expectRelativeClose(secondsToMinutes(moonOrbit.periodSeconds), 149.8658, 1e-5);

    const marsOrbit = deriveLabOrbit(withBodyId(DEFAULT_LAB_PARAMS, "mars"));
    expectRelativeClose(marsOrbit.periapsisSpeedMps, 3352.987, 1e-6);
    expectRelativeClose(secondsToMinutes(marsOrbit.periodSeconds), 118.9775, 1e-5);

    expect(
      withBodyId(
        { ...DEFAULT_LAB_PARAMS, periapsisAltitudeKm: 1500 },
        "moon",
      ).periapsisAltitudeKm,
    ).toBe(LAB_ALTITUDE_LIMITS.moon.max);
    expect(
      withBodyId({ ...DEFAULT_LAB_PARAMS, periapsisAltitudeKm: 70 }, "earth")
        .periapsisAltitudeKm,
    ).toBe(LAB_ALTITUDE_LIMITS.earth.min);

    const drafts = buildLabDrafts(moonParams, moonOrbit);
    expect(validateLabDrafts(drafts, moonParams)).toEqual({});
  });

  it("changes spacecraft mass without changing the trajectory, only force readouts", () => {
    const baseOrbit = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    const heavyParams = withSpacecraftMassKg(DEFAULT_LAB_PARAMS, 5000);
    const heavyOrbit = deriveLabOrbit(heavyParams);

    expect(heavyOrbit.semiMajorAxisM).toBe(baseOrbit.semiMajorAxisM);
    expect(heavyOrbit.periodSeconds).toBe(baseOrbit.periodSeconds);
    expect(heavyOrbit.periapsisSpeedMps).toBe(baseOrbit.periapsisSpeedMps);
    expect(heavyOrbit.specificEnergyJPerKg).toBe(baseOrbit.specificEnergyJPerKg);

    const baseForce = gravitationalForceOnSpacecraftN(
      "earth",
      DEFAULT_LAB_PARAMS.spacecraftMassKg,
      baseOrbit.periapsisRadiusM,
    );
    const heavyForce = gravitationalForceOnSpacecraftN(
      "earth",
      heavyParams.spacecraftMassKg,
      heavyOrbit.periapsisRadiusM,
    );
    expectRelativeClose(heavyForce / baseForce, 5);

    const drafts = buildLabDrafts(heavyParams, heavyOrbit);
    expect(drafts.spacecraftMassKg).toBe("5000");
    expect(validateLabDrafts(drafts, heavyParams)).toEqual({});
    expect(withSpacecraftMassKg(DEFAULT_LAB_PARAMS, 10).spacecraftMassKg).toBe(
      LAB_MASS_LIMITS.min,
    );
    expect(withSpacecraftMassKg(DEFAULT_LAB_PARAMS, 1e6).spacecraftMassKg).toBe(
      LAB_MASS_LIMITS.max,
    );
  });

  it("converts semi-major axis and periapsis velocity to consistent eccentricities", () => {
    const fromSemiMajor = withSemiMajorAxisKm(DEFAULT_LAB_PARAMS, 13582);
    expect(fromSemiMajor.eccentricity).toBeCloseTo(0.5, 10);
    const semiMajorOrbit = deriveLabOrbit(fromSemiMajor);
    expectRelativeClose(semiMajorOrbit.semiMajorAxisM, 13_582_000, 1e-9);
    expectRelativeClose(semiMajorOrbit.periapsisSpeedMps, 9383.128, 1e-6);

    const bounds = semiMajorAxisBoundsKm(DEFAULT_LAB_PARAMS);
    expect(bounds.min).toBeCloseTo(6791, 9);
    expect(bounds.max).toBeCloseTo(67910, 9);
    expect(
      withSemiMajorAxisKm(DEFAULT_LAB_PARAMS, bounds.max).eccentricity,
    ).toBeCloseTo(0.9, 12);
    expect(
      withSemiMajorAxisKm(DEFAULT_LAB_PARAMS, 1000).eccentricity,
    ).toBeCloseTo(0, 12);
    expect(
      withSemiMajorAxisKm(DEFAULT_LAB_PARAMS, 1e9).eccentricity,
    ).toBeCloseTo(0.9, 12);

    const circularKms = metresToKilometres(
      circularPeriapsisSpeedMps(DEFAULT_LAB_PARAMS),
    );
    // circularPeriapsisSpeedMps returns m/s; convert explicitly to km/s.
    const circularSpeedKms = circularPeriapsisSpeedMps(DEFAULT_LAB_PARAMS) / 1000;
    expectRelativeClose(circularSpeedKms, 7.661292, 1e-6);
    expect(circularKms).toBeCloseTo(7.661292, 5);

    const fromSpeed = withPeriapsisSpeedKms(DEFAULT_LAB_PARAMS, 9.383128);
    expect(fromSpeed.eccentricity).toBeCloseTo(0.5, 4);
    const speedOrbit = deriveLabOrbit(fromSpeed);
    expectRelativeClose(speedOrbit.periapsisSpeedMps, 9383.128, 1e-5);

    const maxKms = maxBoundPeriapsisSpeedMps(DEFAULT_LAB_PARAMS) / 1000;
    expect(
      withPeriapsisSpeedKms(DEFAULT_LAB_PARAMS, maxKms).eccentricity,
    ).toBeCloseTo(0.9, 9);
    expect(
      withPeriapsisSpeedKms(DEFAULT_LAB_PARAMS, circularSpeedKms * 0.5)
        .eccentricity,
    ).toBeCloseTo(0, 12);
    expect(
      withPeriapsisSpeedKms(DEFAULT_LAB_PARAMS, maxKms + 10).eccentricity,
    ).toBeCloseTo(0.9, 12);

    // Synchronized drafts pass validation after speed-based conversion.
    const speedDrafts = buildLabDrafts(fromSpeed, speedOrbit);
    expect(speedDrafts.eccentricity).toBe("0.5");
    expect(validateLabDrafts(speedDrafts, fromSpeed)).toEqual({});
  });

  it("validates numeric fields with units, bounds, and display-rounding tolerance", () => {
    const params = DEFAULT_LAB_PARAMS;

    expect(parseLabField("altitudeKm", "", params).error).toMatch(/Enter a value/);
    expect(parseLabField("altitudeKm", "abc", params).error).toMatch(/finite/);
    expect(parseLabField("altitudeKm", "100", params).error).toMatch(/Earth/);
    expect(parseLabField("altitudeKm", "2001", params).error).toMatch(/2,000/);
    expect(parseLabField("altitudeKm", "1000", params).nextParams?.periapsisAltitudeKm).toBe(1000);

    expect(parseLabField("eccentricity", "0.95", params).error).toMatch(/0 to 0.9/);
    expect(parseLabField("eccentricity", "-0.1", params).error).toMatch(/0 to 0.9/);
    expect(parseLabField("eccentricity", "0.25", params).nextParams?.eccentricity).toBe(0.25);

    expect(parseLabField("semiMajorAxisKm", "6000", params).error).toMatch(/6,791.0/);
    expect(parseLabField("semiMajorAxisKm", "70000", params).error).toMatch(/67,910.0/);
    expect(parseLabField("semiMajorAxisKm", "13582", params).nextParams?.eccentricity).toBeCloseTo(0.5, 10);
    // A rounded draft just outside the exact bounds is clamped, not rejected.
    expect(parseLabField("semiMajorAxisKm", "67910.04", params).nextParams?.eccentricity).toBeCloseTo(0.9, 10);
    expect(parseLabField("semiMajorAxisKm", "67910.5", params).error).toBeDefined();

    // "7.661" is the 3-decimal display of the 7.661292 km/s circular speed;
    // it is accepted within half a 0.001 km/s slider step and clamps to e = 0.
    expect(
      parseLabField("periapsisSpeedKms", "7.661", params).nextParams?.eccentricity,
    ).toBeCloseTo(0, 12);
    expect(parseLabField("periapsisSpeedKms", "7.660", params).error).toMatch(/bound-orbit speed/);
    expect(parseLabField("periapsisSpeedKms", "10.835", params).error).toMatch(/escape speed/);
    expect(parseLabField("periapsisSpeedKms", "9.383", params).nextParams?.eccentricity).toBeCloseTo(0.5, 3);

    expect(parseLabField("spacecraftMassKg", "50", params).error).toMatch(/100 to 10,000 kg/);
    expect(parseLabField("spacecraftMassKg", "2000", params).nextParams?.spacecraftMassKg).toBe(2000);

    // A body-specific altitude range is used for the Moon.
    const moonParams = withBodyId(params, "moon");
    expect(parseLabField("altitudeKm", "1500", moonParams).error).toMatch(/Moon/);
    expect(parseLabField("altitudeKm", "100", moonParams).nextParams?.periapsisAltitudeKm).toBe(100);
  });

  it("reports draft errors without discarding the last valid orbit", () => {
    const orbit = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    const drafts = buildLabDrafts(DEFAULT_LAB_PARAMS, orbit, {
      altitudeKm: "9999",
      periapsisSpeedKms: "99",
    });
    const errors = validateLabDrafts(drafts, DEFAULT_LAB_PARAMS);
    expect(Object.keys(errors).sort()).toEqual(["altitudeKm", "periapsisSpeedKms"]);
    expect(errors.eccentricity).toBeUndefined();
    expect(errors.semiMajorAxisKm).toBeUndefined();
    expect(errors.spacecraftMassKg).toBeUndefined();
    // The orbit still comes from the last valid parameters.
    expect(deriveLabOrbit(DEFAULT_LAB_PARAMS).periodSeconds).toBeCloseTo(
      orbit.periodSeconds,
      9,
    );
  });
});

describe("orbital lab charts and explanations", () => {
  it("builds circular sweeps from engine formulas with clear endpoints", () => {
    const periodSweep = circularAltitudeSweep("earth", 12);
    expect(periodSweep).toHaveLength(13);
    const limit = LAB_ALTITUDE_LIMITS.earth;
    expect(periodSweep[0].altitudeKm).toBe(limit.min);
    expect(periodSweep[12].altitudeKm).toBe(limit.max);
    for (let index = 1; index < periodSweep.length; index += 1) {
      expect(periodSweep[index].periodMinutes).toBeGreaterThan(
        periodSweep[index - 1].periodMinutes,
      );
      expect(periodSweep[index].speedKms).toBeLessThan(
        periodSweep[index - 1].speedKms,
      );
    }
    const middle = periodSweep[6];
    const radiusM = getCentralBody("earth").meanRadiusM + middle.altitudeKm * 1000;
    expectRelativeClose(
      middle.periodMinutes,
      secondsToMinutes(orbitalPeriodSeconds("earth", radiusM)),
    );
    expectRelativeClose(
      middle.speedKms,
      circularOrbitSpeedMps("earth", radiusM) / 1000,
    );
    expect(() => circularAltitudeSweep("earth", 1)).toThrow(RangeError);
    expect(() => circularAltitudeSweep("earth", 500)).toThrow(RangeError);
    expect(() => circularAltitudeSweep("earth", 12.5)).toThrow(RangeError);
  });

  it("builds force sweeps that depend on central body and spacecraft mass", () => {
    const sweep = forceDistanceSweep("earth", 1000, 10);
    expect(sweep).toHaveLength(11);
    const body = getCentralBody("earth");
    expect(sweep[0].distanceKm).toBeCloseTo(body.meanRadiusM / 1000, 9);
    expect(sweep[10].distanceKm).toBeCloseTo(
      (body.meanRadiusM + LAB_ALTITUDE_LIMITS.earth.max * 1000) / 1000,
      9,
    );
    for (let index = 1; index < sweep.length; index += 1) {
      expect(sweep[index].forceKn).toBeLessThan(sweep[index - 1].forceKn);
    }
    const r = sweep[5].distanceKm * 1000;
    expectRelativeClose(
      sweep[5].forceKn,
      newtonsToKilonewtons(gravitationalForceOnSpacecraftN("earth", 1000, r)),
    );

    const heavier = forceDistanceSweep("earth", 5000, 10);
    for (let index = 0; index < sweep.length; index += 1) {
      expectRelativeClose(heavier[index].forceKn, sweep[index].forceKn * 5);
    }
    const moon = forceDistanceSweep("moon", 1000, 10);
    expect(moon[0].forceKn).toBeLessThan(sweep[0].forceKn);
  });

  it("samples the propagated speed profile for circular and elliptical orbits", () => {
    const circularOrbit = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    const circularProfile = speedProfileForChart(circularOrbit, 24);
    expect(circularProfile).toHaveLength(25);
    expect(circularProfile[0].meanAnomalyDeg).toBe(0);
    expect(circularProfile[24].meanAnomalyDeg).toBe(360);
    for (const point of circularProfile) {
      expect(point.speedKms).toBeCloseTo(circularOrbit.periapsisSpeedMps / 1000, 9);
    }

    const params = withEccentricity(DEFAULT_LAB_PARAMS, 0.5);
    const orbit = deriveLabOrbit(params);
    const profile = speedProfileForChart(orbit, 72);
    expect(profile).toHaveLength(73);
    expect(profile[0].speedKms).toBeCloseTo(orbit.periapsisSpeedMps / 1000, 9);
    expect(profile[36].speedKms).toBeCloseTo(orbit.apoapsisSpeedMps / 1000, 9);
    expect(profile[0].speedKms).toBeGreaterThan(profile[36].speedKms);
    for (const point of profile) {
      expectRelativeClose(
        point.speedKms * 1000,
        visVivaSpeedMps("earth", point.radiusKm * 1000, orbit.semiMajorAxisM),
      );
    }
  });

  it("writes accurate dynamic explanations from the current engine values", () => {
    const baseOrbit = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    const initial = describeOrbitChange(baseOrbit, DEFAULT_LAB_PARAMS, {
      kind: "initial",
    });
    expect(initial.title).toBe("Circular orbit around Earth");
    expect(initial.paragraphs.join(" ")).toContain("7.661 km/s");
    expect(initial.paragraphs.join(" ")).toContain("92.8 min");

    const altitudeParams = withAltitudeKm(DEFAULT_LAB_PARAMS, 1000);
    const altitudeOrbit = deriveLabOrbit(altitudeParams);
    const altitude = describeOrbitChange(altitudeOrbit, altitudeParams, {
      kind: "altitude",
    });
    expect(altitude.title).toContain("1,000 km");
    expect(altitude.paragraphs.join(" ")).toContain("If you raise the altitude by 100 km");
    expect(altitude.paragraphs.join(" ")).toContain("1,100 km");
    expect(altitude.paragraphs.join(" ")).toContain("107.1 min");

    const ellipseParams = withEccentricity(DEFAULT_LAB_PARAMS, 0.5);
    const ellipseOrbit = deriveLabOrbit(ellipseParams);
    const eccentricity = describeOrbitChange(ellipseOrbit, ellipseParams, {
      kind: "eccentricity",
    });
    expect(eccentricity.paragraphs.join(" ")).toContain("e = 0.500");
    expect(eccentricity.paragraphs.join(" ")).toContain("14,002 km");
    expect(eccentricity.paragraphs.join(" ")).toContain("262.5 min");

    const velocity = describeOrbitChange(ellipseOrbit, ellipseParams, {
      kind: "velocity",
    });
    expect(velocity.title).toContain("9.383 km/s");
    expect(velocity.paragraphs.join(" ")).toContain("10.835 km/s");
    expect(velocity.paragraphs.join(" ")).toContain("e = v_p²·r_p/μ − 1 = 0.500");
    expect(velocity.paragraphs.join(" ")).toContain("-14.67 MJ/kg");

    const semiMajor = describeOrbitChange(ellipseOrbit, ellipseParams, {
      kind: "semiMajorAxis",
    });
    expect(semiMajor.title).toContain("13,582 km");
    expect(semiMajor.paragraphs.join(" ")).toContain("e = 1 − r_p/a = 0.500");

    const moonParams = withBodyId(DEFAULT_LAB_PARAMS, "moon");
    const moonOrbit = deriveLabOrbit(moonParams);
    const body = describeOrbitChange(moonOrbit, moonParams, { kind: "body" });
    expect(body.title).toContain("Moon");
    expect(body.paragraphs.join(" ")).toContain("4.9028 × 10¹²");
    expect(body.paragraphs.join(" ")).toContain("1.05 kN");

    const heavyParams = withSpacecraftMassKg(DEFAULT_LAB_PARAMS, 2000);
    const mass = describeOrbitChange(
      deriveLabOrbit(heavyParams),
      heavyParams,
      { kind: "mass" },
    );
    expect(mass.title).toContain("2,000 kg");
    expect(mass.paragraphs.join(" ")).toContain("17.29 kN");
    expect(mass.paragraphs.join(" ")).toContain("test particle");

    const experiment = describeOrbitChange(baseOrbit, DEFAULT_LAB_PARAMS, {
      kind: "experiment",
      label: "Load circular Earth orbit at 420 km",
    });
    expect(experiment.paragraphs.join(" ")).toContain(
      "Experiment setup loaded: Load circular Earth orbit at 420 km.",
    );

    const mission = describeOrbitChange(baseOrbit, DEFAULT_LAB_PARAMS, {
      kind: "mission",
      label: "International Space Station (ISS): published 420 km altitude",
    });
    expect(mission.title).toContain("420 km");
    expect(mission.paragraphs.join(" ")).toContain(
      "Loaded from International Space Station (ISS): published 420 km altitude",
    );
    expect(mission.paragraphs.join(" ")).toContain("7.661 km/s");
    expect(mission.paragraphs.join(" ")).toContain(
      "recalculated by the two-body model",
    );

    const reset = describeOrbitChange(baseOrbit, DEFAULT_LAB_PARAMS, {
      kind: "reset",
    });
    expect(reset.paragraphs.join(" ")).toContain("returned to their defaults");
  });

  it("adapts result cards for circular and elliptical orbits with engine values", () => {
    const circularOrbit = deriveLabOrbit(DEFAULT_LAB_PARAMS);
    const circular = buildLabResultMetrics(circularOrbit, DEFAULT_LAB_PARAMS);
    expect(circular.isCircular).toBe(true);
    expect(circular.bodyName).toBe("Earth");
    expect(circular.core.map((metric) => metric.id)).toEqual([
      "period",
      "velocity",
      "apsides",
      "eccentricity",
      "energy",
    ]);
    expect(
      circular.core.find((metric) => metric.id === "apsides")?.label,
    ).toBe("Periapsis / apoapsis altitude");
    expect(
      circular.core.find((metric) => metric.id === "velocity")?.value,
    ).toBe("7.661 km/s");
    expect(
      circular.core.find((metric) => metric.id === "period")?.value,
    ).toBe("92.8 min");
    expect(
      circular.core.find((metric) => metric.id === "energy")?.value,
    ).toBe("-29.35 MJ/kg");

    const ellipseParams = withEccentricity(DEFAULT_LAB_PARAMS, 0.5);
    const ellipseOrbit = deriveLabOrbit(ellipseParams);
    const ellipse = buildLabResultMetrics(ellipseOrbit, ellipseParams);
    expect(ellipse.isCircular).toBe(false);
    expect(ellipse.core.map((metric) => metric.id)).toEqual([
      "period",
      "velocity",
      "periapsis",
      "apoapsis",
      "eccentricity",
      "energy",
    ]);
    expect(ellipse.core.find((metric) => metric.id === "velocity")?.label).toBe(
      "Periapsis velocity",
    );
    expect(ellipse.core.find((metric) => metric.id === "velocity")?.value).toBe(
      "9.383 km/s",
    );
    expect(ellipse.core.find((metric) => metric.id === "apoapsis")?.value).toBe(
      "14,002 km",
    );
    expect(ellipse.core.find((metric) => metric.id === "period")?.value).toBe(
      "262.5 min",
    );
    expect(ellipse.core.find((metric) => metric.id === "energy")?.value).toBe(
      "-14.67 MJ/kg",
    );
    expect(ellipse.core.find((metric) => metric.id === "eccentricity")?.value).toBe(
      "0.500",
    );

    // Every card carries explanatory copy, equations, and units.
    for (const metric of [...circular.core, ...circular.extra, ...ellipse.core]) {
      expect(metric.meaning.length).toBeGreaterThan(20);
      expect(metric.equation.length).toBeGreaterThan(3);
      expect(metric.units.length).toBeGreaterThan(3);
      expect(metric.effect.length).toBeGreaterThan(20);
    }

    // Extra values come from the same engine functions, not new UI formulas.
    const escapeKms = escapeVelocityMps(
      ellipseOrbit.bodyId,
      ellipseOrbit.periapsisRadiusM,
    ) / 1000;
    const forceKn = newtonsToKilonewtons(
      gravitationalForceOnSpacecraftN(
        ellipseOrbit.bodyId,
        ellipseParams.spacecraftMassKg,
        ellipseOrbit.periapsisRadiusM,
      ),
    );
    expect(
      ellipse.extra.find((metric) => metric.id === "escapeVelocity")?.value,
    ).toContain(escapeKms.toFixed(3));
    expect(
      ellipse.extra.find((metric) => metric.id === "force")?.value,
    ).toContain(forceKn.toFixed(2));
    expect(
      ellipse.extra.find((metric) => metric.id === "semiMajorAxis")?.value,
    ).toBe("13,582.0 km");
  });

  it("defines five complete guided experiments with valid setups", () => {
    expect(GUIDED_EXPERIMENTS).toHaveLength(5);
    const ids = new Set(GUIDED_EXPERIMENTS.map((experiment) => experiment.id));
    expect(ids.size).toBe(GUIDED_EXPERIMENTS.length);
    const controls = GUIDED_EXPERIMENTS.map((experiment) => experiment.control);
    expect(controls).toEqual(
      expect.arrayContaining(["altitude", "velocity", "body", "eccentricity"]),
    );

    for (const experiment of GUIDED_EXPERIMENTS) {
      expect(experiment.title.length).toBeGreaterThan(8);
      expect(experiment.objective.length).toBeGreaterThan(30);
      expect(experiment.question.endsWith("?")).toBe(true);
      expect(experiment.initialConditions.length).toBeGreaterThanOrEqual(3);
      expect(experiment.instructions.length).toBeGreaterThanOrEqual(3);
      expect(experiment.expectedObservations.length).toBeGreaterThanOrEqual(3);
      expect(experiment.expectedRelationship.length).toBeGreaterThan(80);
      expect(experiment.resultsAndInterpretation.length).toBeGreaterThanOrEqual(3);
      expect(experiment.setupLabel.length).toBeGreaterThan(8);

      // Each setup loads a valid orbit and produces a complete set of drafts.
      const orbit = deriveLabOrbit(experiment.setup);
      expect(orbit.periapsisAltitudeM).toBeGreaterThan(0);
      const drafts = buildLabDrafts(experiment.setup, orbit);
      expect(validateLabDrafts(drafts, experiment.setup)).toEqual({});
    }

    const altitudeExperiment = GUIDED_EXPERIMENTS.find(
      (experiment) => experiment.control === "altitude",
    );
    expect(altitudeExperiment?.setup).toEqual({
      bodyId: "earth",
      periapsisAltitudeKm: 420,
      eccentricity: 0,
      spacecraftMassKg: 1000,
    });
    expect(altitudeExperiment?.title).toBe("Circular orbit and altitude");
    const bodyExperiment = GUIDED_EXPERIMENTS.find(
      (experiment) => experiment.control === "body",
    );
    // 420 km is valid for all three bodies, so the same-altitude comparison works.
    for (const bodyId of ["earth", "moon", "mars"] as const) {
      const limit = LAB_ALTITUDE_LIMITS[bodyId];
      expect(bodyExperiment?.setup.periapsisAltitudeKm).toBeGreaterThanOrEqual(limit.min);
      expect(bodyExperiment?.setup.periapsisAltitudeKm).toBeLessThanOrEqual(limit.max);
    }

    const escapeExperiment = GUIDED_EXPERIMENTS.find(
      (experiment) => experiment.id === "escape-velocity",
    );
    expect(escapeExperiment?.control).toBe("velocity");
    expect(escapeExperiment?.setup).toEqual({
      bodyId: "earth",
      periapsisAltitudeKm: 420,
      eccentricity: 0,
      spacecraftMassKg: 1000,
    });
    // The lab's e = 0.9 limit stays below escape speed for the experiment setup.
    const maxBoundSpeedKms = maxBoundPeriapsisSpeedMps(escapeExperiment!.setup) / 1000;
    const escapeKms =
      escapeVelocityMps(
        escapeExperiment!.setup.bodyId,
        deriveLabOrbit(escapeExperiment!.setup).periapsisRadiusM,
      ) / 1000;
    expect(maxBoundSpeedKms).toBeLessThan(escapeKms);
    expect(maxBoundSpeedKms).toBeCloseTo(10.56, 2);
  });
});
