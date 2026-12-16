import { AIRCRAFT_OBJECTS } from "./objects-aircraft";
import { LAUNCH_VEHICLE_OBJECTS } from "./objects-launch";
import { PLANETARY_OBJECTS } from "./objects-planetary";
import { SPACECRAFT_OBJECTS } from "./objects-spacecraft";
import { STATION_OBJECTS } from "./objects-stations";
import { ORGANIZATIONS } from "./organizations";
import { SOURCES } from "./sources";
import { COMPONENTS } from "./components";
import { AVIATION_MISSIONS } from "./missions-aviation";
import { HUMAN_MISSIONS } from "./missions-human";
import { LUNAR_MARS_MISSIONS } from "./missions-lunar-mars";
import { SCIENCE_TECH_MISSIONS } from "./missions-science-tech";
import {
  AEROSPACE_CATEGORIES,
  AEROSPACE_STATUSES,
  COMPONENT_TYPES,
  MISSION_CATEGORIES,
  type AerospaceCategory,
  type AerospaceComponent,
  type AerospaceMission,
  type AerospaceObject,
  type AerospaceOrganization,
  type AerospaceSource,
  type AerospaceStatus,
  type ComponentType,
  type EraFilter,
  type ExtraSpec,
  type MissionCategory,
  type MissionStatus,
  type VerificationStatus,
} from "./types";

export * from "./types";

export const AEROSPACE_OBJECTS: readonly AerospaceObject[] = [
  ...SPACECRAFT_OBJECTS,
  ...LAUNCH_VEHICLE_OBJECTS,
  ...AIRCRAFT_OBJECTS,
  ...STATION_OBJECTS,
  ...PLANETARY_OBJECTS,
];

export const MISSIONS: readonly AerospaceMission[] = [
  ...HUMAN_MISSIONS,
  ...LUNAR_MARS_MISSIONS,
  ...SCIENCE_TECH_MISSIONS,
  ...AVIATION_MISSIONS,
];

export const AEROSPACE_COMPONENTS: readonly AerospaceComponent[] = COMPONENTS;
export { ORGANIZATIONS, SOURCES };

export const OBJECT_BY_ID = new Map(AEROSPACE_OBJECTS.map((item) => [item.id, item]));
export const OBJECT_BY_SLUG = new Map(AEROSPACE_OBJECTS.map((item) => [item.slug, item]));
export const MISSION_BY_ID = new Map(MISSIONS.map((item) => [item.id, item]));
export const MISSION_BY_SLUG = new Map(MISSIONS.map((item) => [item.slug, item]));
export const COMPONENT_BY_ID = new Map(AEROSPACE_COMPONENTS.map((item) => [item.id, item]));
export const COMPONENT_BY_SLUG = new Map(AEROSPACE_COMPONENTS.map((item) => [item.slug, item]));
export const ORGANIZATION_BY_ID = new Map(ORGANIZATIONS.map((item) => [item.id, item]));
export const ORGANIZATION_BY_SLUG = new Map(ORGANIZATIONS.map((item) => [item.slug, item]));
export const SOURCE_BY_ID = new Map(SOURCES.map((item) => [item.id, item]));

export interface CategoryMeta {
  readonly label: string;
  readonly plural: string;
  readonly description: string;
  readonly diagramLabel: string;
}

export const CATEGORY_META: Record<AerospaceCategory, CategoryMeta> = {
  spacecraft: {
    label: "Spacecraft",
    plural: "Spacecraft",
    description: "Crewed and uncrewed spacecraft, telescopes, cargo ships and deep-space probes.",
    diagramLabel: "Stylised spacecraft schematic",
  },
  "launch-vehicle": {
    label: "Launch Vehicles",
    plural: "Launch vehicles",
    description: "Historical, current and experimental rockets from small-lift to super-heavy lift.",
    diagramLabel: "Stylised launch vehicle schematic",
  },
  aircraft: {
    label: "Aircraft",
    plural: "Aircraft",
    description: "Commercial, military, experimental, research and historical aircraft.",
    diagramLabel: "Stylised aircraft schematic",
  },
  station: {
    label: "Space Stations & Infrastructure",
    plural: "Stations & infrastructure",
    description: "Crewed stations, historical outposts and planned orbital infrastructure.",
    diagramLabel: "Stylised station schematic",
  },
  "planetary-system": {
    label: "Planetary Exploration Systems",
    plural: "Planetary systems",
    description: "Mars rovers, lunar landers, orbiters, sample-return craft and outer-planet probes.",
    diagramLabel: "Stylised planetary system schematic",
  },
};

