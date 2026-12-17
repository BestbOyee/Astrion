export type JourneyStepId = "explore" | "discover" | "experiment" | "understand";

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
 * The recommended learning loop shown on the homepage and at the bottom of
 * the four core pages. Every href is an existing, live route.
 */
export const JOURNEY_STEPS: readonly JourneyStep[] = [
  {
    id: "explore",
    index: "01",
    verb: "Explore",
    title: "Start with Earth orbit",
    short: "3D Earth and model-calculated orbits",
    description:
      "Open a 3D Earth, select the reference satellite or a real spacecraft, and watch its simulated position update from a documented orbit model.",
    href: "/explore",
    action: "Open Explore",
  },
  {
    id: "discover",
    index: "02",
    verb: "Discover",
    title: "Study real missions",
    short: "Sourced mission profiles and data",
    description:
      "Compare published orbit data for eight real missions with values from the model, and follow curated links to public NASA datasets.",
    href: "/discover",
    action: "Open Discover",
  },
  {
    id: "experiment",
    index: "03",
    verb: "Experiment",
    title: "Change the physics",
    short: "Interactive orbital mechanics lab",
    description:
      "Change altitude, velocity, eccentricity, or the central body. Trajectories, results, graphs, and transfer plans recalculate from one SI engine.",
    href: "/experiment/orbital-mechanics",
    action: "Open the lab",
  },
  {
    id: "understand",
    index: "04",
    verb: "Understand",
    title: "See why it happens",
    short: "Lessons and worked explanations",
    description:
      "Short interactive lessons and worked explanations connect each control to the equations behind it, with knowledge checks along the way.",
    href: "/learn",
    action: "Open Learn",
  },
] as const;

export function getJourneyStep(id: JourneyStepId): JourneyStep {
  const step = JOURNEY_STEPS.find((item) => item.id === id);
  if (!step) throw new Error(`Unknown journey step: ${id}`);
  return step;
}
