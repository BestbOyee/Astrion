export type PrimarySectionId = "explore" | "experiment" | "learn";

export interface NavTool {
  label: string;
  href: string;
  /** One-line hint shown in the mobile menu. */
  description: string;
}

export interface PrimarySection {
  id: PrimarySectionId;
  /** Two-digit order used on the homepage and guided links. */
  index: string;
  name: string;
  /** Main entry point for the group. */
  href: string;
  summary: string;
  actionLabel: string;
  shortLabel: string;
  /** URL prefixes that belong to this destination. */
  prefixes: readonly string[];
  tools: readonly NavTool[];
}

/**
 * The three top-level destinations. Specialist pages keep their existing
 * routes and are listed here as tools so navigation stays small without
 * hiding direct access to the full functionality.
 */
export const PRIMARY_SECTIONS: readonly PrimarySection[] = [
  {
    id: "explore",
    index: "01",
    name: "Explore",
    href: "/explore",
    summary: "Discover spacecraft, missions, and real data.",
    actionLabel: "Start exploring",
    shortLabel: "Orbits, missions, and references",
    prefixes: ["/explore", "/discover", "/aerospace", "/resources"],
    tools: [
      {
        label: "Earth orbit",
        href: "/explore",
        description: "3D Earth and satellite orbits",
      },
      {
        label: "Mission profiles",
        href: "/discover",
        description: "Real missions and public datasets",
      },
      {
        label: "Aerospace database",
        href: "/aerospace",
        description: "Objects, missions, and search",
      },
      {
        label: "Resources",
        href: "/resources",
        description: "Free textbooks and references",
      },
    ],
  },
  {
    id: "experiment",
    index: "02",
    name: "Experiment",
    href: "/experiment/orbital-mechanics",
    summary: "Change orbital parameters and see the calculated result.",
    actionLabel: "Try an experiment",
    shortLabel: "Labs and guided experiments",
    prefixes: ["/experiment"],
    tools: [
      {
        label: "Orbital mechanics lab",
        href: "/experiment/orbital-mechanics",
        description: "Orbits, guided experiments, transfers",
      },
      {
        label: "Circular orbit lab",
        href: "/experiment",
        description: "Altitude, inclination, and ground tracks",
      },
      {
        label: "Guided experiments",
        href: "/experiment/orbital-mechanics#lab-experiments-heading",
        description: "Five short guided experiments",
      },
    ],
  },
  {
    id: "learn",
    index: "03",
    name: "Learn",
    href: "/learn",
    summary: "Build the physics step by step, then apply it.",
    actionLabel: "Start learning",
    shortLabel: "Lessons, pathways, and challenges",
    prefixes: ["/learn", "/challenges"],
    tools: [
      {
        label: "Lessons",
        href: "/learn",
        description: "Three interactive lessons",
      },
      {
        label: "Guided pathways",
        href: "/learn/pathways",
        description: "Connect each lesson to labs and applications",
      },
      {
        label: "Challenges",
        href: "/challenges",
        description: "Apply the physics to a design brief",
      },
    ],
  },
] as const;

export function isPathInPrimarySection(
  pathname: string,
  section: PrimarySection,
): boolean {
  return section.prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function getPrimarySectionForPath(
  pathname: string,
): PrimarySection | undefined {
  return PRIMARY_SECTIONS.find((section) =>
    isPathInPrimarySection(pathname, section),
  );
}

/** Tools for a group other than its main entry page. */
export function getSecondaryTools(section: PrimarySection): NavTool[] {
  return section.tools.filter((tool) => tool.href !== section.href);
}

export function isToolActive(pathname: string, href: string): boolean {
  // Anchored tool links share a page with another tool, so they never mark
  // themselves as the active page.
  if (href.includes("#")) return false;
  if (href === "/experiment") return pathname === "/experiment";
  if (href === "/learn") {
    return (
      pathname === "/learn" ||
      (pathname.startsWith("/learn/") &&
        !pathname.startsWith("/learn/pathways"))
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
