import { describe, expect, it } from "vitest";
import { MISSION_PROFILES } from "@/content/missions";
import {
  DEFAULT_EXPERIMENT_PARAMS,
  EXPERIMENT_LIMITS,
} from "@/content/experiment";
import { DEFAULT_LAB_PARAMS, LAB_ALTITUDE_LIMITS } from "@/content/orbitalLab";
import {
  getCircularMissionTransfer,
  getLabMissionTransfer,
  getMissionProfileById,
  missionCircularLabHref,
  missionDiscoverHref,
  missionOrbitalLabHref,
} from "@/lib/missionTransfer";

describe("mission-to-lab transfer", () => {
  it("preserves published altitude and inclination for every Discover profile", () => {
    for (const profile of MISSION_PROFILES) {
      const transfer = getCircularMissionTransfer(profile.id);
      expect(transfer).not.toBeNull();
      if (!transfer) continue;

      expect(transfer.params.altitudeKm).toBe(profile.altitudeKm);
      expect(transfer.params.inclinationDeg).toBe(profile.inclinationDeg);
      // RAAN is not published in the profile, so it keeps the lab default.
      expect(transfer.raanIsIllustrative).toBe(true);
      expect(transfer.params.raanDeg).toBe(DEFAULT_EXPERIMENT_PARAMS.raanDeg);
      expect(transfer.orbitNote).toBe(profile.orbitNote);
      expect(transfer.modelNote).toBe(profile.modelNote);

      expect(transfer.params.altitudeKm).toBeGreaterThanOrEqual(
        EXPERIMENT_LIMITS.altitudeKm.min,
      );
      expect(transfer.params.altitudeKm).toBeLessThanOrEqual(
        EXPERIMENT_LIMITS.altitudeKm.max,
      );
    }
  });

  it("only transfers LEO profiles into the orbital mechanics lab as circular orbits", () => {
    const expectedLabIds = ["iss", "hubble", "landsat-9", "sentinel-2a", "noaa-20"];

    for (const profile of MISSION_PROFILES) {
      const transfer = getLabMissionTransfer(profile.id);
      if (expectedLabIds.includes(profile.id)) {
        expect(transfer).not.toBeNull();
        if (!transfer) continue;
        expect(transfer.params.bodyId).toBe("earth");
        expect(transfer.params.periapsisAltitudeKm).toBe(profile.altitudeKm);
        expect(transfer.params.eccentricity).toBe(0);
        expect(transfer.params.spacecraftMassKg).toBe(
          DEFAULT_LAB_PARAMS.spacecraftMassKg,
        );
        expect(transfer.inclinationUsed).toBe(false);
        expect(transfer.params.periapsisAltitudeKm).toBeGreaterThanOrEqual(
          LAB_ALTITUDE_LIMITS.earth.min,
        );
        expect(transfer.params.periapsisAltitudeKm).toBeLessThanOrEqual(
          LAB_ALTITUDE_LIMITS.earth.max,
        );
      } else {
        // MEO and GEO altitudes are above the lab's validated Earth range.
        expect(transfer).toBeNull();
      }
    }
  });

  it("returns null for missing, unknown, or malformed ids instead of guessing", () => {
    expect(getMissionProfileById(undefined)).toBeUndefined();
    expect(getMissionProfileById(null)).toBeUndefined();
    expect(getMissionProfileById("")).toBeUndefined();
    expect(getMissionProfileById("not-a-mission")).toBeUndefined();
    expect(getCircularMissionTransfer(undefined)).toBeNull();
    expect(getCircularMissionTransfer("not-a-mission")).toBeNull();
    expect(getLabMissionTransfer("not-a-mission")).toBeNull();
  });

  it("builds consistent internal links", () => {
    expect(missionDiscoverHref("iss")).toBe("/discover#mission-iss");
    expect(missionCircularLabHref("landsat-9")).toBe(
      "/experiment?mission=landsat-9",
    );
    expect(missionOrbitalLabHref("noaa-20")).toBe(
      "/experiment/orbital-mechanics?mission=noaa-20",
    );
  });
});
