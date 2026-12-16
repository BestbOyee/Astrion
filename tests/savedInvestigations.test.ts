import { describe, expect, it } from "vitest";
import {
  LAB_ALTITUDE_LIMITS,
  LAB_ECCENTRICITY_LIMITS,
  LAB_MASS_LIMITS,
  SAVED_INVESTIGATION_LIMITS,
  type LabParams,
} from "@/content/orbitalLab";
import {
  createSavedInvestigation,
  defaultInvestigationTitle,
  isValidLabParams,
  parseSavedInvestigations,
  SAVED_INVESTIGATIONS_STORAGE_KEY,
  serializeSavedInvestigations,
  validateSavedInvestigation,
  type SavedInvestigation,
} from "@/lib/savedInvestigations";

const earthParams: LabParams = {
  bodyId: "earth",
  periapsisAltitudeKm: 420,
  eccentricity: 0,
  spacecraftMassKg: 1000,
};

function makeSaved(
  overrides: Partial<SavedInvestigation> = {},
): SavedInvestigation {
  return createSavedInvestigation({
    id: "saved-1",
    title: "Circular LEO baseline",
    note: "Reference run.",
    savedAt: "2026-12-16T12:00:00.000Z",
    params: earthParams,
    ...overrides,
  });
}

describe("saved investigation validation", () => {
  it("accepts valid lab parameters at range boundaries and rejects bad values", () => {
    expect(isValidLabParams(earthParams)).toBe(true);
    for (const bodyId of ["earth", "moon", "mars"] as const) {
      const limit = LAB_ALTITUDE_LIMITS[bodyId];
      expect(
        isValidLabParams({
          bodyId,
          periapsisAltitudeKm: limit.min,
          eccentricity: LAB_ECCENTRICITY_LIMITS.min,
          spacecraftMassKg: LAB_MASS_LIMITS.min,
        }),
      ).toBe(true);
      expect(
        isValidLabParams({
          bodyId,
          periapsisAltitudeKm: limit.max,
          eccentricity: LAB_ECCENTRICITY_LIMITS.max,
          spacecraftMassKg: LAB_MASS_LIMITS.max,
        }),
      ).toBe(true);
      expect(
        isValidLabParams({
          bodyId,
          periapsisAltitudeKm: limit.min - 0.1,
          eccentricity: 0,
          spacecraftMassKg: 1000,
        }),
      ).toBe(false);
      expect(
        isValidLabParams({
          bodyId,
          periapsisAltitudeKm: limit.max + 0.1,
          eccentricity: 0,
          spacecraftMassKg: 1000,
        }),
      ).toBe(false);
    }

    expect(
      isValidLabParams({ ...earthParams, bodyId: "venus" }),
    ).toBe(false);
    expect(
      isValidLabParams({ ...earthParams, eccentricity: -0.01 }),
    ).toBe(false);
    expect(
      isValidLabParams({ ...earthParams, eccentricity: 0.91 }),
    ).toBe(false);
    expect(
      isValidLabParams({ ...earthParams, spacecraftMassKg: 50 }),
    ).toBe(false);
    expect(
      isValidLabParams({ ...earthParams, spacecraftMassKg: 10001 }),
    ).toBe(false);
    expect(
      isValidLabParams({ ...earthParams, periapsisAltitudeKm: NaN }),
    ).toBe(false);
    expect(isValidLabParams({ ...earthParams, bodyId: 3 })).toBe(false);
    expect(isValidLabParams(null)).toBe(false);
    expect(isValidLabParams([])).toBe(false);
    expect(isValidLabParams("earth")).toBe(false);
  });

  it("creates trimmed snapshots and rejects invalid or oversized input", () => {
    const saved = makeSaved({
      title: "  Circular LEO baseline  ",
      note: "  Reference run.  ",
    });
    expect(saved).toEqual({
      id: "saved-1",
      title: "Circular LEO baseline",
      note: "Reference run.",
      savedAt: "2026-12-16T12:00:00.000Z",
      params: earthParams,
    });
    expect(saved.params).not.toBe(earthParams);
    expect(SAVED_INVESTIGATIONS_STORAGE_KEY).toContain("astrion");

    expect(() => makeSaved({ title: "   " })).toThrow(RangeError);
    expect(() => makeSaved({ id: " " })).toThrow(RangeError);
    expect(() =>
      makeSaved({ title: "x".repeat(SAVED_INVESTIGATION_LIMITS.maxTitleLength + 1) }),
    ).toThrow(RangeError);
    expect(() =>
      makeSaved({ note: "x".repeat(SAVED_INVESTIGATION_LIMITS.maxNoteLength + 1) }),
    ).toThrow(RangeError);
    expect(() => makeSaved({ savedAt: "not-a-date" })).toThrow(RangeError);
    expect(() =>
      makeSaved({
        params: { ...earthParams, eccentricity: 0.95 },
      }),
    ).toThrow(RangeError);
  });

  it("validates stored entries and drops corrupted data from JSON", () => {
    const saved = makeSaved();
    expect(validateSavedInvestigation(saved)).toEqual(saved);
    expect(
      validateSavedInvestigation({ ...saved, params: { ...earthParams, bodyId: "pluto" } }),
    ).toBeNull();
    expect(validateSavedInvestigation({ ...saved, title: "" })).toBeNull();
    expect(validateSavedInvestigation({ ...saved, savedAt: "nope" })).toBeNull();
    expect(validateSavedInvestigation({ ...saved, note: 42 })).toBeNull();
    expect(validateSavedInvestigation(null)).toBeNull();

    expect(parseSavedInvestigations(null)).toEqual([]);
    expect(parseSavedInvestigations("")).toEqual([]);
    expect(parseSavedInvestigations("{bad json")).toEqual([]);
    expect(parseSavedInvestigations(JSON.stringify({ not: "an array" }))).toEqual(
      [],
    );

    const mixed = JSON.stringify([
      saved,
      { ...saved, id: "bad", title: "   " },
      { ...saved, id: "bad-2", params: { ...earthParams, eccentricity: 1 } },
      null,
      42,
    ]);
    expect(parseSavedInvestigations(mixed)).toEqual([saved]);

    const roundTrip = parseSavedInvestigations(
      serializeSavedInvestigations([saved]),
    );
    expect(roundTrip).toEqual([saved]);
  });

  it("caps restored entries and builds readable default titles", () => {
    const entries = Array.from(
      { length: SAVED_INVESTIGATION_LIMITS.maxEntries + 5 },
      (_, index) =>
        makeSaved({
          id: `saved-${index}`,
          title: `Run ${index}`,
          savedAt: "2026-12-16T12:00:00.000Z",
        }),
    );
    const parsed = parseSavedInvestigations(
      serializeSavedInvestigations(entries),
    );
    expect(parsed).toHaveLength(SAVED_INVESTIGATION_LIMITS.maxEntries);

    expect(defaultInvestigationTitle(earthParams)).toBe(
      "Earth · 420 km periapsis · circular",
    );
    expect(
      defaultInvestigationTitle({
        bodyId: "moon",
        periapsisAltitudeKm: 100,
        eccentricity: 0.25,
        spacecraftMassKg: 1000,
      }),
    ).toBe("Moon · 100 km periapsis · e = 0.25");
  });
});
