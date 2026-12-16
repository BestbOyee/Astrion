/**
 * Pure helpers for optional, account-free saved lab investigations.
 *
 * A saved investigation is local browser data: a title, optional note, UTC
 * timestamp, and validated copy of the four lab parameters. The pure helpers
 * stay independent of React and localStorage so they can be tested in Node.
 */

import {
  CENTRAL_BODY_IDS,
  getCentralBody,
  type CentralBodyId,
} from "@/modules/orbital-mechanics";
import {
  LAB_ALTITUDE_LIMITS,
  LAB_ECCENTRICITY_LIMITS,
  LAB_MASS_LIMITS,
  SAVED_INVESTIGATION_LIMITS,
  type LabParams,
} from "@/content/orbitalLab";
import { formatNumber } from "@/lib/format";

export const SAVED_INVESTIGATIONS_STORAGE_KEY =
  "astrion:orbital-lab:saved-investigations:v1";

export interface SavedInvestigation {
  /** Local unique identifier, generated when the snapshot is saved. */
  id: string;
  title: string;
  /** Optional learner note, trimmed. */
  note: string;
  /** ISO 8601 timestamp. */
  savedAt: string;
  /** Validated copy of the lab parameters at save time. */
  params: LabParams;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCentralBodyId(value: unknown): value is CentralBodyId {
  return (
    typeof value === "string" &&
    (CENTRAL_BODY_IDS as readonly string[]).includes(value)
  );
}

/** True when value is a valid set of lab parameters inside every lab range. */
export function isValidLabParams(value: unknown): value is LabParams {
  if (!isRecord(value)) return false;
  const { bodyId, periapsisAltitudeKm, eccentricity, spacecraftMassKg } = value;
  if (!isCentralBodyId(bodyId)) return false;
  if (
    typeof periapsisAltitudeKm !== "number" ||
    !Number.isFinite(periapsisAltitudeKm) ||
    typeof eccentricity !== "number" ||
    !Number.isFinite(eccentricity) ||
    typeof spacecraftMassKg !== "number" ||
    !Number.isFinite(spacecraftMassKg)
  ) {
    return false;
  }
  const altitudeLimit = LAB_ALTITUDE_LIMITS[bodyId];
  return (
    periapsisAltitudeKm >= altitudeLimit.min &&
    periapsisAltitudeKm <= altitudeLimit.max &&
    eccentricity >= LAB_ECCENTRICITY_LIMITS.min &&
    eccentricity <= LAB_ECCENTRICITY_LIMITS.max &&
    spacecraftMassKg >= LAB_MASS_LIMITS.min &&
    spacecraftMassKg <= LAB_MASS_LIMITS.max
  );
}

/** Validate and copy one saved investigation; returns null for bad data. */
export function validateSavedInvestigation(
  value: unknown,
): SavedInvestigation | null {
  if (!isRecord(value)) return null;
  const { id, title, note, savedAt, params } = value;
  if (
    typeof id !== "string" ||
    id.trim() === "" ||
    typeof title !== "string" ||
    title.trim() === "" ||
    title.trim().length > SAVED_INVESTIGATION_LIMITS.maxTitleLength ||
    typeof note !== "string" ||
    note.trim().length > SAVED_INVESTIGATION_LIMITS.maxNoteLength ||
    typeof savedAt !== "string" ||
    Number.isNaN(Date.parse(savedAt)) ||
    !isValidLabParams(params)
  ) {
    return null;
  }

  return {
    id: id.trim(),
    title: title.trim(),
    note: note.trim(),
    savedAt,
    params: {
      bodyId: params.bodyId,
      periapsisAltitudeKm: params.periapsisAltitudeKm,
      eccentricity: params.eccentricity,
      spacecraftMassKg: params.spacecraftMassKg,
    },
  };
}

/** Parse stored JSON safely. Invalid entries are dropped. */
export function parseSavedInvestigations(
  raw: string | null,
): SavedInvestigation[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: SavedInvestigation[] = [];
    for (const entry of parsed) {
      const investigation = validateSavedInvestigation(entry);
      if (investigation) valid.push(investigation);
      if (valid.length >= SAVED_INVESTIGATION_LIMITS.maxEntries) break;
    }
    return valid;
  } catch {
    return [];
  }
}

/** Serialize a list for local storage. */
export function serializeSavedInvestigations(
  investigations: readonly SavedInvestigation[],
): string {
  return JSON.stringify(investigations);
}

export interface CreateSavedInvestigationInput {
  id: string;
  title: string;
  note: string;
  savedAt: string;
  params: LabParams;
}

/**
 * Build a validated snapshot. Throws RangeError for invalid params, empty
 * required fields, overly long text, or an invalid timestamp.
 */
export function createSavedInvestigation(
  input: CreateSavedInvestigationInput,
): SavedInvestigation {
  if (!isValidLabParams(input.params)) {
    throw new RangeError("Lab parameters are outside the valid ranges.");
  }
  const id = input.id.trim();
  const title = input.title.trim();
  const note = input.note.trim();
  const savedAt = input.savedAt;
  if (!id) throw new RangeError("A saved investigation needs an id.");
  if (!title) throw new RangeError("A saved investigation needs a title.");
  if (title.length > SAVED_INVESTIGATION_LIMITS.maxTitleLength) {
    throw new RangeError(
      `Title must be at most ${SAVED_INVESTIGATION_LIMITS.maxTitleLength} characters.`,
    );
  }
  if (note.length > SAVED_INVESTIGATION_LIMITS.maxNoteLength) {
    throw new RangeError(
      `Note must be at most ${SAVED_INVESTIGATION_LIMITS.maxNoteLength} characters.`,
    );
  }
  if (Number.isNaN(Date.parse(savedAt))) {
    throw new RangeError("savedAt must be a valid timestamp.");
  }
  return {
    id,
    title,
    note,
    savedAt,
    params: {
      bodyId: input.params.bodyId,
      periapsisAltitudeKm: input.params.periapsisAltitudeKm,
      eccentricity: input.params.eccentricity,
      spacecraftMassKg: input.params.spacecraftMassKg,
    },
  };
}

/** Short readable title used when the learner leaves the title blank. */
export function defaultInvestigationTitle(params: LabParams): string {
  const body = getCentralBody(params.bodyId);
  const shape =
    params.eccentricity < 1e-6
      ? "circular"
      : `e = ${params.eccentricity.toFixed(2)}`;
  return `${body.name} · ${formatNumber(params.periapsisAltitudeKm, 0)} km periapsis · ${shape}`;
}
