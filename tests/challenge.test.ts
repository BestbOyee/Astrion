import { describe, expect, it } from "vitest";
import { POLAR_OBSERVER_CHALLENGE } from "@/content/challenges";
import {
  checkMinimum,
  checkRange,
  createCircularOrbit,
  maxLatitudeDeg,
  orbitsPerDay,
} from "@/modules/orbits";

function evaluate(altitudeKm: number, inclinationDeg: number) {
  const orbit = createCircularOrbit({
    altitudeKm,
    inclinationDeg,
    raanDeg: 0,
    initialArgumentOfLatitudeDeg: 0,
  });
  const requirements = POLAR_OBSERVER_CHALLENGE.requirements;
  return [
    checkRange(
      orbit.altitudeKm,
      requirements.altitudeKm.min,
      requirements.altitudeKm.max,
    ),
    checkMinimum(
      maxLatitudeDeg(orbit),
      requirements.peakLatitudeDeg.min,
    ),
    checkRange(
      orbit.periodSeconds / 60,
      requirements.periodMinutes.min,
      requirements.periodMinutes.max,
    ),
    checkMinimum(orbitsPerDay(orbit), requirements.orbitsPerDay.min),
  ];
}

describe("polar climate observer challenge", () => {
  it("has a valid example solution that meets every requirement", () => {
    const { altitudeKm, inclinationDeg } = POLAR_OBSERVER_CHALLENGE.example;
    const results = evaluate(altitudeKm, inclinationDeg);

    expect(results.every((result) => result.meets)).toBe(true);
    expect(results.every((result) => result.margin > 0)).toBe(true);
  });

  it("starts outside the requirements so there is something to solve", () => {
    const { limits, requirements } = POLAR_OBSERVER_CHALLENGE;
    const results = evaluate(
      limits.altitudeKm.initial,
      limits.inclinationDeg.initial,
    );
    expect(results.some((result) => !result.meets)).toBe(true);
    expect(limits.inclinationDeg.initial).toBeLessThan(
      requirements.peakLatitudeDeg.min,
    );
  });

  it("keeps slider limits wide enough to include the example solution", () => {
    const { limits, example } = POLAR_OBSERVER_CHALLENGE;
    expect(example.altitudeKm).toBeGreaterThanOrEqual(limits.altitudeKm.min);
    expect(example.altitudeKm).toBeLessThanOrEqual(limits.altitudeKm.max);
    expect(example.inclinationDeg).toBeGreaterThanOrEqual(
      limits.inclinationDeg.min,
    );
    expect(example.inclinationDeg).toBeLessThanOrEqual(
      limits.inclinationDeg.max,
    );
  });

  it("accepts both prograde and retrograde designs near the poles", () => {
    const { altitudeKm } = POLAR_OBSERVER_CHALLENGE.example;
    expect(
      evaluate(altitudeKm, 88).every((result) => result.meets),
    ).toBe(true);
    expect(
      evaluate(altitudeKm, 92).every((result) => result.meets),
    ).toBe(true);
    expect(
      evaluate(altitudeKm, 87).every((result) => result.meets),
    ).toBe(false);
  });
});