export const STATUS_META: Record<
  AerospaceStatus,
  { readonly label: string; readonly era: EraFilter; readonly description: string }
> = {
  operational: {
    label: "Operational",
    era: "current",
    description: "In service, flying or currently returning data.",
  },
  "in-development": {
    label: "In development",
    era: "current",
    description: "Built or flying in test, but not yet fully operational.",
  },
  planned: {
    label: "Planned",
    era: "planned",
    description: "Not yet built or launched; plans may change or be paused.",
  },
  historical: {
    label: "Historical / inactive",
    era: "historical",
    description: "Retired, completed or no longer operating.",
  },
};

export const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  verified: "Verified against cited sources",
  partial: "Partially verified; see data gaps",
};

export const MISSION_CATEGORY_META: Record<
  MissionCategory,
  { readonly label: string; readonly description: string }
> = {
  "human-spaceflight": {
    label: "Human spaceflight",
    description: "Crewed missions, stations and flight tests.",
  },
  "lunar-exploration": {
    label: "Lunar exploration",
    description: "Lunar landers, rovers and orbiters.",
  },
  "mars-exploration": {
    label: "Mars exploration",
    description: "Mars rovers, landers and orbiters.",
  },
  "planetary-science": {
    label: "Planetary science",
    description: "Asteroid, comet and outer-planet science missions.",
  },
  astrophysics: {
    label: "Astrophysics",
    description: "Space telescopes and observatories.",
  },
  "earth-observation": {
    label: "Earth observation",
    description: "Missions that monitor Earth's land, oceans and atmosphere.",
  },
  "space-technology": {
    label: "Space technology",
    description: "Technology demonstrations and launch vehicle test flights.",
  },
  "aviation-research": {
    label: "Aviation research",
    description: "Research aircraft programs and flight-test campaigns.",
  },
  "aviation-programs": {
    label: "Aviation programs",
    description: "Commercial, record-setting and operational aviation programs.",
  },
  "deep-space-exploration": {
    label: "Deep-space exploration",
    description: "Missions beyond the inner Solar System.",
  },
};

export const MISSION_STATUS_META: Record<MissionStatus, { readonly label: string }> = {
  active: { label: "Active" },
  completed: { label: "Completed" },
  planned: { label: "Planned" },
  "in-development": { label: "In development" },
};

export const COMPONENT_TYPE_META: Record<
  ComponentType,
  { readonly label: string; readonly description: string }
> = {
  "rocket-engine": { label: "Rocket engines", description: "Main engines and upper-stage engines." },
  turbopump: { label: "Turbopumps", description: "High-pressure propellant pumps." },
  "fuel-tank": { label: "Fuel tanks", description: "Cryogenic and storable propellant tanks." },
  "solar-array": { label: "Solar arrays", description: "Photovoltaic power generation." },
  battery: { label: "Batteries", description: "Energy storage for eclipse and peak loads." },
  antenna: { label: "Antennas", description: "High-gain and communications antennas." },
  "reaction-wheel": { label: "Reaction wheels", description: "Attitude control momentum wheels." },
  "star-tracker": { label: "Star trackers", description: "Optical attitude sensors." },
  "scientific-instrument": { label: "Scientific instruments", description: "Cameras, spectrometers and sensors." },
  "aircraft-engine": { label: "Aircraft engines", description: "Turbojets, turbofans and propulsion." },
  "landing-system": { label: "Landing systems", description: "Parachutes, descent stages and landing gear." },
  "thermal-protection": { label: "Thermal protection", description: "Heat shields and thermal protection materials." },
  avionics: { label: "Avionics", description: "Flight computers, guidance and control electronics." },
};

export const ORGANIZATION_TYPE_LABEL: Record<AerospaceOrganization["type"], string> = {
  "government-agency": "Government agency",
  manufacturer: "Manufacturer",
  operator: "Operator",
  research: "Research organization",
};

export interface SpecRow {
  readonly label: string;
  readonly value: string;
  readonly note?: string;
  readonly inferred?: boolean;
}

export function getOrganization(id: string): AerospaceOrganization | undefined {
  return ORGANIZATION_BY_ID.get(id);
}

export function getOrganizationName(id: string): string {
  return ORGANIZATION_BY_ID.get(id)?.name ?? id;
}

export function getSources(sourceIds: readonly string[]): AerospaceSource[] {
  return sourceIds
    .map((id) => SOURCE_BY_ID.get(id))
    .filter((source): source is AerospaceSource => Boolean(source));
}

