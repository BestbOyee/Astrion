import {
  MISSION_PROFILES,
  type MissionProfile,
} from "@/content/missions";
import {
  DEFAULT_EXPERIMENT_PARAMS,
  EXPERIMENT_LIMITS,
  type ExperimentParams,
} from "@/content/experiment";
import {
  DEFAULT_LAB_PARAMS,
  LAB_ALTITUDE_LIMITS,
  type LabParams,
} from "@/content/orbitalLab";

/**
 * Small, validated hand-off from a static Discover mission profile into the
 * two experiment labs. Only published profile values are copied; model
 * outputs are always recalculated by the lab engines. Nothing here is live
 * tracking data, and inputs missing from a profile (RAAN, eccentricity) stay
 * at documented lab defaults instead of being invented.
 */
export type MissionTransferTarget = "circular" | "orbital-mechanics";

export interface MissionCircularTransfer {
  target: "circular";
  missionId: string;
  missionName: string;
  orbitNote: string;
  modelNote: string;
  publishedAltitudeKm: number;
  publishedInclinationDeg: number;
  params: ExperimentParams;
  /** RAAN is not published in the mission profile; the lab default is used. */
  raanIsIllustrative: true;
}

export interface MissionLabTransfer {
  target: "orbital-mechanics";
  missionId: string;
  missionName: string;
  orbitNote: string;
  modelNote: string;
  publishedAltitudeKm: number;
  publishedInclinationDeg: number;
  /** The planar lab does not take inclination, so it is left untouched. */
  inclinationUsed: false;
  params: LabParams;
}

export type MissionTransfer = MissionCircularTransfer | MissionLabTransfer;

function normalizeId(id: string | null | undefined): string | null {
  if (typeof id !== "string") return null;
  const trimmed = id.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function getMissionProfileById(
  id: string | null | undefined,
): MissionProfile | undefined {
  const normalized = normalizeId(id);
  if (!normalized) return undefined;
  return MISSION_PROFILES.find((profile) => profile.id === normalized);
}

export function missionDiscoverHref(missionId: string): string {
  return `/discover#mission-${encodeURIComponent(missionId)}`;
}

export function missionCircularLabHref(missionId: string): string {
  return `/experiment?mission=${encodeURIComponent(missionId)}`;
}

export function missionOrbitalLabHref(missionId: string): string {
  return `/experiment/orbital-mechanics?mission=${encodeURIComponent(missionId)}`;
}

/**
 * Build validated circular-lab inputs for a Discover profile. Returns null when
 * the id is unknown or the published values fall outside the lab's validated
 * input range, so the lab never receives unvalidated or clamped orbit data.
 */
export function getCircularMissionTransfer(
  id: string | null | undefined,
): MissionCircularTransfer | null {
  const profile = getMissionProfileById(id);
  if (!profile) return null;

  const altitudeLimit = EXPERIMENT_LIMITS.altitudeKm;
  const inclinationLimit = EXPERIMENT_LIMITS.inclinationDeg;
  if (
    !Number.isFinite(profile.altitudeKm) ||
    !Number.isFinite(profile.inclinationDeg) ||
    profile.altitudeKm < altitudeLimit.min ||
    profile.altitudeKm > altitudeLimit.max ||
    profile.inclinationDeg < inclinationLimit.min ||
    profile.inclinationDeg > inclinationLimit.max
  ) {
    return null;
  }

  return {
    target: "circular",
    missionId: profile.id,
    missionName: profile.name,
    orbitNote: profile.orbitNote,
    modelNote: profile.modelNote,
    publishedAltitudeKm: profile.altitudeKm,
    publishedInclinationDeg: profile.inclinationDeg,
    params: {
      altitudeKm: profile.altitudeKm,
      inclinationDeg: profile.inclinationDeg,
      raanDeg: DEFAULT_EXPERIMENT_PARAMS.raanDeg,
    },
    raanIsIllustrative: true,
  };
}

/**
 * Build validated orbital-mechanics-lab inputs from a Discover profile.
 * Returns null when the published altitude is outside the Earth lab's
 * validated range. Eccentricity is fixed to 0 as the circular approximation
 * already stated in the profile, and mass keeps the lab default because it is
 * not part of the orbit profile.
 */
export function getLabMissionTransfer(
  id: string | null | undefined,
): MissionLabTransfer | null {
  const profile = getMissionProfileById(id);
  if (!profile) return null;

  const altitudeLimit = LAB_ALTITUDE_LIMITS.earth;
  if (
    !Number.isFinite(profile.altitudeKm) ||
    profile.altitudeKm < altitudeLimit.min ||
    profile.altitudeKm > altitudeLimit.max
  ) {
    return null;
  }

  return {
    target: "orbital-mechanics",
    missionId: profile.id,
    missionName: profile.name,
    orbitNote: profile.orbitNote,
    modelNote: profile.modelNote,
    publishedAltitudeKm: profile.altitudeKm,
    publishedInclinationDeg: profile.inclinationDeg,
    inclinationUsed: false,
    params: {
      bodyId: "earth",
      periapsisAltitudeKm: profile.altitudeKm,
      eccentricity: 0,
      spacecraftMassKg: DEFAULT_LAB_PARAMS.spacecraftMassKg,
    },
  };
}
