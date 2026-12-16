export const DATA_UPDATED = "2026-12-16";

export const AEROSPACE_CATEGORIES = [
  "spacecraft",
  "launch-vehicle",
  "aircraft",
  "station",
  "planetary-system",
] as const;

export type AerospaceCategory = (typeof AEROSPACE_CATEGORIES)[number];

export const AEROSPACE_STATUSES = [
  "operational",
  "in-development",
  "planned",
  "historical",
] as const;

export type AerospaceStatus = (typeof AEROSPACE_STATUSES)[number];

export type VerificationStatus = "verified" | "partial";

export type DiagramKind =
  | "capsule"
  | "spaceplane"
  | "probe"
  | "space-telescope"
  | "rocket"
  | "shuttle"
  | "aircraft"
  | "space-station"
  | "rover"
  | "helicopter"
  | "orbiter"
  | "lander";

export interface EngineeringSystem {
  readonly label: string;
  readonly summary: string;
}

export interface ExtraSpec {
  readonly label: string;
  readonly value: string;
  readonly note?: string;
}

export interface AerospaceSource {
  readonly id: string;
  readonly title: string;
  readonly publisher: string;
  readonly url: string;
  readonly accessed: string;
  readonly usage: string;
}

export interface AerospaceOrganization {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly aliases?: readonly string[];
  readonly type: "government-agency" | "manufacturer" | "operator" | "research";
  readonly country: string;
  readonly description: string;
  readonly sourceIds: readonly string[];
}

interface BaseAerospaceObject {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly alternateNames: readonly string[];
  readonly subtype: string;
  readonly diagramKind: DiagramKind;
  readonly manufacturerIds: readonly string[];
  readonly operatorIds: readonly string[];
  readonly firstFlightOrLaunch: string;
  readonly status: AerospaceStatus;
  readonly statusDetail: string;
  readonly purpose: string;
  readonly description: string;
  readonly operatingEnvironment: string;
  readonly missionIds: readonly string[];
  readonly engineeringSystems: readonly EngineeringSystem[];
  readonly specs: readonly ExtraSpec[];
  readonly sourceIds: readonly string[];
  readonly verification: VerificationStatus;
  readonly lastUpdated: string;
  readonly dataGaps: readonly string[];
  readonly tags: readonly string[];
}

export interface SpacecraftObject extends BaseAerospaceObject {
  readonly category: "spacecraft";
  readonly spacecraftClass:
    | "crewed"
    | "cargo"
    | "space-telescope"
    | "scientific"
    | "technology-demo"
    | "deep-space-probe";
  readonly crewCapacity?: string;
  readonly dryMass?: string;
  readonly dimensions?: string;
  readonly powerGeneration?: string;
  readonly communication?: string;
  readonly propulsion?: string;
  readonly missionDuration?: string;
}

export interface LaunchVehicleObject extends BaseAerospaceObject {
  readonly category: "launch-vehicle";
  readonly vehicleClass:
    | "orbital"
    | "heavy-lift"
    | "super-heavy"
    | "reusable"
    | "historical"
    | "small-lift";
  readonly height?: string;
  readonly diameter?: string;
  readonly stages?: number;
  readonly payloadCapacity?: string;
  readonly propulsionType?: string;
  readonly reusability?: string;
}

export interface AircraftObject extends BaseAerospaceObject {
  readonly category: "aircraft";
  readonly aircraftClass:
    | "commercial"
    | "military"
    | "experimental"
    | "research"
    | "supersonic"
    | "historical";
  readonly wingspan?: string;
  readonly length?: string;
  readonly maxSpeed?: string;
  readonly serviceCeiling?: string;
  readonly range?: string;
  readonly engineConfiguration?: string;
}

export interface StationObject extends BaseAerospaceObject {
  readonly category: "station";
  readonly stationClass:
    | "crewed-station"
    | "planned-station"
    | "historical-station"
    | "orbital-infrastructure";
  readonly orbit?: string;
  readonly crewCapacity?: string;
  readonly pressurizedVolume?: string;
  readonly mass?: string;
}

export interface PlanetarySystemObject extends BaseAerospaceObject {
  readonly category: "planetary-system";
  readonly systemClass:
    | "rover"
    | "helicopter"
    | "lander"
    | "orbiter"
    | "sample-return"
    | "asteroid-probe"
    | "outer-planet-probe";
  readonly destination?: string;
  readonly landingLocation?: string;
  readonly mass?: string;
  readonly dimensions?: string;
  readonly powerSource?: string;
  readonly instruments?: readonly string[];
  readonly missionObjectives?: readonly string[];
}

export type AerospaceObject =
  | SpacecraftObject
  | LaunchVehicleObject
  | AircraftObject
  | StationObject
  | PlanetarySystemObject;

export const MISSION_CATEGORIES = [
  "human-spaceflight",
  "lunar-exploration",
  "mars-exploration",
  "planetary-science",
  "astrophysics",
  "earth-observation",
  "space-technology",
  "aviation-research",
  "aviation-programs",
  "deep-space-exploration",
] as const;

export type MissionCategory = (typeof MISSION_CATEGORIES)[number];

export type MissionStatus = "active" | "completed" | "planned" | "in-development";

export interface MissionMilestone {
  readonly date: string;
  readonly title: string;
  readonly detail: string;
}

export interface MissionDataset {
  readonly name: string;
  readonly url: string;
  readonly note?: string;
}

export interface AerospaceMission {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly alternateNames?: readonly string[];
  readonly category: MissionCategory;
  readonly organizationIds: readonly string[];
  readonly launchDate: string;
  readonly duration: string;
  readonly destination: string;
  readonly objectives: readonly string[];
  readonly objectIds: readonly string[];
  readonly instruments: readonly string[];
  readonly milestones: readonly MissionMilestone[];
  readonly status: MissionStatus;
  readonly statusDetail: string;
  readonly results: string;
  readonly datasets?: readonly MissionDataset[];
  readonly sourceIds: readonly string[];
  readonly verification: VerificationStatus;
  readonly lastUpdated: string;
  readonly dataGaps?: readonly string[];
  readonly tags?: readonly string[];
}

export const COMPONENT_TYPES = [
  "rocket-engine",
  "turbopump",
  "fuel-tank",
  "solar-array",
  "battery",
  "antenna",
  "reaction-wheel",
  "star-tracker",
  "scientific-instrument",
  "aircraft-engine",
  "landing-system",
  "thermal-protection",
  "avionics",
] as const;

export type ComponentType = (typeof COMPONENT_TYPES)[number];

export interface AerospaceComponent {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly alternateNames?: readonly string[];
  readonly type: ComponentType;
  readonly manufacturerIds: readonly string[];
  readonly function: string;
  readonly operatingPrinciple: string;
  readonly specs: readonly ExtraSpec[];
  readonly usedOnObjectIds: readonly string[];
  readonly sourceIds: readonly string[];
  readonly verification: VerificationStatus;
  readonly lastUpdated: string;
  readonly dataGaps?: readonly string[];
  readonly tags?: readonly string[];
}

export type SearchEntryKind =
  | "object"
  | "mission"
  | "component"
  | "satellite"
  | "organization";

export type EraFilter = "current" | "historical" | "planned";