export function getObject(id: string): AerospaceObject | undefined {
  return OBJECT_BY_ID.get(id);
}

export function getMission(id: string): AerospaceMission | undefined {
  return MISSION_BY_ID.get(id);
}

export function getComponent(id: string): AerospaceComponent | undefined {
  return COMPONENT_BY_ID.get(id);
}

export function getObjectsByCategory(category: AerospaceCategory): AerospaceObject[] {
  return AEROSPACE_OBJECTS.filter((item) => item.category === category);
}

export function getMissionsByCategory(category: MissionCategory): AerospaceMission[] {
  return MISSIONS.filter((item) => item.category === category);
}

export function getComponentsByType(type: ComponentType): AerospaceComponent[] {
  return AEROSPACE_COMPONENTS.filter((item) => item.type === type);
}

export function getComponentsForObject(objectId: string): AerospaceComponent[] {
  return AEROSPACE_COMPONENTS.filter((item) => item.usedOnObjectIds.includes(objectId));
}

export function getObjectsForComponent(component: AerospaceComponent): AerospaceObject[] {
  return component.usedOnObjectIds
    .map((id) => OBJECT_BY_ID.get(id))
    .filter((item): item is AerospaceObject => Boolean(item));
}

export function getMissionsForObject(objectId: string): AerospaceMission[] {
  const object = OBJECT_BY_ID.get(objectId);
  if (!object) return [];
  return object.missionIds
    .map((id) => MISSION_BY_ID.get(id))
    .filter((item): item is AerospaceMission => Boolean(item));
}

export function getObjectsForMission(mission: AerospaceMission): AerospaceObject[] {
  return mission.objectIds
    .map((id) => OBJECT_BY_ID.get(id))
    .filter((item): item is AerospaceObject => Boolean(item));
}

export function getObjectsForOrganization(orgId: string): AerospaceObject[] {
  return AEROSPACE_OBJECTS.filter(
    (item) => item.manufacturerIds.includes(orgId) || item.operatorIds.includes(orgId),
  );
}

export function getMissionsForOrganization(orgId: string): AerospaceMission[] {
  return MISSIONS.filter((item) => item.organizationIds.includes(orgId));
}

export function getComponentsForOrganization(orgId: string): AerospaceComponent[] {
  return AEROSPACE_COMPONENTS.filter((item) => item.manufacturerIds.includes(orgId));
}

export function getOrganizationsForObject(object: AerospaceObject): AerospaceOrganization[] {
  const ids = [...new Set([...object.manufacturerIds, ...object.operatorIds])];
  return ids
    .map((id) => ORGANIZATION_BY_ID.get(id))
    .filter((item): item is AerospaceOrganization => Boolean(item));
}

export function getCountriesForObject(object: AerospaceObject): string[] {
  return [...new Set(getOrganizationsForObject(object).map((org) => org.country))];
}

export function getRelatedObjects(object: AerospaceObject, limit = 6): AerospaceObject[] {
  const related = new Map<string, AerospaceObject>();

  for (const mission of getMissionsForObject(object.id)) {
    for (const other of getObjectsForMission(mission)) {
      if (other.id !== object.id) related.set(other.id, other);
    }
  }

  for (const component of getComponentsForObject(object.id)) {
    for (const other of getObjectsForComponent(component)) {
      if (other.id !== object.id) related.set(other.id, other);
    }
  }

  for (const other of AEROSPACE_OBJECTS) {
    if (other.id === object.id) continue;
    if (other.category !== object.category) continue;
    const sharesOrg =
      other.manufacturerIds.some((id) => object.manufacturerIds.includes(id)) ||
      other.operatorIds.some((id) => object.operatorIds.includes(id));
    if (sharesOrg) related.set(other.id, other);
  }

  return [...related.values()].slice(0, limit);
}

