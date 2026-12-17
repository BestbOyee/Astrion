import {
  PRIMARY_SECTIONS,
  type PrimarySectionId,
} from "./navigation";

export type JourneyStepId = PrimarySectionId;

export interface JourneyStep {
  id: JourneyStepId;
  /** Two-digit order shown on the homepage path and the in-page journey bar. */
  index: string;
  /** Short step name used in navigation. */
  verb: string;
  title: string;
  /** One-line summary for compact navigation. */
  short: string;
  description: string;
  href: string;
  action: string;
}

/**
 * The recommended three-step path shown at the bottom of the core pages.
 * Each step matches one primary destination and uses an existing route.
 */
export const JOURNEY_STEPS: readonly JourneyStep[] = PRIMARY_SECTIONS.map(
  (section) => ({
    id: section.id,
    index: section.index,
    verb: section.name,
    title: section.summary,
    short: section.shortLabel,
    description: section.summary,
    href: section.href,
    action: section.actionLabel,
  }),
);

export function getJourneyStep(id: JourneyStepId): JourneyStep {
  const step = JOURNEY_STEPS.find((item) => item.id === id);
  if (!step) throw new Error(`Unknown journey step: ${id}`);
  return step;
}
