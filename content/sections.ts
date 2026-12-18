export type SectionId =
  | "explore"
  | "learn"
  | "experiment"
  | "challenges"
  | "discover"
  | "aerospace"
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
  /** What the section contains. */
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
      "Earth orbit viewport with the ASTRION-1 reference satellite and four real spacecraft on model orbits",
      "Selectable spacecraft with calculated state and links to Discover profiles and labs",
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
      "Lesson 03: Elliptical orbits and energy, with an interactive ellipse, calculated energy comparison, and knowledge check",
      "Guided pathways connect each lesson to labs, Explore or Discover, and an engineering question or challenge",
      "Worked feedback on every knowledge-check answer and local pathway progress tracking",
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
      "Calculated orbital schematic and scientific graphs of period, speed, and latitude",
      "Ground-track map and side-by-side comparison with LEO, MEO, and geostationary presets",
      "Elliptical extension: raise the apogee from the 420 km circular orbit and see calculated two-burn estimates",
      "Orbital mechanics lab: circular and elliptical orbits around Earth, the Moon, and Mars with Keplerian propagation, calculated results, scientific graphs, and five guided experiments",
      "Transfer and plane-change planner with a 2D/3D overlay and saved investigations stored in this browser",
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
      "Requirement checks with calculated margins and an example solution",
      "More design briefs and saved design reviews in development",
    ],
  },
  {
    id: "discover",
    index: "05",
    name: "Discover",
    href: "/discover",
    status: "live",
    summary:
      "Real aerospace mission profiles and links to public scientific datasets from reputable sources.",
    capabilities: [
      "Eight sourced mission profiles across low, medium, and geostationary orbit",
      "Filterable comparison of published orbit parameters with values from the circular model, with links that load a profile into the labs",
      "Curated links to public NASA datasets and archives that open on external sites",
    ],
  },
  {
    id: "aerospace",
    index: "06",
    name: "Aerospace",
    href: "/aerospace",
    status: "live",
    summary:
      "Connected aerospace database of spacecraft, launch vehicles, aircraft, stations, planetary systems, missions, components and organizations.",
    capabilities: [
      "Five category-specific object catalogs with sourced specifications and data-gap notes",
      "Mission, component and organization databases linked to each object",
      "Unified search with suggestions, filters, related objects and adaptive profiles",
      "Interactive 2D schematic explorer with keyboard, touch and non-3D access",
      "Existing Discover orbital profiles remain available from the Satellites page",
    ],
  },
  {
    id: "resources",
    index: "07",
    name: "Resources",
    href: "/resources",
    status: "live",
    summary:
      "Curated free textbooks, course notes, NASA reference data, and technical reports linked to lessons and labs.",
    capabilities: [
      "Open textbooks and free university lecture notes on orbital mechanics",
      "NASA and JPL reference data, ephemeris tools, and technical report archives",
      "Access notes and related ASTRION lesson and lab links on every entry",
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
 * One sentence that summarizes availability of the seven underlying section
 * pages. The visible primary navigation groups these pages into three
 * destinations defined in `content/navigation.ts`. When every section is
 * live, the planned-sections sentence is omitted instead of reporting
 * "0 sections are in development."
 */
export function getAvailabilitySummary(): string {
  const liveNames = SECTIONS.filter((section) => section.status === "live").map(
    (section) => section.name,
  );
  const plannedCount = SECTIONS.length - liveNames.length;
  const liveVerb = liveNames.length === 1 ? "is" : "are";
  const liveSummary = `${formatNameList(liveNames)} ${liveVerb} available now.`;
  if (plannedCount === 0) return liveSummary;

  const plannedNoun = plannedCount === 1 ? "section is" : "sections are";
  return `${liveSummary} ${plannedCount} ${plannedNoun} in development.`;
}
