import { describe, expect, it } from "vitest";
import { EXPLORE_SATELLITES } from "@/content/exploreSatellites";
import { ORBITAL_MECHANICS_PATH } from "@/content/lessons";
import { MISSION_PROFILES } from "@/content/missions";
import { GUIDED_EXPERIMENTS } from "@/content/orbitalLab";
import {
  PATHWAYS,
  getPathwayById,
  getPathwayBySlug,
  getPathwayForGuidedExperiment,
  getPathwayForLesson,
  getSatelliteLearningInfo,
} from "@/content/pathways";
import {
  resolveExploreSatelliteId,
  resolveGuidedExperimentId,
  resolvePathwayStepContext,
  withPathwayContext,
} from "@/lib/pathwayLinks";
import {
  PATHWAY_PROGRESS_STORAGE_KEY,
  countCompletedSteps,
  getCompletedStepIds,
  getNextIncompleteStep,
  isPathwayComplete,
  mergePathwayProgress,
  parsePathwayBackup,
  parsePathwayProgress,
  resetPathwayProgress,
  serializePathwayProgress,
  setPathwayStepCompletion,
  type PathwayProgress,
} from "@/lib/pathwayProgress";

const EXISTING_ROUTE_PATHS = new Set([
  "/learn",
  "/learn/orbit-planes",
  "/learn/elliptical-orbits",
  "/experiment",
  "/experiment/orbital-mechanics",
  "/explore",
  "/discover",
  "/challenges",
  "/learn/pathways",
]);

