import {
  PATHWAYS,
  getPathwayById,
  getPathwayStep,
  type Pathway,
  type PathwayId,
  type PathwayStep,
} from "@/content/pathways";

/**
 * Account-free pathway progress stored in the browser. Completed step ids are
 * kept per pathway; unknown pathways and steps are dropped when reading data.
 */
export const PATHWAY_PROGRESS_STORAGE_KEY = "astrion:pathways:progress:v1";

export type PathwayProgress = Partial<Record<PathwayId, readonly string[]>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeProgress(value: unknown): PathwayProgress {
  if (!isRecord(value)) return {};
  const clean: Partial<Record<PathwayId, readonly string[]>> = {};

  for (const pathway of PATHWAYS) {
    const rawSteps = value[pathway.id];
    if (!Array.isArray(rawSteps)) continue;

    const validStepIds = new Set(pathway.steps.map((step) => step.id));
    const seen = new Set<string>();
    const stepIds: string[] = [];

    for (const rawStep of rawSteps) {
      if (
        typeof rawStep !== "string" ||
        !validStepIds.has(rawStep) ||
        seen.has(rawStep)
      ) {
        continue;
      }
      seen.add(rawStep);
      stepIds.push(rawStep);
    }

    if (stepIds.length > 0) clean[pathway.id] = stepIds;
  }

  return clean;
}

/** Parse and validate JSON read from local storage. Invalid data is ignored. */
export function parsePathwayProgress(raw: string | null): PathwayProgress {
  if (!raw) return {};
  try {
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return {};
  }
}

/**
 * Parse a downloaded progress backup. Returns null when the text is not a
 * valid JSON object or contains only unknown keys.
 */
export function parsePathwayBackup(raw: string): PathwayProgress | null {
  if (!raw.trim()) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return null;
    const keys = Object.keys(value);
    if (
      keys.length > 0 &&
      !keys.some((key) => PATHWAYS.some((pathway) => pathway.id === key))
    ) {
      return null;
    }
    return sanitizeProgress(value);
  } catch {
    return null;
  }
}

/** Merge another valid progress set into the current one without losing steps. */
export function mergePathwayProgress(
  current: PathwayProgress,
  incoming: PathwayProgress,
): PathwayProgress {
  const cleanCurrent = sanitizeProgress(current);
  const cleanIncoming = sanitizeProgress(incoming);
  const merged: PathwayProgress = {};

  for (const pathway of PATHWAYS) {
    const completed = new Set([
      ...getCompletedStepIds(cleanCurrent, pathway.id),
      ...getCompletedStepIds(cleanIncoming, pathway.id),
    ]);
    const ordered = pathway.steps
      .map((step) => step.id)
      .filter((stepId) => completed.has(stepId));
    if (ordered.length > 0) merged[pathway.id] = ordered;
  }

  return merged;
}

export function serializePathwayProgress(progress: PathwayProgress): string {
  return JSON.stringify(sanitizeProgress(progress));
}

export function getCompletedStepIds(
  progress: PathwayProgress,
  pathwayId: PathwayId,
): readonly string[] {
  return progress[pathwayId] ?? [];
}

export function isStepCompleted(
  progress: PathwayProgress,
  pathwayId: PathwayId,
  stepId: string,
): boolean {
  return getCompletedStepIds(progress, pathwayId).includes(stepId);
}

export function countCompletedSteps(
  progress: PathwayProgress,
  pathway: Pathway,
): number {
  const completed = new Set(getCompletedStepIds(progress, pathway.id));
  return pathway.steps.filter((step) => completed.has(step.id)).length;
}

export function isPathwayComplete(
  progress: PathwayProgress,
  pathway: Pathway,
): boolean {
  return countCompletedSteps(progress, pathway) === pathway.steps.length;
}

export function getNextIncompleteStep(
  progress: PathwayProgress,
  pathway: Pathway,
): PathwayStep | undefined {
  const completed = new Set(getCompletedStepIds(progress, pathway.id));
  return pathway.steps.find((step) => !completed.has(step.id));
}

/** Mark one valid pathway step complete or incomplete. */
export function setPathwayStepCompletion(
  progress: PathwayProgress,
  pathwayId: PathwayId,
  stepId: string,
  completed: boolean,
): PathwayProgress {
  const pathway = getPathwayById(pathwayId);
  if (!pathway || !getPathwayStep(pathwayId, stepId)) return progress;

  const current = new Set(getCompletedStepIds(progress, pathwayId));
  if (completed) current.add(stepId);
  else current.delete(stepId);

  const ordered = pathway.steps
    .map((step) => step.id)
    .filter((id) => current.has(id));

  const next: Partial<Record<PathwayId, readonly string[]>> = { ...progress };
  if (ordered.length > 0) next[pathwayId] = ordered;
  else delete next[pathwayId];

  return next;
}

/** Clear one pathway's completed steps. */
export function resetPathwayProgress(
  progress: PathwayProgress,
  pathwayId: PathwayId,
): PathwayProgress {
  if (!getPathwayById(pathwayId)) return progress;
  const next: Partial<Record<PathwayId, readonly string[]>> = { ...progress };
  delete next[pathwayId];
  return next;
}
