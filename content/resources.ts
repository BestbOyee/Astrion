export interface ResourceRelatedLink {
  /** Internal ASTRION route or anchor, e.g. "/experiment/orbital-mechanics". */
  href: string;
  label: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  /** Author, publisher, or institution shown above the title. */
  source: string;
  /** External HTTPS address. Opens in a new tab from the Resources page. */
  url: string;
  description: string;
  /** Short access label such as "Free PDF" or "Free online". */
  access: string;
  linkLabel: string;
  topics: readonly string[];
  related: readonly ResourceRelatedLink[];
}

export interface ResourceCategory {
  id: string;
  index: string;
  name: string;
  description: string;
  items: readonly ResourceItem[];
}

export const RESOURCES_REVIEWED = "December 2026";

/**
 * Curated free resources. Each URL was checked during the December 2026
 * review. Descriptions reflect what the linked page or report actually
 * offers; external sites can move pages or change access after review.
 */
export const RESOURCE_CATEGORIES: readonly ResourceCategory[] = [
  {
    id: "books",
    index: "01",
    name: "Open textbooks and course notes",
    description:
      "Full-length references to read online or download free. Start here for derivations, worked mathematics, and a structured path from Newton's law of gravitation to orbits and energy.",
    items: [
      {
        id: "weber-orbital-mechanics",
        title: "Orbital Mechanics & Astrodynamics",
        source: "Bryan Weber · University of Connecticut",
        url: "https://orbital-mechanics.space/",
        description:
          "An open online reference for mechanical and aerospace engineering undergraduates. It develops the n-body problem, constants of orbital motion, the orbit equation, classical orbital elements, Kepler's equation, orbital maneuvers, and interplanetary trajectories. The site displays a Creative Commons Attribution 4.0 licence.",
        access: "Free online",
        linkLabel: "Open the reference",
        topics: [
          "Two-body problem",
          "Orbital elements",
          "Kepler's equation",
          "Orbital maneuvers",
        ],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/learn/elliptical-orbits", label: "Lesson 03: Elliptical orbits" },
        ],
      },
      {
        id: "rao-orbital-mechanics",
        title: "Orbital Mechanics: An Introduction",
        source: "Anil V. Rao · University of Florida",
        url: "https://anilvrao.com/assets/docs/EAS-4510-Course-Notes.pdf",
        description:
          "Free course notes for orbital mechanics. The opening chapters derive the two-body differential equation and orbit equation, then cover periapsis and apoapsis radii, specific mechanical energy, flight-path angle, and orbital period.",
        access: "Free PDF",
        linkLabel: "Download course notes (PDF)",
        topics: [
          "Two-body problem",
          "Orbit equation",
          "Specific energy",
          "Orbital period",
        ],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/learn/elliptical-orbits", label: "Lesson 03: Elliptical orbits" },
        ],
      },
      {
        id: "openstax-university-physics-gravitation",
        title: "University Physics Volume 1, Chapter 13: Gravitation",
        source: "OpenStax",
        url: "https://openstax.org/books/university-physics-volume-1/pages/13-introduction",
        description:
          "A free, peer-reviewed university physics chapter covering Newton's law of universal gravitation, gravity near Earth's surface, gravitational potential energy, satellite orbits and energy, Kepler's laws of planetary motion, and tidal forces.",
        access: "Free online",
        linkLabel: "Read Chapter 13",
        topics: [
          "Newton's law of gravitation",
          "Kepler's laws",
          "Satellite orbits",
          "Gravitational energy",
        ],
        related: [
          { href: "/learn", label: "Lesson 01: Circular orbits" },
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/learn/elliptical-orbits", label: "Lesson 03: Elliptical orbits" },
        ],
      },
      {
        id: "openstax-astronomy-orbits",
        title: "Astronomy 2e, Chapter 3: Orbits and Gravity",
        source: "OpenStax",
        url: "https://openstax.org/books/astronomy-2e/pages/3-thinking-ahead",
        description:
          "A free open textbook chapter introducing the laws of planetary motion, Newton's synthesis and universal law of gravitation, orbits in the solar system, the motions of satellites and spacecraft, and gravity with more than two bodies.",
        access: "Free online",
        linkLabel: "Read Chapter 3",
        topics: [
          "Kepler's laws",
          "Universal gravitation",
          "Satellite motion",
          "Multi-body gravity",
        ],
        related: [
          { href: "/learn", label: "Lesson 01: Circular orbits" },
          { href: "/learn/orbit-planes", label: "Lesson 02: Orbit planes and ground tracks" },
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
        ],
      },
    ],
  },
  {
    id: "courses",
    index: "02",
    name: "Courses and guided learning",
    description:
      "Lecture sequences and online tutorials that connect the equations to spacecraft design, mission planning, and the wider spaceflight picture.",
    items: [
      {
        id: "mit-16346-astrodynamics",
        title: "16.346 Astrodynamics — Lecture Notes",
        source: "MIT OpenCourseWare · Fall 2008",
        url: "https://ocw.mit.edu/courses/16-346-astrodynamics-fall-2008/pages/lecture-notes/",
        description:
          "Free lecture notes from MIT's graduate astrodynamics course. Topics include the two-body problem and the eccentricity vector, Barker's equation and Kepler's equation, the initial-value problem, Euler angles, orbital boundary-value problems, Lambert's theorem, and hyperbolic orbits.",
        access: "Free notes",
        linkLabel: "Open lecture notes",
        topics: [
          "Two-body problem",
          "Kepler's equation",
          "Lambert's theorem",
          "Hyperbolic orbits",
        ],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/learn/elliptical-orbits", label: "Lesson 03: Elliptical orbits" },
        ],
      },
      {
        id: "mit-16522-classical-astrodynamics-review",
        title: "Space Propulsion, Lecture 5: Review of Classical Astrodynamics",
        source: "MIT OpenCourseWare · Martinez-Sanchez & Lozano, Spring 2015",
        url: "https://ocw.mit.edu/courses/16-522-space-propulsion-spring-2015/resources/mit16_522s15_lecture5/",
        description:
          "A focused graduate lecture that reviews the fundamental laws of astrodynamics, starting with the two-body problem under central forces, to connect orbital mechanics with the velocity-change budgets used in spacecraft propulsion.",
        access: "Free PDF",
        linkLabel: "Open lecture notes",
        topics: ["Astrodynamics review", "Two-body problem", "Velocity change"],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/learn", label: "Lesson 01: Circular orbits" },
        ],
      },
      {
        id: "nasa-basics-of-space-flight",
        title: "Basics of Space Flight",
        source: "NASA · Dave Doody",
        url: "https://science.nasa.gov/learn/basics-of-space-flight/",
        description:
          "NASA's free online tutorial on interplanetary mission operations. Chapters 3–5 cover gravity and mechanics, trajectories, and planetary orbits, framed within a broad introduction to how space missions are planned and flown.",
        access: "Free online",
        linkLabel: "Open the tutorial",
        topics: [
          "Gravity and mechanics",
          "Trajectories",
          "Planetary orbits",
          "Mission operations",
        ],
        related: [
          { href: "/explore", label: "Explore the 3D orbit viewer" },
          { href: "/learn/orbit-planes", label: "Lesson 02: Orbit planes and ground tracks" },
          { href: "/discover", label: "Discover real missions" },
        ],
      },
    ],
  },
  {
    id: "references",
    index: "03",
    name: "Reference data and tools",
    description:
      "Public constants, fact sheets, ephemerides, and report archives for checking values and moving beyond the lab's simplified model.",
    items: [
      {
        id: "nasa-nssdca-fact-sheets",
        title: "Planetary Fact Sheets",
        source: "NASA NSSDCA · Goddard Space Flight Center",
        url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
        description:
          "Comparative NASA fact sheets for the planets and the Moon, listing mass, radius, surface gravity, escape velocity, and orbital data. Useful for checking rounded constants; the lab engine uses standard gravitational parameters to more digits.",
        access: "Free data",
        linkLabel: "Open the fact sheets",
        topics: ["Earth", "Moon", "Mars", "Physical constants"],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/discover", label: "Discover real missions" },
        ],
      },
      {
        id: "jpl-planetary-physical-parameters",
        title: "Planetary Physical Parameters",
        source: "NASA/JPL Solar System Dynamics",
        url: "https://ssd.jpl.nasa.gov/planets/phys_par.html",
        description:
          "JPL's reference table of planetary physical parameters, including gravitational parameters (GM), radii, masses, and other standard data. A good place to compare the lab's Earth, Moon, and Mars constants with broader solar-system values.",
        access: "Free data",
        linkLabel: "Open the parameter table",
        topics: ["Gravitational parameters", "Radii", "Solar-system constants"],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/learn/elliptical-orbits", label: "Lesson 03: Elliptical orbits" },
        ],
      },
      {
        id: "jpl-horizons",
        title: "Horizons System",
        source: "NASA/JPL Solar System Dynamics",
        url: "https://ssd.jpl.nasa.gov/horizons/",
        description:
          "JPL's free web-based ephemeris system for positions and orbits of solar-system bodies and spacecraft. Use it to look up real orbital states and compare them with the lab's idealized two-body results.",
        access: "Free tool",
        linkLabel: "Open Horizons",
        topics: ["Ephemerides", "Real orbits", "Solar-system bodies", "Spacecraft"],
        related: [
          { href: "/discover", label: "Discover real missions" },
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
        ],
      },
      {
        id: "nasa-ntrs",
        title: "NASA Technical Reports Server (NTRS)",
        source: "NASA Scientific and Technical Information",
        url: "https://ntrs.nasa.gov/",
        description:
          "NASA's public archive of technical reports, conference papers, and research publications. Many records include full-text PDF downloads, including the orbital mechanics reports listed below.",
        access: "Free archive",
        linkLabel: "Search NTRS",
        topics: ["Technical reports", "Conference papers", "Full-text archive"],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/discover", label: "Discover real missions" },
        ],
      },
    ],
  },
  {
    id: "research",
    index: "04",
    name: "Research reports and deeper reading",
    description:
      "NASA technical publications that go beyond the lab's idealized two-body model: a precise numerical Kepler solver, satellite ephemeris methods, and the perturbations that shape real orbits.",
    items: [
      {
        id: "markley-kepler-equation-solver",
        title: "Kepler Equation Solver",
        source: "F. Landis Markley · NASA Goddard · 1995",
        url: "https://ntrs.nasa.gov/citations/19950021346",
        description:
          "A short NASA conference paper that solves Kepler's equation over the full elliptic range with a non-iterative fifth-order refinement of a cubic solution. The abstract reports a maximum relative error below 10⁻¹⁸ using four transcendental function evaluations. More advanced than the lab's bracketed Newton solver.",
        access: "Free PDF",
        linkLabel: "Open NTRS record",
        topics: ["Kepler's equation", "Numerical methods", "Elliptic orbits"],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/learn/elliptical-orbits", label: "Lesson 03: Elliptical orbits" },
        ],
      },
      {
        id: "buglia-orbital-mechanics-solar-geometry",
        title: "Compilation of Methods in Orbital Mechanics and Solar Geometry",
        source: "James J. Buglia · NASA Langley · RP-1204, 1988",
        url: "https://ntrs.nasa.gov/citations/19890001049",
        description:
          "NASA Reference Publication 1204: a collection of computational methods for geocentric ephemerides of Earth satellites, sidereal time, and solar geometry. Useful for seeing how practical mission calculations extend the two-body basics.",
        access: "Free PDF",
        linkLabel: "Open NTRS record",
        topics: ["Satellite ephemerides", "Sidereal time", "Solar geometry"],
        related: [
          { href: "/experiment/orbital-mechanics", label: "Orbital mechanics lab" },
          { href: "/discover", label: "Discover real missions" },
        ],
      },
      {
        id: "brooks-orbit-dynamics-earth-monitoring",
        title:
          "An Introduction to Orbit Dynamics and Its Application to Satellite-Based Earth Monitoring Systems",
        source: "David R. Brooks · NASA Langley · RP-1009, 1977",
        url: "https://ntrs.nasa.gov/citations/19780004170",
        description:
          "NASA Reference Publication 1009: an introduction to long-term satellite orbit dynamics for Earth-monitoring mission planning. It covers first-order perturbation theory, orbit-plane precession, sun-synchronous conditions, and repetitive surface coverage, showing real-world effects the lab deliberately omits.",
        access: "Free PDF",
        linkLabel: "Open NTRS record",
        topics: [
          "Perturbations",
          "Orbit precession",
          "Sun-synchronous orbits",
          "Earth monitoring",
        ],
        related: [
          { href: "/discover", label: "Discover real missions" },
          { href: "/challenges", label: "Challenge 01: Polar climate observer" },
        ],
      },
    ],
  },
];

export const RESOURCE_COUNT = RESOURCE_CATEGORIES.reduce(
  (total, category) => total + category.items.length,
  0,
);
