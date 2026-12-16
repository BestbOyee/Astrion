import { describe, expect, it } from "vitest";
import {
  RESOURCE_CATEGORIES,
  RESOURCE_COUNT,
  RESOURCES_REVIEWED,
} from "@/content/resources";
import {
  SECTIONS,
  getAvailabilitySummary,
  getSectionById,
} from "@/content/sections";

const KNOWN_INTERNAL_ROUTES = new Set([
  "/explore",
  "/learn",
  "/learn/orbit-planes",
  "/learn/elliptical-orbits",
  "/experiment",
  "/experiment/orbital-mechanics",
  "/challenges",
  "/discover",
  "/resources",
]);

describe("Resources index", () => {
  it("contains four ordered categories of free, complete entries", () => {
    expect(RESOURCE_CATEGORIES.map((category) => category.id)).toEqual([
      "books",
      "courses",
      "references",
      "research",
    ]);
    expect(RESOURCE_CATEGORIES.map((category) => category.index)).toEqual([
      "01",
      "02",
      "03",
      "04",
    ]);
    expect(RESOURCES_REVIEWED.length).toBeGreaterThan(0);

    const categoryIds = RESOURCE_CATEGORIES.map((category) => category.id);
    expect(new Set(categoryIds).size).toBe(categoryIds.length);

    for (const category of RESOURCE_CATEGORIES) {
      expect(category.name.trim().length).toBeGreaterThan(0);
      expect(category.description.trim().length).toBeGreaterThan(30);
      expect(category.items.length).toBeGreaterThan(0);
    }

    const total = RESOURCE_CATEGORIES.reduce(
      (sum, category) => sum + category.items.length,
      0,
    );
    expect(RESOURCE_COUNT).toBe(total);
    expect(total).toBeGreaterThanOrEqual(12);
  });

  it("has unique ids and HTTPS URLs with no duplicate links", () => {
    const ids: string[] = [];
    const urls: string[] = [];

    for (const category of RESOURCE_CATEGORIES) {
      for (const item of category.items) {
        ids.push(item.id);
        urls.push(item.url);

        const parsed = new URL(item.url);
        expect(parsed.protocol).toBe("https:");
        expect(parsed.hostname.length).toBeGreaterThan(0);
        expect(parsed.hostname).not.toBe("localhost");
      }
    }

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("provides sources, access notes, topics, and valid related ASTRION links", () => {
    for (const category of RESOURCE_CATEGORIES) {
      for (const item of category.items) {
        expect(item.title.trim().length).toBeGreaterThan(0);
        expect(item.source.trim().length).toBeGreaterThan(0);
        expect(item.description.trim().length).toBeGreaterThan(60);
        expect(item.access.startsWith("Free")).toBe(true);
        expect(item.linkLabel.trim().length).toBeGreaterThan(0);
        expect(item.topics.length).toBeGreaterThanOrEqual(2);
        for (const topic of item.topics) {
          expect(topic.trim().length).toBeGreaterThan(0);
        }

        expect(item.related.length).toBeGreaterThan(0);
        for (const link of item.related) {
          expect(link.label.trim().length).toBeGreaterThan(0);
          expect(KNOWN_INTERNAL_ROUTES.has(link.href)).toBe(true);
        }
      }
    }
  });

  it("includes the providers and resource types named in the section summary", () => {
    const allItems = RESOURCE_CATEGORIES.flatMap((category) => category.items);
    const sources = allItems.map((item) => item.source).join(" ");
    expect(sources).toMatch(/NASA/);
    expect(sources).toMatch(/JPL/);
    expect(sources).toMatch(/MIT OpenCourseWare/);
    expect(sources).toMatch(/OpenStax/);
    expect(allItems.some((item) => item.url.includes("ntrs.nasa.gov"))).toBe(true);
    expect(
      allItems.some((item) => item.related.some((link) => link.href === "/experiment/orbital-mechanics")),
    ).toBe(true);
  });
});

describe("section availability with every section live", () => {
  it("marks Resources as live and every platform section as available", () => {
    expect(SECTIONS).toHaveLength(7);
    expect(SECTIONS.every((section) => section.status === "live")).toBe(true);
    expect(getSectionById("aerospace")?.status).toBe("live");
    expect(getSectionById("aerospace")?.href).toBe("/aerospace");
    expect(getSectionById("resources")?.status).toBe("live");
    expect(getSectionById("resources")?.href).toBe("/resources");
    expect(getSectionById("resources")?.index).toBe("07");
    expect(getSectionById("unknown")).toBeUndefined();
  });

  it("omits the planned-sections sentence when nothing is in development", () => {
    const summary = getAvailabilitySummary();
    expect(summary).toBe(
      "Explore, Learn, Experiment, Challenges, Discover, Aerospace, and Resources are available now.",
    );
    expect(summary).not.toMatch(/in development/i);
    expect(summary).not.toMatch(/0 sections/);
    expect(summary.endsWith("available now.")).toBe(true);
  });
});
