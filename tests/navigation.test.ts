import { describe, expect, it } from "vitest";
import { JOURNEY_STEPS } from "@/content/journey";
import {
  PRIMARY_SECTIONS,
  getPrimarySectionForPath,
  getSecondaryTools,
  isToolActive,
} from "@/content/navigation";
import { SECTIONS } from "@/content/sections";

describe("primary navigation groups", () => {
  it("has three primary destinations that cover every existing section", () => {
    expect(PRIMARY_SECTIONS.map((section) => section.id)).toEqual([
      "explore",
      "experiment",
      "learn",
    ]);

    const toolHrefs = new Set(
      PRIMARY_SECTIONS.flatMap((section) =>
        section.tools.map((tool) => tool.href),
      ),
    );
    for (const section of SECTIONS) {
      expect(toolHrefs.has(section.href)).toBe(true);
    }
  });

  it("maps specialist routes to the correct primary destination", () => {
    expect(getPrimarySectionForPath("/explore")?.id).toBe("explore");
    expect(getPrimarySectionForPath("/discover")?.id).toBe("explore");
    expect(getPrimarySectionForPath("/aerospace/search")?.id).toBe("explore");
    expect(getPrimarySectionForPath("/resources")?.id).toBe("explore");
    expect(getPrimarySectionForPath("/experiment")?.id).toBe("experiment");
    expect(getPrimarySectionForPath("/experiment/orbital-mechanics")?.id).toBe(
      "experiment",
    );
    expect(getPrimarySectionForPath("/learn")?.id).toBe("learn");
    expect(getPrimarySectionForPath("/learn/orbit-planes")?.id).toBe("learn");
    expect(getPrimarySectionForPath("/challenges")?.id).toBe("learn");
    expect(getPrimarySectionForPath("/")).toBeUndefined();
  });

  it("marks only the matching tool page as active", () => {
    expect(isToolActive("/experiment", "/experiment")).toBe(true);
    expect(isToolActive("/experiment/orbital-mechanics", "/experiment")).toBe(
      false,
    );
    expect(isToolActive("/learn/orbit-planes", "/learn")).toBe(true);
    expect(isToolActive("/learn/pathways", "/learn")).toBe(false);
    expect(isToolActive("/learn/pathways/designing-an-orbit", "/learn")).toBe(
      false,
    );
    expect(isToolActive("/learn/pathways", "/learn/pathways")).toBe(true);
    expect(
      isToolActive("/learn/pathways/designing-an-orbit", "/learn/pathways"),
    ).toBe(true);
    expect(isToolActive("/learn/orbit-planes", "/learn/pathways")).toBe(
      false,
    );
    expect(isToolActive("/aerospace/objects/iss", "/aerospace")).toBe(true);
    expect(
      isToolActive(
        "/experiment/orbital-mechanics",
        "/experiment/orbital-mechanics#lab-experiments-heading",
      ),
    ).toBe(false);
  });

  it("builds the three-step path from the primary destinations", () => {
    expect(JOURNEY_STEPS.map((step) => step.id)).toEqual([
      "explore",
      "experiment",
      "learn",
    ]);
  });

  it("lists specialist tools without repeating the main group link", () => {
    for (const section of PRIMARY_SECTIONS) {
      const secondaryTools = getSecondaryTools(section);
      expect(secondaryTools.some((tool) => tool.href === section.href)).toBe(
        false,
      );
      expect(secondaryTools.length).toBe(section.tools.length - 1);
    }
  });
});
