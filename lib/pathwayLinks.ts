import { EXPLORE_SATELLITES } from "@/content/exploreSatellites";
import {
  getPathwayById,
  getPathwayStep,
  type PathwayId,
} from "@/content/pathways";
import { GUIDED_EXPERIMENTS } from "@/content/orbitalLab";

function firstValue(value: string | string[] | null | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Add pathway context to an existing route while preserving its query string
 * and anchor. The layout banner uses these parameters to offer a return link.
 */
export function withPathwayContext(
  href: string,
  pathwayId: string,
  stepId?: string,
): string {
  const hashIndex = href.indexOf("#");
  const beforeHash = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
  const queryIndex = beforeHash.indexOf("?");
  const path = queryIndex >= 0 ? beforeHash.slice(0, queryIndex) : beforeHash;
  const existingQuery =
    queryIndex >= 0 ? beforeHash.slice(queryIndex + 1) : "";
  const params = new URLSearchParams(existingQuery);

  params.set("pathway", pathwayId);
  if (stepId) params.set("step", stepId);

  return `${path}?${params.toString()}${hash}`;
}

/** Validate the `?experiment=` deep link used by the orbital mechanics lab. */
export function resolveGuidedExperimentId(
  value: string | string[] | null | undefined,
): string | null {
  const id = firstValue(value);
  if (!id) return null;
  return GUIDED_EXPERIMENTS.some((experiment) => experiment.id === id)
    ? id
    : null;
}

/** Validate the `?satellite=` deep link used by Explore. */
export function resolveExploreSatelliteId(
  value: string | string[] | null | undefined,
): string | null {
  const id = firstValue(value);
  if (!id) return null;
  return EXPLORE_SATELLITES.some((satellite) => satellite.id === id)
    ? id
    : null;
}

export interface PathwayStepContext {
  pathwayId: PathwayId;
  stepId: string;
}

/** Validate `?pathway=<id>&step=<id>` before using pathway context. */
export function resolvePathwayStepContext(
  pathwayValue: string | string[] | null | undefined,
  stepValue: string | string[] | null | undefined,
): PathwayStepContext | null {
  const pathway = getPathwayById(firstValue(pathwayValue));
  const stepId = firstValue(stepValue);
  if (!pathway || !stepId) return null;
  const step = getPathwayStep(pathway.id, stepId);
  if (!step) return null;
  return { pathwayId: pathway.id, stepId: step.id };
}