function routePath(href: string): string {
  return href.split(/[?#]/)[0];
}

function queryParams(href: string): URLSearchParams {
  const beforeHash = href.split("#")[0];
  const query = beforeHash.includes("?") ? beforeHash.split("?")[1] : "";
  return new URLSearchParams(query);
}

describe("guided pathways content", () => {
  it("defines the three requested pathways with five ordered steps each", () => {
    expect(PATHWAYS.map((pathway) => pathway.id)).toEqual([
      "understanding-orbital-mechanics",
      "designing-an-orbit",
      "elliptical-orbits-and-energy",
    ]);
    expect(PATHWAYS.map((pathway) => pathway.title)).toEqual([
      "Understanding Orbital Mechanics",
      "Designing an Orbit",
      "Elliptical Orbits and Energy",
    ]);

    for (const pathway of PATHWAYS) {
      expect(pathway.slug).toBe(pathway.id);
      expect(getPathwayBySlug(pathway.slug)?.id).toBe(pathway.id);
      expect(pathway.steps).toHaveLength(5);
      expect(pathway.steps.at(-1)?.kind).toBe("apply");
      expect(pathway.objectives.length).toBeGreaterThanOrEqual(3);
      expect(pathway.estimatedMinutes).toBeGreaterThan(0);
      expect(pathway.modelNote.length).toBeGreaterThan(40);
      expect(new Set(pathway.steps.map((step) => step.id)).size).toBe(5);
      expect(
        pathway.steps.reduce((total, step) => total + step.durationMinutes, 0),
      ).toBe(pathway.estimatedMinutes);
    }
  });

  it("links every step to an existing ASTRION feature with valid query values", () => {
    const experimentIds = new Set(GUIDED_EXPERIMENTS.map((item) => item.id));
    const missionIds = new Set(MISSION_PROFILES.map((item) => item.id));
    const satelliteIds = new Set(EXPLORE_SATELLITES.map((item) => item.id));

    for (const pathway of PATHWAYS) {
      for (const step of pathway.steps) {
        const href = step.href;
        expect(EXISTING_ROUTE_PATHS.has(routePath(href))).toBe(true);
        expect(href.startsWith("/")).toBe(true);
        expect(step.title.length).toBeGreaterThan(5);
        expect(step.task.length).toBeGreaterThan(30);
        expect(step.investigate.length).toBeGreaterThan(20);
        expect(step.why.length).toBeGreaterThan(30);
        expect(step.actionLabel.length).toBeGreaterThan(3);

        const params = queryParams(href);
        const experimentId = params.get("experiment");
        if (experimentId) {
          expect(experimentIds.has(experimentId)).toBe(true);
          expect(routePath(href)).toBe("/experiment/orbital-mechanics");
        }
        const missionId = params.get("mission");
        if (missionId) {
          expect(missionIds.has(missionId)).toBe(true);
          expect(routePath(href)).toBe("/experiment");
        }
        const satelliteId = params.get("satellite");
        if (satelliteId) {
          expect(satelliteIds.has(satelliteId)).toBe(true);
          expect(routePath(href)).toBe("/explore");
        }

        for (const link of step.secondaryLinks ?? []) {
          expect(EXISTING_ROUTE_PATHS.has(routePath(link.href))).toBe(true);
        }
      }
    }
  });

  it("maps each lesson to its pathway and starts that pathway with the lesson", () => {
    for (const lesson of ORBITAL_MECHANICS_PATH) {
      expect(lesson.href).toBeDefined();
      const pathway = getPathwayForLesson(lesson.id);
      expect(pathway).toBeDefined();
      expect(pathway?.steps[0].kind).toBe("learn");
      expect(pathway?.steps[0].href).toBe(lesson.href);
    }
    expect(getPathwayForLesson("unknown")).toBeUndefined();
  });

  it("connects satellites and guided experiments to relevant pathways", () => {
    expect(getSatelliteLearningInfo(51.6)).toMatchObject({
      pathwayId: "understanding-orbital-mechanics",
      lessonHref: "/learn",
    });
    expect(getSatelliteLearningInfo(98.2)).toMatchObject({
      pathwayId: "designing-an-orbit",
      lessonHref: "/learn/orbit-planes",
    });

    expect(getPathwayForGuidedExperiment("altitude-period")).toEqual({
      pathwayId: "understanding-orbital-mechanics",
      stepId: "guided-experiment",
    });
    expect(getPathwayForGuidedExperiment("velocity-shape")).toEqual({
      pathwayId: "elliptical-orbits-and-energy",
      stepId: "velocity-shape",
    });
    expect(getPathwayForGuidedExperiment("eccentricity-apsides")).toEqual({
      pathwayId: "elliptical-orbits-and-energy",
      stepId: "eccentricity-apsides",
    });
    expect(getPathwayForGuidedExperiment("central-body")).toBeUndefined();

    for (const experiment of GUIDED_EXPERIMENTS) {
      const connection = getPathwayForGuidedExperiment(experiment.id);
      if (!connection) continue;
      expect(getPathwayById(connection.pathwayId)).toBeDefined();
      if (connection.stepId) {
        expect(
          getPathwayById(connection.pathwayId)?.steps.some(
            (step) => step.id === connection.stepId,
          ),
        ).toBe(true);
      }
    }
  });

  it("returns an unexplained choice and concise physics in every application", () => {
    const applications = PATHWAYS.flatMap((pathway) =>
      pathway.steps.filter((step) => step.kind === "apply"),
    );
    expect(applications).toHaveLength(3);
    for (const step of applications) {
      expect(step.why).toMatch(/[=√μ]/);
      for (const question of step.questions ?? []) {
        expect(question.options.length).toBeGreaterThanOrEqual(3);
        expect(question.correctIndex).toBeGreaterThanOrEqual(0);
        expect(question.correctIndex).toBeLessThan(question.options.length);
        expect(question.explanation.length).toBeGreaterThan(40);
      }
    }
    const challengeStep = getPathwayById("designing-an-orbit")?.steps.at(-1);
    expect(challengeStep?.href).toBe("/challenges");
  });
});

describe("pathway deep links", () => {
  it("adds pathway context without losing existing query parameters or anchors", () => {
    expect(
      withPathwayContext(
        "/experiment?mission=landsat-9#ground-track-heading",
        "designing-an-orbit",
        "circular-lab",
      ),
    ).toBe(
      "/experiment?mission=landsat-9&pathway=designing-an-orbit&step=circular-lab#ground-track-heading",
    );
    expect(
      withPathwayContext(
        "/learn/elliptical-orbits",
        "elliptical-orbits-and-energy",
        "lesson",
      ),
    ).toBe(
      "/learn/elliptical-orbits?pathway=elliptical-orbits-and-energy&step=lesson",
    );
  });

  it("validates experiment and satellite query values", () => {
    expect(resolveGuidedExperimentId("altitude-period")).toBe("altitude-period");
    expect(resolveGuidedExperimentId(["velocity-shape"])).toBe("velocity-shape");
    expect(resolveGuidedExperimentId("unknown")).toBeNull();
    expect(resolveGuidedExperimentId("")).toBeNull();
    expect(resolveGuidedExperimentId(undefined)).toBeNull();

    expect(resolveExploreSatelliteId("landsat-9")).toBe("landsat-9");
    expect(resolveExploreSatelliteId(["astrion-1"])).toBe("astrion-1");
    expect(resolveExploreSatelliteId("not-a-satellite")).toBeNull();
    expect(resolveExploreSatelliteId(null)).toBeNull();

    expect(
      resolvePathwayStepContext("designing-an-orbit", "apply"),
    ).toEqual({ pathwayId: "designing-an-orbit", stepId: "apply" });
    expect(
      resolvePathwayStepContext(["designing-an-orbit"], "not-a-step"),
    ).toBeNull();
    expect(resolvePathwayStepContext("not-a-pathway", "apply")).toBeNull();
    expect(resolvePathwayStepContext("designing-an-orbit", null)).toBeNull();
  });
});

describe("pathway progress helpers", () => {
  const pathway = PATHWAYS[0];
  const stepIds = pathway.steps.map((step) => step.id);

  it("parses valid storage and drops unknown or duplicate steps", () => {
    expect(parsePathwayProgress(null)).toEqual({});
    expect(parsePathwayProgress("not json")).toEqual({});
    expect(
      parsePathwayProgress(
        JSON.stringify({
          [pathway.id]: [stepIds[0], stepIds[0], "not-a-step", 42],
          "not-a-pathway": ["lesson"],
        }),
      ),
    ).toEqual({ [pathway.id]: [stepIds[0]] });
  });

  it("toggles completion and keeps the pathway step order", () => {
    const first = setPathwayStepCompletion({}, pathway.id, stepIds[2], true);
    const second = setPathwayStepCompletion(first, pathway.id, stepIds[0], true);
    expect(getCompletedStepIds(second, pathway.id)).toEqual([
      stepIds[0],
      stepIds[2],
    ]);
    expect(countCompletedSteps(second, pathway)).toBe(2);
    expect(getNextIncompleteStep(second, pathway)?.id).toBe(stepIds[1]);
    expect(isPathwayComplete(second, pathway)).toBe(false);

    const removed = setPathwayStepCompletion(
      second,
      pathway.id,
      stepIds[0],
      false,
    );
    expect(getCompletedStepIds(removed, pathway.id)).toEqual([stepIds[2]]);
    expect(
      setPathwayStepCompletion(removed, pathway.id, "bad-step", true),
    ).toBe(removed);
  });

  it("serializes, resets, and detects a complete pathway", () => {
    let progress: PathwayProgress = {};
    for (const stepId of stepIds) {
      progress = setPathwayStepCompletion(progress, pathway.id, stepId, true);
    }
    expect(isPathwayComplete(progress, pathway)).toBe(true);
    expect(getNextIncompleteStep(progress, pathway)).toBeUndefined();
    expect(progress[pathway.id]).toHaveLength(5);

    const serialized = serializePathwayProgress(progress);
    expect(parsePathwayProgress(serialized)).toEqual(progress);

    const reset = resetPathwayProgress(progress, pathway.id);
    expect(reset).toEqual({});
    expect(countCompletedSteps(reset, pathway)).toBe(0);
    expect(PATHWAY_PROGRESS_STORAGE_KEY).toBe(
      "astrion:pathways:progress:v1",
    );
  });

  it("parses backups, rejects invalid files, and merges progress safely", () => {
    const otherPathway = PATHWAYS[1];
    const backup = {
      [pathway.id]: [stepIds[2], "unknown-step"],
      [otherPathway.id]: ["apply"],
    };

    expect(parsePathwayBackup(JSON.stringify(backup))).toEqual({
      [pathway.id]: [stepIds[2]],
      [otherPathway.id]: ["apply"],
    });
    expect(parsePathwayBackup("")).toBeNull();
    expect(parsePathwayBackup("not json")).toBeNull();
    expect(parsePathwayBackup("[]")).toBeNull();
    expect(parsePathwayBackup('{"unknown":["lesson"]}')).toBeNull();

    const current = setPathwayStepCompletion(
      {},
      pathway.id,
      stepIds[0],
      true,
    );
    const merged = mergePathwayProgress(
      current,
      parsePathwayBackup(JSON.stringify(backup)) ?? {},
    );
    expect(getCompletedStepIds(merged, pathway.id)).toEqual([
      stepIds[0],
      stepIds[2],
    ]);
    expect(getCompletedStepIds(merged, otherPathway.id)).toEqual(["apply"]);
    expect(countCompletedSteps(merged, pathway)).toBe(2);
  });
});
