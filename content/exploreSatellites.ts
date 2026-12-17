import {
  createCircularOrbit,
  type CircularOrbit,
  type CircularOrbitInput,
} from "@/modules/orbits";
import { MISSION_PROFILES } from "./missions";
import { REFERENCE_MISSION, REFERENCE_ORBIT } from "./referenceMission";

/**
 * A satellite shown in the Explore viewport. Altitude and inclination for real
 * missions come from the published values in `content/missions.ts`. RAAN and
 * the starting argument of latitude are illustrative scene phases, not live
 * tracking data.
 */
export interface ExploreSatellite {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly summary: string;
  /** Display colour shared by the orbit path, marker ring and picker dot. */
  readonly color: string;
  readonly orbit: CircularOrbit;
  /** Matching Discover profile, when the orbit comes from a real mission. */
  readonly missionProfileId?: string;
}

interface MissionSatelliteConfig {
  readonly id: string;
  readonly profileId: string;
  readonly color: string;
  readonly raanDeg: number;
  readonly initialArgumentOfLatitudeDeg: number;
  readonly summary: string;
}

function findMissionProfile(profileId: string) {
  const profile = MISSION_PROFILES.find((item) => item.id === profileId);
  if (!profile) {
    throw new Error(`Missing Discover mission profile: ${profileId}`);
  }
  return profile;
}

function buildMissionSatellite(config: MissionSatelliteConfig): ExploreSatellite {
  const profile = findMissionProfile(config.profileId);
  const orbitInput: CircularOrbitInput = {
    altitudeKm: profile.altitudeKm,
    inclinationDeg: profile.inclinationDeg,
    raanDeg: config.raanDeg,
    initialArgumentOfLatitudeDeg: config.initialArgumentOfLatitudeDeg,
  };
  return {
    id: config.id,
    name: profile.name,
    role: `${profile.purpose} · model orbit`,
    summary: config.summary,
    color: config.color,
    orbit: createCircularOrbit(orbitInput),
    missionProfileId: profile.id,
  };
}

const REFERENCE_SATELLITE: ExploreSatellite = {
  id: REFERENCE_MISSION.id,
  name: REFERENCE_MISSION.name,
  role: REFERENCE_MISSION.role,
  summary: REFERENCE_MISSION.summary,
  color: "#7fe0f5",
  orbit: REFERENCE_ORBIT,
};

const REAL_SATELLITES: readonly ExploreSatellite[] = [
  buildMissionSatellite({
    id: "hubble",
    profileId: "hubble",
    color: "#f4c76b",
    raanDeg: 0,
    initialArgumentOfLatitudeDeg: 285,
    summary:
      "Space telescope in low Earth orbit. This marker follows a simplified circular orbit built from Hubble's published 483 km altitude and 28.5° inclination.",
  }),
  buildMissionSatellite({
    id: "landsat-9",
    profileId: "landsat-9",
    color: "#7de3a2",
    raanDeg: 90,
    initialArgumentOfLatitudeDeg: 150,
    summary:
      "Land-imaging satellite in a near-polar, sun-synchronous orbit. This marker uses Landsat 9's published 705 km altitude and 98.2° inclination in the circular model.",
  }),
  buildMissionSatellite({
    id: "sentinel-2a",
    profileId: "sentinel-2a",
    color: "#ff9b6a",
    raanDeg: 120,
    initialArgumentOfLatitudeDeg: 135,
    summary:
      "Copernicus land and coastal monitoring satellite. This marker uses Sentinel-2A's published 786 km altitude and 98.6° inclination in the circular model.",
  }),
  buildMissionSatellite({
    id: "noaa-20",
    profileId: "noaa-20",
    color: "#c0a3ff",
    raanDeg: 345,
    initialArgumentOfLatitudeDeg: 30,
    summary:
      "Joint Polar Satellite System weather satellite. This marker uses NOAA-20's published 833 km altitude and 98.8° inclination in the circular model.",
  }),
];

/**
 * Satellites shown together in the Explore 3D scene. ASTRION-1 is first and
 * stays the default satellite when nothing is selected.
 */
export const EXPLORE_SATELLITES: readonly ExploreSatellite[] = [
  REFERENCE_SATELLITE,
  ...REAL_SATELLITES,
];

export const DEFAULT_EXPLORE_SATELLITE = REFERENCE_SATELLITE;

export function getExploreSatellite(id: string | null): ExploreSatellite {
  if (!id) return DEFAULT_EXPLORE_SATELLITE;
  return (
    EXPLORE_SATELLITES.find((satellite) => satellite.id === id) ??
    DEFAULT_EXPLORE_SATELLITE
  );
}