export function getCategorySpecs(object: AerospaceObject): SpecRow[] {
  const rows: SpecRow[] = [];
  const add = (label: string, value: string | undefined) => {
    if (value) rows.push({ label, value });
  };

  if (object.category === "spacecraft") {
    if (object.spacecraftClass === "crewed") add("Crew capacity", object.crewCapacity);
    add("Dry mass", object.dryMass);
    add("Dimensions", object.dimensions);
    add("Power generation", object.powerGeneration);
    add("Communication", object.communication);
    add("Propulsion", object.propulsion);
    add("Mission duration", object.missionDuration);
  } else if (object.category === "launch-vehicle") {
    add("Height", object.height);
    add("Diameter", object.diameter);
    add("Stages", object.stages ? String(object.stages) : undefined);
    add("Payload capacity", object.payloadCapacity);
    add("Propulsion type", object.propulsionType);
    add("Reusability", object.reusability);
  } else if (object.category === "aircraft") {
    add("Wingspan", object.wingspan);
    add("Length", object.length);
    add("Maximum speed", object.maxSpeed);
    add("Service ceiling", object.serviceCeiling);
    add("Range", object.range);
    add("Engine configuration", object.engineConfiguration);
  } else if (object.category === "station") {
    add("Orbit", object.orbit);
    add("Crew capacity", object.crewCapacity);
    add("Pressurized volume", object.pressurizedVolume);
    add("Mass", object.mass);
  } else {
    add("Destination", object.destination);
    if (["rover", "lander", "helicopter"].includes(object.systemClass)) {
      add("Landing location", object.landingLocation);
    }
    add("Mass", object.mass);
    add("Dimensions", object.dimensions);
    add("Power source", object.powerSource);
    add("Instruments", object.instruments?.join(" · "));
  }

  const existing = new Set(rows.map((row) => row.label.toLowerCase()));
  for (const extra of object.specs as readonly ExtraSpec[]) {
    if (!existing.has(extra.label.toLowerCase())) {
      rows.push({ label: extra.label, value: extra.value, note: extra.note });
      existing.add(extra.label.toLowerCase());
    }
  }

  return rows;
}

export function getUnavailableFields(object: AerospaceObject): string[] {
  const missing: string[] = [];
  const check = (label: string, value: unknown) => {
    if (value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0)) {
      missing.push(label);
    }
  };

  if (object.category === "spacecraft") {
    if (object.spacecraftClass === "crewed") check("Crew capacity", object.crewCapacity);
    check("Dry mass", object.dryMass);
    check("Dimensions", object.dimensions);
    check("Power generation", object.powerGeneration);
    check("Communication", object.communication);
    check("Propulsion", object.propulsion);
    check("Mission duration", object.missionDuration);
  } else if (object.category === "launch-vehicle") {
    check("Height", object.height);
    check("Diameter", object.diameter);
    check("Stages", object.stages);
    check("Payload capacity", object.payloadCapacity);
    check("Propulsion type", object.propulsionType);
    check("Reusability", object.reusability);
  } else if (object.category === "aircraft") {
    check("Wingspan", object.wingspan);
    check("Length", object.length);
    check("Maximum speed", object.maxSpeed);
    check("Service ceiling", object.serviceCeiling);
    check("Range", object.range);
    check("Engine configuration", object.engineConfiguration);
  } else if (object.category === "station") {
    check("Orbit", object.orbit);
    check("Crew capacity", object.crewCapacity);
    check("Pressurized volume", object.pressurizedVolume);
    check("Mass", object.mass);
  } else {
    check("Destination", object.destination);
    if (["rover", "lander", "helicopter"].includes(object.systemClass)) {
      check("Landing location", object.landingLocation);
    }
    check("Mass", object.mass);
    check("Dimensions", object.dimensions);
    check("Power source", object.powerSource);
    check("Instruments", object.instruments);
  }

  return missing;
}

