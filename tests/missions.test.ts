import { describe, expect, it } from "vitest";
import {
  MISSION_PROFILES,
  MISSION_PURPOSES,
  ORBIT_REGIMES,
  PUBLIC_DATASETS,
} from "@/content/missions";
import {
  createCircularOrbit,
  maxLatitudeDeg,
  orbitsPerDay,
} from "@/modules/orbits";

const SIDEREAL_DAY_SECONDS = 86164.0905;

function orbitFor(id: string) {
  const profile = MISSION_PROFILES.find((mission) => mission.id === id);
  if (!profile) throw new Error(`Missing mission profile: ${id}`);
  return createCircularOrbit({
    altitudeKm: profile.altitudeKm,
    inclinationDeg: profile.inclinationDeg,
  });
}

function assertHttpsUrl(url: string) {
  const parsed = new URL(url);
  expect(parsed.protocol).toBe("https:");
  expect(parsed.hostname.length).toBeGreaterThan(0);
}

describe("Discover mission profiles", () => {
  it("have unique ids, valid categories, complete copy, and HTTPS sources", () => {
    const ids = MISSION_PROFILES.map((mission) => mission.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(8);

    for (const mission of MISSION_PROFILES) {
      expect(ORBIT_REGIMES).toContain(mission.regime);
      expect(MISSION_PURPOSES).toContain(mission.purpose);
      expect(mission.name.trim().length).toBeGreaterThan(0);
      expect(mission.operator.trim().length).toBeGreaterThan(0);
      expect(mission.launchLabel.trim().length).toBeGreaterThan(0);
      expect(mission.status.trim().length).toBeGreaterThan(0);
      expect(mission.summary.trim().length).toBeGreaterThan(0);
      expect(mission.orbitNote.trim().length).toBeGreaterThan(0);
      expect(mission.modelNote.trim().length).toBeGreaterThan(0);
      expect(mission.sources.length).toBeGreaterThan(0);

      for (const source of mission.sources) {
        expect(source.label.trim().length).toBeGreaterThan(0);
        assertHttpsUrl(source.url);
      }
    }
  });

  it("all form valid circular model orbits with finite derived values", () => {
    for (const mission of MISSION_PROFILES) {
      const orbit = createCircularOrbit({
        altitudeKm: mission.altitudeKm,
        inclinationDeg: mission.inclinationDeg,
      });
      expect(orbit.altitudeKm).toBe(mission.altitudeKm);
      expect(orbit.inclinationDeg).toBe(mission.inclinationDeg);
      expect(Number.isFinite(orbit.periodSeconds)).toBe(true);
      expect(orbit.periodSeconds).toBeGreaterThan(0);
      expect(Number.isFinite(orbit.speedKmPerSecond)).toBe(true);
      expect(orbit.speedKmPerSecond).toBeGreaterThan(0);
      expect(orbitsPerDay(orbit)).toBeGreaterThan(0);
      expect(Number.isFinite(maxLatitudeDeg(orbit))).toBe(true);
    }
  });

  it("reproduce the expected approximate periods and speeds", () => {
    const expected: Array<{
      id: string;
      periodMinutes: number;
      toleranceMinutes: number;
      speedKmPerSecond: number;
    }> = [
      { id: "iss", periodMinutes: 92.82, toleranceMinutes: 0.2, speedKmPerSecond: 7.66 },
      { id: "hubble", periodMinutes: 94.1, toleranceMinutes: 0.3, speedKmPerSecond: 7.63 },
      { id: "landsat-9", periodMinutes: 98.7, toleranceMinutes: 0.3, speedKmPerSecond: 7.51 },
      { id: "sentinel-2a", periodMinutes: 100.4, toleranceMinutes: 0.3, speedKmPerSecond: 7.46 },
      { id: "noaa-20", periodMinutes: 101.42, toleranceMinutes: 0.3, speedKmPerSecond: 7.44 },
      { id: "gps", periodMinutes: 718.4, toleranceMinutes: 0.6, speedKmPerSecond: 3.87 },
      { id: "galileo", periodMinutes: 844.4, toleranceMinutes: 0.6, speedKmPerSecond: 3.67 },
    ];

    for (const entry of expected) {
      const orbit = orbitFor(entry.id);
      expect(orbit.periodSeconds / 60).toBeCloseTo(entry.periodMinutes, 0);
      expect(
        Math.abs(orbit.periodSeconds / 60 - entry.periodMinutes),
      ).toBeLessThan(entry.toleranceMinutes);
      expect(
        Math.abs(orbit.speedKmPerSecond - entry.speedKmPerSecond),
      ).toBeLessThan(0.02);
    }
  });

  it("keep geostationary GOES-19 near one sidereal day at the equator", () => {
    const orbit = orbitFor("goes-19");
    expect(orbit.periodSeconds).toBeCloseTo(SIDEREAL_DAY_SECONDS, -2);
    expect(Math.abs(orbit.periodSeconds - SIDEREAL_DAY_SECONDS)).toBeLessThan(45);
    expect(orbitsPerDay(orbit)).toBeCloseTo(1.0027, 3);
    expect(maxLatitudeDeg(orbit)).toBe(0);
  });

  it("use altitude bands and peak latitudes consistent with each regime and inclination", () => {
    for (const mission of MISSION_PROFILES) {
      if (mission.regime === "LEO") {
        expect(mission.altitudeKm).toBeLessThan(2000);
      } else if (mission.regime === "MEO") {
        expect(mission.altitudeKm).toBeGreaterThan(2000);
        expect(mission.altitudeKm).toBeLessThan(35000);
      } else {
        expect(mission.altitudeKm).toBeGreaterThanOrEqual(35000);
        expect(mission.altitudeKm).toBeLessThan(36000);
        expect(mission.inclinationDeg).toBe(0);
      }

      const orbit = orbitFor(mission.id);
      const expectedPeakLatitude =
        mission.inclinationDeg <= 90
          ? mission.inclinationDeg
          : 180 - mission.inclinationDeg;
      expect(maxLatitudeDeg(orbit)).toBeCloseTo(expectedPeakLatitude, 6);
    }
  });
});

describe("Discover public datasets", () => {
  it("have unique ids, HTTPS links, and practical access notes", () => {
    const ids = PUBLIC_DATASETS.map((dataset) => dataset.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(6);

    for (const dataset of PUBLIC_DATASETS) {
      assertHttpsUrl(dataset.url);
      expect(dataset.name.trim().length).toBeGreaterThan(0);
      expect(dataset.provider.trim().length).toBeGreaterThan(0);
      expect(dataset.description.trim().length).toBeGreaterThan(0);
      expect(dataset.entryPoint.trim().length).toBeGreaterThan(0);
      expect(dataset.accessNote.trim().length).toBeGreaterThan(0);
      expect(dataset.linkLabel.trim().length).toBeGreaterThan(0);
    }
  });
});
