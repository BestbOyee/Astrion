export interface TourStop {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly linkLabel: string;
}

/**
 * Lightweight optional route for a first visit or a live demonstration.
 * Every stop is an existing route backed by calculated, interactive content.
 */
export const FIRST_VISIT_TOUR: readonly TourStop[] = [
  {
    id: "explore",
    index: "01",
    title: "Explore Earth orbit",
    description:
      "Rotate the 3D Earth, select a spacecraft, and read its calculated orbit. A 2D schematic is available on every device.",
    href: "/explore",
    linkLabel: "Open Explore",
  },
  {
    id: "experiment",
    index: "02",
    title: "Run an orbit experiment",
    description:
      "Change altitude, eccentricity, or the central body and watch the orbit, numbers, and graphs recalculate together.",
    href: "/experiment/orbital-mechanics",
    linkLabel: "Open the orbital mechanics lab",
  },
  {
    id: "pathway",
    index: "03",
    title: "Follow a guided pathway",
    description:
      "Connect a lesson, a simulation, and a real mission in the five-step Understanding Orbital Mechanics pathway.",
    href: "/learn/pathways/understanding-orbital-mechanics",
    linkLabel: "Open the pathway",
  },
  {
    id: "challenge",
    index: "04",
    title: "Solve an engineering brief",
    description:
      "Tune a polar-observing orbit until it meets four mission requirements with calculated margins.",
    href: "/challenges",
    linkLabel: "Open the challenge",
  },
] as const;