export function validateAerospaceData(): string[] {
  const errors: string[] = [];
  const unique = (label: string, values: string[]) => {
    const seen = new Set<string>();
    for (const value of values) {
      if (seen.has(value)) errors.push(`Duplicate ${label}: ${value}`);
      seen.add(value);
    }
  };

  unique("object id", AEROSPACE_OBJECTS.map((item) => item.id));
  unique("object slug", AEROSPACE_OBJECTS.map((item) => item.slug));
  unique("mission id", MISSIONS.map((item) => item.id));
  unique("mission slug", MISSIONS.map((item) => item.slug));
  unique("component id", AEROSPACE_COMPONENTS.map((item) => item.id));
  unique("component slug", AEROSPACE_COMPONENTS.map((item) => item.slug));
  unique("organization id", ORGANIZATIONS.map((item) => item.id));
  unique("organization slug", ORGANIZATIONS.map((item) => item.slug));
  unique("source id", SOURCES.map((item) => item.id));
  unique("source url", SOURCES.map((item) => item.url));

  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  for (const source of SOURCES) {
    if (!source.url.startsWith("https://")) errors.push(`Source is not HTTPS: ${source.id}`);
    if (!datePattern.test(source.accessed)) errors.push(`Source has invalid accessed date: ${source.id}`);
    if (!source.usage.trim()) errors.push(`Source missing usage note: ${source.id}`);
  }

  for (const org of ORGANIZATIONS) {
    for (const id of org.sourceIds) {
      if (!SOURCE_BY_ID.has(id)) errors.push(`Organization ${org.id} has unknown source: ${id}`);
    }
    if (org.sourceIds.length === 0) errors.push(`Organization ${org.id} has no source`);
  }

  for (const object of AEROSPACE_OBJECTS) {
    if (!AEROSPACE_CATEGORIES.includes(object.category)) {
      errors.push(`Object ${object.id} has invalid category: ${object.category}`);
    }
    if (!AEROSPACE_STATUSES.includes(object.status)) {
      errors.push(`Object ${object.id} has invalid status: ${object.status}`);
    }
    if (!datePattern.test(object.lastUpdated)) errors.push(`Object ${object.id} has invalid lastUpdated`);
    for (const id of object.sourceIds) {
      if (!SOURCE_BY_ID.has(id)) errors.push(`Object ${object.id} has unknown source: ${id}`);
    }
    if (object.sourceIds.length === 0) errors.push(`Object ${object.id} has no source`);
    for (const id of [...object.manufacturerIds, ...object.operatorIds]) {
      if (!ORGANIZATION_BY_ID.has(id)) errors.push(`Object ${object.id} references unknown organization: ${id}`);
    }
    if (object.missionIds.length === 0) errors.push(`Object ${object.id} has no linked mission`);
    for (const missionId of object.missionIds) {
      const mission = MISSION_BY_ID.get(missionId);
      if (!mission) {
        errors.push(`Object ${object.id} references unknown mission: ${missionId}`);
      } else if (!mission.objectIds.includes(object.id)) {
        errors.push(`Mission ${missionId} does not link back to object ${object.id}`);
      }
    }
    if (object.engineeringSystems.length === 0) errors.push(`Object ${object.id} has no engineering systems`);
    if (object.dataGaps.length === 0) errors.push(`Object ${object.id} must list at least one data-gap note`);
  }

  for (const mission of MISSIONS) {
    if (!MISSION_CATEGORIES.includes(mission.category)) {
      errors.push(`Mission ${mission.id} has invalid category: ${mission.category}`);
    }
    if (!datePattern.test(mission.lastUpdated)) errors.push(`Mission ${mission.id} has invalid lastUpdated`);
    for (const id of mission.sourceIds) {
      if (!SOURCE_BY_ID.has(id)) errors.push(`Mission ${mission.id} has unknown source: ${id}`);
    }
    if (mission.sourceIds.length === 0) errors.push(`Mission ${mission.id} has no source`);
    for (const id of mission.organizationIds) {
      if (!ORGANIZATION_BY_ID.has(id)) errors.push(`Mission ${mission.id} references unknown organization: ${id}`);
    }
    if (mission.objectIds.length === 0) errors.push(`Mission ${mission.id} has no linked object`);
    for (const objectId of mission.objectIds) {
      const object = OBJECT_BY_ID.get(objectId);
      if (!object) {
        errors.push(`Mission ${mission.id} references unknown object: ${objectId}`);
      } else if (!object.missionIds.includes(mission.id)) {
        errors.push(`Object ${objectId} does not link back to mission ${mission.id}`);
      }
    }
    for (const dataset of mission.datasets ?? []) {
      if (!dataset.url.startsWith("https://")) errors.push(`Mission ${mission.id} has non-HTTPS dataset URL`);
    }
  }

  for (const component of AEROSPACE_COMPONENTS) {
    if (!COMPONENT_TYPES.includes(component.type)) {
      errors.push(`Component ${component.id} has invalid type: ${component.type}`);
    }
    if (!datePattern.test(component.lastUpdated)) errors.push(`Component ${component.id} has invalid lastUpdated`);
    for (const id of component.sourceIds) {
      if (!SOURCE_BY_ID.has(id)) errors.push(`Component ${component.id} has unknown source: ${id}`);
    }
    if (component.sourceIds.length === 0) errors.push(`Component ${component.id} has no source`);
    for (const id of component.manufacturerIds) {
      if (!ORGANIZATION_BY_ID.has(id)) errors.push(`Component ${component.id} references unknown organization: ${id}`);
    }
    if (component.usedOnObjectIds.length === 0) errors.push(`Component ${component.id} has no linked object`);
    for (const objectId of component.usedOnObjectIds) {
      if (!OBJECT_BY_ID.has(objectId)) {
        errors.push(`Component ${component.id} references unknown object: ${objectId}`);
      }
    }
  }

  return errors;
}
