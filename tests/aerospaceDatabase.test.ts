import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  AEROSPACE_CATEGORIES,
  AEROSPACE_COMPONENTS,
  AEROSPACE_OBJECTS,
  CATEGORY_META,
  COMPONENT_TYPES,
  MISSION_CATEGORIES,
  MISSIONS,
  OBJECT_BY_ID,
  ORGANIZATIONS,
  SOURCES,
  getCategorySpecs,
  getComponentsForObject,
  getMissionsForObject,
  getObjectsForComponent,
  getRelatedObjects,
  getSources,
  getUnavailableFields,
  validateAerospaceData,
  type AerospaceObject,
} from "@/content/aerospace";
import {
  SEARCH_ENTRIES,
  getSearchSuggestions,
  searchAerospaceEntries,
} from "@/lib/aerospaceSearch";
import { ObjectProfile } from "@/components/aerospace/ObjectProfile";
import { SchematicDiagram } from "@/components/aerospace/SchematicDiagram";

vi.mock("next/link", async () => {
  const React = await import("react");
  return {
    default: ({
      href,
      children,
      ...props
    }: {
      href: string;
      children: React.ReactNode;
    }) => React.createElement("a", { href, ...props }, children),
  };
});

describe("aerospace database schema", () => {
  it("passes shared and category-specific validation with no errors", () => {
    expect(validateAerospaceData()).toEqual([]);
  });

  it("contains a substantial set of unique, sourced records across all categories", () => {
    expect(AEROSPACE_OBJECTS).toHaveLength(45);
    expect(MISSIONS).toHaveLength(35);
    expect(AEROSPACE_COMPONENTS).toHaveLength(22);
    expect(ORGANIZATIONS).toHaveLength(43);
    expect(SOURCES).toHaveLength(78);

    expect(new Set(AEROSPACE_OBJECTS.map((item) => item.id)).size).toBe(AEROSPACE_OBJECTS.length);
    expect(new Set(MISSIONS.map((item) => item.id)).size).toBe(MISSIONS.length);
    expect(new Set(AEROSPACE_COMPONENTS.map((item) => item.id)).size).toBe(
      AEROSPACE_COMPONENTS.length,
    );

    for (const category of AEROSPACE_CATEGORIES) {
      expect(CATEGORY_META[category].label.length).toBeGreaterThan(0);
      expect(AEROSPACE_OBJECTS.filter((item) => item.category === category).length).toBeGreaterThanOrEqual(5);
    }
    for (const category of MISSION_CATEGORIES) {
      expect(MISSIONS.filter((item) => item.category === category).length).toBeGreaterThan(0);
    }
    for (const type of COMPONENT_TYPES) {
      expect(AEROSPACE_COMPONENTS.filter((item) => item.type === type).length).toBeGreaterThan(0);
    }
  });

  it("keeps every record sourced, time-stamped, categorized and honest about gaps", () => {
    for (const object of AEROSPACE_OBJECTS) {
      expect(object.slug.trim().length).toBeGreaterThan(0);
      expect(object.purpose.trim().length).toBeGreaterThan(10);
      expect(object.description.trim().length).toBeGreaterThan(20);
      expect(object.statusDetail.trim().length).toBeGreaterThan(10);
      expect(object.sourceIds.length).toBeGreaterThan(0);
      expect(getSources(object.sourceIds).length).toBe(object.sourceIds.length);
      expect(object.engineeringSystems.length).toBeGreaterThan(0);
      expect(object.dataGaps.length).toBeGreaterThan(0);
      expect(object.lastUpdated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(getCategorySpecs(object).length).toBeGreaterThan(0);
      expect(Array.isArray(getUnavailableFields(object))).toBe(true);
    }

    for (const source of SOURCES) {
      expect(source.url.startsWith("https://")).toBe(true);
      expect(source.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(source.usage.trim().length).toBeGreaterThan(10);
    }
  });

  it("validates category-specific fields and missing metadata", () => {
    const a350 = OBJECT_BY_ID.get("airbus-a350-900") as AerospaceObject;
    expect(a350.category).toBe("aircraft");
    expect(a350.category === "aircraft" && a350.wingspan).toBeTruthy();
    expect(getUnavailableFields(a350)).toContain("Service ceiling");

    const orion = OBJECT_BY_ID.get("orion") as AerospaceObject;
    expect(orion.category).toBe("spacecraft");
    expect(orion.category === "spacecraft" && orion.crewCapacity).toBe("4");
    expect(getCategorySpecs(orion).some((spec) => spec.label === "Gross liftoff mass")).toBe(true);

    const falcon9 = OBJECT_BY_ID.get("falcon-9") as AerospaceObject;
    expect(falcon9.category).toBe("launch-vehicle");
    expect(falcon9.category === "launch-vehicle" && falcon9.stages).toBe(2);

    const iss = OBJECT_BY_ID.get("iss") as AerospaceObject;
    expect(iss.category === "station" && iss.pressurizedVolume).toBeTruthy();

    const perseverance = OBJECT_BY_ID.get("perseverance") as AerospaceObject;
    expect(perseverance.category === "planetary-system" && perseverance.instruments?.length).toBeGreaterThan(3);

    const tiangong = OBJECT_BY_ID.get("tiangong") as AerospaceObject;
    expect(tiangong.verification).toBe("partial");
    expect(tiangong.dataGaps.length).toBeGreaterThan(0);
  });

  it("connects objects, missions, components and organizations both ways", () => {
    for (const mission of MISSIONS) {
      for (const objectId of mission.objectIds) {
        const object = OBJECT_BY_ID.get(objectId);
        expect(object).toBeDefined();
        expect(object?.missionIds).toContain(mission.id);
      }
    }
    for (const object of AEROSPACE_OBJECTS) {
      for (const missionId of object.missionIds) {
        expect(MISSIONS.find((mission) => mission.id === missionId)?.objectIds).toContain(object.id);
      }
    }

    const slsComponents = getComponentsForObject("sls").map((component) => component.id);
    expect(slsComponents).toContain("rs-25");
    expect(slsComponents).toContain("rs-25-turbopump");

    const merlinObjects = getObjectsForComponent(
      AEROSPACE_COMPONENTS.find((component) => component.id === "merlin-1d")!,
    ).map((object) => object.id);
    expect(merlinObjects).toEqual(expect.arrayContaining(["falcon-9", "falcon-heavy"]));

    const perseveranceMissions = getMissionsForObject("perseverance").map((mission) => mission.id);
    expect(perseveranceMissions).toContain("mars-2020-perseverance");
    expect(perseveranceMissions).toContain("mars-2020-perseverance");

    for (const component of AEROSPACE_COMPONENTS) {
      expect(component.usedOnObjectIds.length).toBeGreaterThan(0);
      for (const objectId of component.usedOnObjectIds) {
        expect(OBJECT_BY_ID.has(objectId)).toBe(true);
      }
    }
  });

  it("returns related-object recommendations from shared missions, components and organizations", () => {
    const perseverance = OBJECT_BY_ID.get("perseverance")!;
    const related = getRelatedObjects(perseverance, 6).map((object) => object.id);
    expect(related).toContain("ingenuity");
    expect(related.length).toBeLessThanOrEqual(6);
    expect(related).not.toContain("perseverance");

    const sls = OBJECT_BY_ID.get("sls")!;
    expect(getRelatedObjects(sls, 6).map((object) => object.id)).toContain("space-shuttle");
  });

  it("handles missing external source references without throwing", () => {
    expect(getSources(["missing-source-id"])).toEqual([]);
    const valid = getSources(["nasa-orion-overview"]);
    expect(valid).toHaveLength(1);
    expect(valid[0].id).toBe("nasa-orion-overview");
    expect(getSources(["missing-source-id", "nasa-orion-overview"])).toHaveLength(1);
  });
});

describe("unified aerospace search and filtering", () => {
  it("builds a unique search index across all record kinds", () => {
    const ids = SEARCH_ENTRIES.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    const kinds = new Set(SEARCH_ENTRIES.map((entry) => entry.kind));
    expect(kinds).toEqual(new Set(["object", "mission", "component", "satellite", "organization"]));
    for (const entry of SEARCH_ENTRIES) {
      expect(entry.href.startsWith("/")).toBe(true);
      expect(entry.title.trim().length).toBeGreaterThan(0);
      expect(entry.description.trim().length).toBeGreaterThan(0);
    }
  });

  it("returns objects, missions and suggestions for a query", () => {
    const results = searchAerospaceEntries({ query: "Perseverance" });
    expect(results.some((entry) => entry.href === "/aerospace/objects/perseverance-rover")).toBe(true);
    expect(results.some((entry) => entry.href === "/aerospace/missions/mars-2020-perseverance")).toBe(true);

    const suggestions = getSearchSuggestions("falcon", 6);
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.length).toBeLessThanOrEqual(6);
    expect(suggestions.some((entry) => entry.title.includes("Falcon"))).toBe(true);
    expect(getSearchSuggestions("f", 6)).toEqual([]);
  });

  it("supports category, kind, status, era, manufacturer, operator, country and mission filters", () => {
    const launchVehicles = searchAerospaceEntries({ kind: "object", category: "launch-vehicle" });
    expect(launchVehicles).toHaveLength(AEROSPACE_OBJECTS.filter((item) => item.category === "launch-vehicle").length);
    expect(launchVehicles.every((entry) => entry.kind === "object" && entry.category === "launch-vehicle")).toBe(true);

    const operational = searchAerospaceEntries({ kind: "object", status: "operational" });
    expect(operational.length).toBeGreaterThan(0);
    expect(operational.every((entry) => entry.status === "operational")).toBe(true);
    expect(operational.some((entry) => entry.title === "Starship")).toBe(false);

    const historical = searchAerospaceEntries({ kind: "object", era: "historical" });
    expect(historical.some((entry) => entry.title === "Saturn V")).toBe(true);
    expect(historical.every((entry) => entry.era === "historical")).toBe(true);

    const planned = searchAerospaceEntries({ kind: "object", status: "planned" });
    expect(planned.map((entry) => entry.title)).toContain("Gateway");

    const spacex = searchAerospaceEntries({ manufacturer: "spacex" });
    expect(spacex.some((entry) => entry.title === "Falcon 9")).toBe(true);
    expect(spacex.some((entry) => entry.title === "Merlin 1D")).toBe(true);
    expect(spacex.every((entry) => entry.manufacturerIds.includes("spacex"))).toBe(true);

    const nasaOperated = searchAerospaceEntries({ kind: "object", operator: "nasa" });
    expect(nasaOperated.some((entry) => entry.title === "International Space Station")).toBe(true);
    expect(nasaOperated.every((entry) => entry.operatorIds.includes("nasa"))).toBe(true);

    const japan = searchAerospaceEntries({ country: "Japan" });
    expect(japan.some((entry) => entry.title === "Hayabusa2")).toBe(true);

    const mars = searchAerospaceEntries({ missionCategory: "mars-exploration" });
    expect(mars.some((entry) => entry.href === "/aerospace/objects/perseverance-rover")).toBe(true);
    expect(mars.some((entry) => entry.href === "/aerospace/missions/mars-2020-perseverance")).toBe(true);
    expect(mars.every((entry) => entry.missionCategories.includes("mars-exploration"))).toBe(true);
  });

  it("keeps existing Discover satellite profiles searchable without duplicating full object records", () => {
    const satelliteEntries = SEARCH_ENTRIES.filter((entry) => entry.kind === "satellite");
    expect(satelliteEntries).toHaveLength(5);
    const satelliteSourceIds = satelliteEntries.map((entry) => entry.sourceId);
    expect(satelliteSourceIds).not.toContain("iss");
    expect(satelliteSourceIds).not.toContain("hubble");
    expect(satelliteSourceIds).not.toContain("landsat-9");

    const sentinel = searchAerospaceEntries({ query: "Sentinel-2A" });
    expect(sentinel.some((entry) => entry.href === "/discover#mission-sentinel-2a")).toBe(true);

    const iss = searchAerospaceEntries({ query: "International Space Station" });
    expect(iss.some((entry) => entry.kind === "satellite" && entry.sourceId === "iss")).toBe(false);
    expect(iss.some((entry) => entry.href === "/aerospace/objects/international-space-station")).toBe(true);
  });

  it("sorts newest first using parsed dates when requested", () => {
    const newest = searchAerospaceEntries({ kind: "object", sort: "newest" });
    expect(newest.length).toBeGreaterThan(3);
    for (let index = 1; index < newest.length; index += 1) {
      expect(newest[index - 1].firstDate >= newest[index].firstDate).toBe(true);
    }
  });
});

describe("adaptive profile rendering", () => {
  it("renders the five profile sections and marks unavailable metadata", () => {
    const a350 = OBJECT_BY_ID.get("airbus-a350-900") as AerospaceObject;
    const html = renderToStaticMarkup(createElement(ObjectProfile, { object: a350 }));
    expect(html).toContain("Airbus A350-900");
    expect(html).toContain("Overview");
    expect(html).toContain("Technical Specifications");
    expect(html).toContain("Engineering Systems");
    expect(html).toContain("Mission History");
    expect(html).toContain("References");
    expect(html).toContain("No verified 3D model");
    expect(html).toContain("Not verified in cited sources");
    expect(html).toContain("Service ceiling");
    expect(html).toContain("Airbus A350-900 Entry into Service");
    expect(html).toContain("https://aircraft.airbus.com/en/aircraft/a350/a350-900");
  });

  it("renders planned and historical status separately for different objects", () => {
    const gateway = renderToStaticMarkup(
      createElement(ObjectProfile, { object: OBJECT_BY_ID.get("gateway") as AerospaceObject }),
    );
    expect(gateway).toContain("Planned");
    expect(gateway).toContain("pause Gateway in its current form");

    const saturn = renderToStaticMarkup(
      createElement(ObjectProfile, { object: OBJECT_BY_ID.get("saturn-v") as AerospaceObject }),
    );
    expect(saturn).toContain("Historical / inactive");
    expect(saturn).toContain("Saturn V");
  });

  it("renders a non-3D schematic fallback with selectable subsystem labels", () => {
    const orion = OBJECT_BY_ID.get("orion") as AerospaceObject;
    const html = renderToStaticMarkup(
      createElement(SchematicDiagram, {
        title: orion.name,
        categoryLabel: "Spacecraft",
        diagramKind: orion.diagramKind,
        systems: orion.engineeringSystems,
      }),
    );
    expect(html).toContain("No verified 3D model");
    expect(html).toContain("2D schematic");
    expect(html).toContain("Subsystem 1");
    expect(html).toContain("European Service Module");
    expect(html).toContain("simplified");
  });
});
