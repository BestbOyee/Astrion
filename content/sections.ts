export type SectionId =
  | "explore"
  | "learn"
  | "experiment"
  | "challenges"
  | "discover"
  | "resources";

export type SectionStatus = "live" | "planned";

export interface PlatformSection {
  id: SectionId;
  /** Two-digit order shown in navigation and page headers. */
  index: string;
  name: string;
  href: `/${SectionId}`;
  status: SectionStatus;
  summary: string;
  /** What the section contains or is intended to contain (shown on planned pages). */
  capabilities: readonly string[];
}

export const SECTIONS: readonly PlatformSection[] = [
  {
    id: "explore",
    index: "01",
    name: "Explore",
    href: "/explore",
    status: "live",
    summary:
      "Interactive 3D views of spacecraft, orbits, and planetary environments.",
    capabilities: [
      "Earth orbit viewport with the ASTRION-1 reference satellite",
      "Selectable spacecraft and subsystem information",
      "Planetary and mission environments in later milestones",
    ],
  },
  {
    id: "learn",
    index: "02",
    name: "Learn",
    href: "/learn",
    status: "live",
    summary:
      "Structured interactive lessons that connect engineering theory to visual systems.",
    capabilities: [
      "Lesson 01: How a circular orbit works, with an interactive altitude example and knowledge check",
      "Lesson 02: Orbit planes, inclination, and ground tracks, with an interactive ground-track map and knowledge check",
      "Worked feedback on every knowledge-check answer",
      "Lesson 03 on elliptical orbits and additional learning paths in development",
    ],
  },
  {
    id: "experiment",
    index: "03",
    name: "Experiment",
    href: "/experiment",
    status: "live",
    summary:
      "Virtual laboratories where you change physical parameters and observe the calculated result.",
    capabilities: [
      "Circular orbit lab with validated altitude, inclination, and RAAN inputs",
      "Live orbital schematic and scientific graphs of period, speed, and latitude",
      "Ground-track map and side-by-side comparison with LEO, MEO, and geostationary presets",
      "Saved experiment notes in a later milestone",
    ],
  },
  {
    id: "challenges",
    index: "04",
    name: "Challenges",
    href: "/challenges",
    status: "live",
    summary:
      "Design problems with mission constraints and clear engineering requirements.",
    capabilities: [
      "Challenge 01: Design a polar climate observer",
      "Live requirement checks with calculated margins and an example solution",
      "More design briefs and saved design reviews in development",
    ],
  },
  {
    id: "discover",
    index: "05",
    name: "Discover",
    href: "/discover",
    status: "planned",
    summary:
      "Real aerospace missions and public scientific datasets from reputable sources.",
    capabilities: [
      "Mission profiles and spacecraft records",
      "Curated NASA and partner datasets",
      "Guided dataset explorations",
    ],
  },
  {
    id: "resources",
    index: "06",
    name: "Resources",
    href: "/resources",
    status: "planned",
    summary:
      "Free textbooks, research papers, course notes, and engineering references in one index.",
    capabilities: [
      "Open textbooks and university lecture notes",
      "Research papers and technical reports",
      "Engineering reference tables and tools",
    ],
  },
] as const;

export function getSectionById(id: string): PlatformSection | undefined {
  return SECTIONS.find((section) => section.id === id);
}

function formatNameList(names: readonly string[]): string {
  if (names.length <= 1) return names.join("");
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

/**
 * One sentence shared by navigation, homepage, and planned pages so status
 * copy stays in sync when a section moves from planned to live.
 */
export function getAvailabilitySummary(): string {
  const liveNames = SECTIONS.filter((section) => section.status === "live").map(
    (section) => section.name,
  );
  const plannedCount = SECTIONS.length - liveNames.length;
  const liveVerb = liveNames.length === 1 ? "is" : "are";
  const plannedNoun = plannedCount === 1 ? "section is" : "sections are";
  return `${formatNameList(liveNames)} ${liveVerb} available now. ${plannedCount} ${plannedNoun} in development.`;
}

/**
 * Fetch a section that must still be a planned placeholder route. Throws at
 * build time if the section data and the explicit route fall out of sync.
 */
export function requirePlannedSection(id: SectionId): PlatformSection {
  const section = getSectionById(id);
  if (!section || section.status !== "planned") {
    throw new Error(`Missing planned section definition for /${id}.`);
  }
  return section;
}
