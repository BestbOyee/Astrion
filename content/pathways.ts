import type { KnowledgeCheckQuestion } from "./lessons";

export type PathwayId =
  | "understanding-orbital-mechanics"
  | "designing-an-orbit"
  | "elliptical-orbits-and-energy";

export type PathwayStepKind =
  | "learn"
  | "experiment"
  | "explore"
  | "mission"
  | "apply";

export interface PathwaySecondaryLink {
  label: string;
  /** Existing ASTRION route, optionally with an anchor. */
  href: string;
}

export interface PathwayStep {
  id: string;
  /** Short label used in the visual progression track. */
  shortLabel: string;
  title: string;
  kind: PathwayStepKind;
  durationMinutes: number;
  /** Short action the learner should complete in the linked experience. */
  task: string;
  /** What to change or look for in the existing simulation. */
  investigate: string;
  /** Concise explanation of why the model responds this way. */
  why: string;
  /** Existing ASTRION route, without pathway context parameters. */
  href: string;
  actionLabel: string;
  secondaryLinks?: readonly PathwaySecondaryLink[];
  /** Optional engineering check shown in the final step. */
  questions?: readonly KnowledgeCheckQuestion[];
}

export interface Pathway {
  id: PathwayId;
  slug: PathwayId;
  index: string;
  title: string;
  summary: string;
  level: string;
  estimatedMinutes: number;
  objectives: readonly string[];
  /** Concise distinction between the model and real engineering systems. */
  modelNote: string;
  steps: readonly PathwayStep[];
}

export const PATHWAY_STEP_KIND_LABELS: Record<PathwayStepKind, string> = {
  learn: "Lesson",
  experiment: "Experiment",
  explore: "Explore",
  mission: "Real mission",
  apply: "Apply",
};

/**
 * Guided pathways connect the existing lessons, labs, Explore, Discover, and
 * Challenge 01. They add no new physics: every calculation and interactive
 * control stays in the original lesson or lab.
 */
export const PATHWAYS: readonly Pathway[] = [
  {
    id: "understanding-orbital-mechanics",
    slug: "understanding-orbital-mechanics",
    index: "01",
    title: "Understanding Orbital Mechanics",
    summary:
      "Start with why a satellite stays in orbit, then test how altitude changes speed and period, compare real spacecraft, and choose an altitude for a daily-pass requirement.",
    level: "Introductory",
    estimatedMinutes: 20,
    objectives: [
      "Explain how gravity and sideways speed together produce a circular orbit.",
      "Use v = √(μ/r) and T = 2π√(r³/μ) to predict how altitude changes speed and period.",
      "Use calculated results to choose an orbit that meets a simple daily-coverage requirement.",
    ],
    modelNote:
      "Uses the same circular two-body model as Learn, Explore, and Experiment: a spherical Earth, with no drag, Earth oblateness (J2), third-body gravity, or thrust. Real low Earth orbits lose altitude to drag and need reboosts.",
    steps: [
      {
        id: "lesson",
        shortLabel: "Lesson",
        title: "Why a circular orbit works",
        kind: "learn",
        durationMinutes: 5,
        task: "Open Lesson 01. Read how gravity supplies centripetal acceleration, then move the altitude slider and answer the knowledge check.",
        investigate:
          "Watch speed and period as r = R⊕ + h grows. Does inclination change either value in this model?",
        why: "For a circular orbit, gravity sets the required speed: v = √(μ/r). A larger radius gives a lower speed and a longer path, so T = 2π√(r³/μ) rises quickly.",
        href: "/learn",
        actionLabel: "Open Lesson 01",
      },
      {
        id: "circular-lab",
        shortLabel: "Lab",
        title: "Change altitude in the circular lab",
        kind: "experiment",
        durationMinutes: 4,
        task: "Open the circular lab. Start at 420 km, then try 800 km, 1,500 km, and the geostationary preset. Record period and speed at each step.",
        investigate:
          "Compare the calculated period and speed with your prediction. Check how orbits per day change when the period grows.",
        why: "Orbital speed falls as 1/√r, while period grows as r^(3/2). A satellite at a higher altitude moves slower but still takes much longer to complete one orbit.",
        href: "/experiment",
        actionLabel: "Open the circular orbit lab",
      },
      {
        id: "guided-experiment",
        shortLabel: "Experiment",
        title: "Test the altitude–period relationship",
        kind: "experiment",
        durationMinutes: 5,
        task: "Open Guided experiment 01, “Circular orbit and altitude.” Restart it, keep eccentricity at 0, and step altitude from 420 km to 2,000 km.",
        investigate:
          "At each altitude, compare orbital speed and period in Live results. Does the graph show the same trend as the equations?",
        why: "With e = 0 every point is at the same radius, so the model gives one speed and one period. Spacecraft mass does not enter either formula.",
        href: "/experiment/orbital-mechanics?experiment=altitude-period#lab-experiments-heading",
        actionLabel: "Open Guided experiment 01",
      },
      {
        id: "explore-orbit",
        shortLabel: "Explore",
        title: "Compare real spacecraft at Earth scale",
        kind: "explore",
        durationMinutes: 3,
        task: "Open ASTRION-1 in Explore, then select Hubble. Compare their model altitudes, speeds, periods, and orbit paths around Earth.",
        investigate:
          "Hubble is at 483 km and ASTRION-1 is at 420 km. Which should orbit slightly slower and have the longer period? Check the information panel.",
        why: "Both paths use published or reference altitude and inclination in the same circular model. ASTRION-1 is a teaching reference; Hubble's real orbit is not a perfect circle.",
        href: "/explore?satellite=astrion-1",
        actionLabel: "Open ASTRION-1 in Explore",
        secondaryLinks: [
          {
            label: "Read the ISS profile in Discover",
            href: "/discover#mission-iss",
          },
        ],
      },
      {
        id: "apply",
        shortLabel: "Apply",
        title: "Apply it: choose an altitude for 15 daily passes",
        kind: "apply",
        durationMinutes: 3,
        task: "A ground-station network needs at least 15.2 orbits per day from a circular, 51.6° inclined satellite. Use the circular lab to test 420 km, 700 km, and 1,000 km. Then check your choice below.",
        investigate:
          "Calculate orbits per day as 86,400 seconds divided by the orbital period T. Peak latitude stays 51.6° because altitude does not change the latitude band.",
        why: "T = 2π√(r³/μ) increases with altitude. A longer period means fewer orbits fit into one day, so 420 km is the only tested altitude that meets 15.2 orbits per day.",
        href: "/experiment",
        actionLabel: "Test altitudes in the circular lab",
        questions: [
          {
            id: "altitude-for-daily-passes",
            prompt:
              "Which circular altitude meets the requirement of at least 15.2 orbits per day?",
            options: ["420 km", "700 km", "1,000 km"],
            correctIndex: 0,
            explanation:
              "At 420 km the model gives a period of about 92.8 min and 15.51 orbits per day. At 700 km the period is about 98.6 min (14.60 orbits per day), and at 1,000 km it is about 105.0 min (13.72 per day). A higher orbit has a longer period and therefore fewer orbits per day.",
          },
        ],
      },
    ],
  },
  {
    id: "designing-an-orbit",
    slug: "designing-an-orbit",
    index: "02",
    title: "Designing an Orbit",
    summary:
      "Learn how inclination and RAAN shape an orbit's plane and ground track, then choose an orbit for an Earth-observation mission and test it against mission limits.",
    level: "Introductory to intermediate",
    estimatedMinutes: 25,
    objectives: [
      "Explain how inclination sets peak latitude and how RAAN turns the ground track.",
      "Read a ground track and describe why each orbit starts farther west.",
      "Choose an altitude and inclination that meet a polar Earth-observation mission brief.",
    ],
    modelNote:
      "Uses the circular model with a spherical, rotating Earth. It omits Earth's oblateness (J2), drag, and station-keeping. Real near-polar Earth-observation satellites are often sun-synchronous because J2 slowly turns their orbital plane; this model does not reproduce that precession.",
    steps: [
      {
        id: "lesson",
        shortLabel: "Lesson",
        title: "Tilt the orbital plane",
        kind: "learn",
        durationMinutes: 6,
        task: "Open Lesson 02. Read how inclination and RAAN locate an orbit, then use the 3D plane and ground-track sliders. Answer the knowledge check.",
        investigate:
          "Set inclination to 51.6°, 90°, and 120°. What peak latitude does each orbit reach? Then change RAAN and watch the track turn.",
        why: "Peak latitude is min(i, 180° − i): inclinations above 90° are retrograde, so a 120° orbit reaches 60° north and south. RAAN rotates the plane around Earth's axis and shifts the track in longitude without changing period or speed.",
        href: "/learn/orbit-planes",
        actionLabel: "Open Lesson 02",
      },
      {
        id: "circular-lab",
        shortLabel: "Lab",
        title: "Compare inclination and RAAN in the lab",
        kind: "experiment",
        durationMinutes: 5,
        task: "Open the circular lab with Landsat 9's published 705 km altitude and 98.2° inclination. Change RAAN, then compare 51.6°, 90°, and 98.2° inclination on the ground-track map.",
        investigate:
          "How does RAAN move the track? Does inclination change the period? What peak latitude does 98.2° reach?",
        why: "Altitude sets orbit radius, so it sets speed and period. Inclination and RAAN only change the plane and how it projects onto the turning Earth. For 98.2°, peak latitude is 180° − 98.2° = 81.8°.",
        href: "/experiment?mission=landsat-9#ground-track-heading",
        actionLabel: "Open Landsat 9 in the circular lab",
      },
      {
        id: "explore",
        shortLabel: "Explore",
        title: "See a near-polar orbit in 3D",
        kind: "explore",
        durationMinutes: 3,
        task: "Open Landsat 9 in Explore. Select it, start the simulation, and compare its nearly polar orbit path with ASTRION-1 at 51.6°.",
        investigate:
          "Look at the tilt of the two orbit paths around Earth. Why does a satellite at 98.2° pass close to both poles?",
        why: "Explore draws each satellite's orbit from its published altitude and inclination in the circular model. The high tilt is why Landsat 9 covers polar and mid-latitude land as Earth turns beneath it.",
        href: "/explore?satellite=landsat-9",
        actionLabel: "Open Landsat 9 in Explore",
      },
      {
        id: "mission-profile",
        shortLabel: "Real mission",
        title: "Compare the model with a real mission",
        kind: "mission",
        durationMinutes: 4,
        task: "Open the Landsat 9 profile in Discover. Compare its published 705 km, 98.2°, and 99-minute orbit with the circular model values. Read the model limit.",
        investigate:
          "Where does the model agree with the published values? What effect does the profile say the model leaves out?",
        why: "The circular model matches the approximate period and latitude band, but it omits J2. Real Landsat 9 is sun-synchronous because J2 slowly turns its orbital plane to keep a nearly constant local solar time.",
        href: "/discover#mission-landsat-9",
        actionLabel: "Open the Landsat 9 profile",
      },
      {
        id: "apply",
        shortLabel: "Apply",
        title: "Apply it: design a polar climate observer",
        kind: "apply",
        durationMinutes: 7,
        task: "Open Challenge 01. Choose an altitude and inclination that meet all four mission requirements, and explain your choice with the calculated margins. Mark this step complete after every requirement is met.",
        investigate:
          "Start with inclination: the camera must reach at least 88° north and south. Then tune altitude so the period and daily cadence both fit.",
        why: "Peak latitude = min(i, 180° − i), so inclination narrows the first choice to 88°–92°. Altitude then sets period and orbits per day. A real sun-synchronous design would also need to account for J2, drag, power, and thermal limits, which the brief omits.",
        href: "/challenges",
        actionLabel: "Open Challenge 01",
      },
    ],
  },
  {
    id: "elliptical-orbits-and-energy",
    slug: "elliptical-orbits-and-energy",
    index: "03",
    title: "Elliptical Orbits and Energy",
    summary:
      "See how eccentricity stretches an orbit, why speed changes from perigee to apogee, and how energy and ideal burns connect elliptical orbits to real orbit-raising transfers.",
    level: "Intermediate",
    estimatedMinutes: 30,
    objectives: [
      "Relate eccentricity to perigee and apogee distances and explain why speed varies around an ellipse.",
      "Use specific energy and the vis-viva equation to predict how a perigee burn changes an orbit.",
      "Describe how an elliptical transfer orbit is used to move between circular orbits.",
    ],
    modelNote:
      "Uses bound two-body orbits with a spherical Earth. Transfers use ideal instantaneous in-plane burns and omit drag, J2, third-body gravity, finite-burn losses, and plane changes. The lab caps eccentricity at 0.9; unbound escape paths are not simulated.",
    steps: [
      {
        id: "lesson",
        shortLabel: "Lesson",
        title: "Shape an ellipse and track its energy",
        kind: "learn",
        durationMinutes: 6,
        task: "Open Lesson 03. Move the perigee and apogee sliders, press Play to watch the satellite speed change, and answer the knowledge check.",
        investigate:
          "Compare a 420 × 420 km circle with a 420 × 20,200 km ellipse. Which has the larger semi-major axis, period, and less negative specific energy?",
        why: "a = (r_p + r_a)/2 and ε = −μ/(2a), so adding energy makes ε less negative and increases a and T. Speed is highest at perigee because v = √(μ(2/r − 1/a)) grows as r gets smaller.",
        href: "/learn/elliptical-orbits",
        actionLabel: "Open Lesson 03",
      },
      {
        id: "eccentricity-apsides",
        shortLabel: "Experiment",
        title: "Stretch the orbit at fixed perigee",
        kind: "experiment",
        durationMinutes: 6,
        task: "Open Guided experiment 04, “Eccentricity, periapsis, and apoapsis.” Keep Earth and a 420 km periapsis fixed. Increase eccentricity from 0.2 to 0.9.",
        investigate:
          "Record apoapsis altitude, semi-major axis, period, and periapsis/apoapsis speed at each step. Which values grow rapidly?",
        why: "With periapsis fixed, a = r_p/(1 − e) and r_a = r_p(1 + e)/(1 − e). As e rises, apoapsis stretches faster than linearly, period grows as a^(3/2), and the gap between periapsis and apoapsis speed widens.",
        href: "/experiment/orbital-mechanics?experiment=eccentricity-apsides#lab-experiments-heading",
        actionLabel: "Open Guided experiment 04",
      },
      {
        id: "velocity-shape",
        shortLabel: "Experiment",
        title: "Turn a circle into an ellipse with speed",
        kind: "experiment",
        durationMinutes: 6,
        task: "Open Guided experiment 02, “Increasing orbital velocity.” Start from the 420 km circular orbit and add periapsis speed in steps up to about 10.0 km/s.",
        investigate:
          "Watch eccentricity, apoapsis altitude, specific energy, and periapsis/apoapsis speed. How much speed is needed to change a circle into a highly stretched ellipse?",
        why: "At fixed periapsis, circular speed is the minimum for a bound orbit there. More speed adds specific energy and raises eccentricity, stretching apoapsis. Gravity slows the spacecraft as it climbs, so apoapsis speed stays below periapsis speed.",
        href: "/experiment/orbital-mechanics?experiment=velocity-shape#lab-experiments-heading",
        actionLabel: "Open Guided experiment 02",
      },
      {
        id: "transfer-application",
        shortLabel: "Real application",
        title: "Connect ellipses to an orbit-raising transfer",
        kind: "experiment",
        durationMinutes: 5,
        task: "Open the ellipse extension in the circular orbit lab. Keep perigee at 420 km and raise apogee toward geostationary altitude. Read the ideal perigee and apogee burns.",
        investigate:
          "As apogee rises, what happens to specific energy and period? Why does the total burn increase with a higher target?",
        why: "A prograde perigee burn puts the spacecraft on an elliptical transfer orbit whose apogee reaches the target radius. A second burn at apogee circularizes the orbit. The model estimates ideal in-plane burns only; real launches need extra margin for gravity losses, finite burns, and plane changes.",
        href: "/experiment#ellipse-lab",
        actionLabel: "Open the ellipse extension",
      },
      {
        id: "apply",
        shortLabel: "Apply",
        title: "Apply it: predict a perigee burn",
        kind: "apply",
        durationMinutes: 7,
        task: "A satellite is in a 420 × 20,200 km ellipse. A prograde burn at perigee adds speed and leaves it on a bound orbit in the same plane. Predict what happens to apogee and apogee speed, then check your reasoning.",
        investigate:
          "Test it in the orbital mechanics lab: keep Earth and perigee at 420 km, and raise periapsis speed. Compare eccentricity, apoapsis altitude, period, and apoapsis speed.",
        why: "With perigee fixed, a prograde burn raises e and a, so apoapsis and period increase. At the new, farther apogee the satellite is slower: v_a = √(μ(1 − e) / (r_p(1 + e))) falls as e rises.",
        href: "/experiment/orbital-mechanics",
        actionLabel: "Open the orbital mechanics lab",
        questions: [
          {
            id: "perigee-burn-effect",
            prompt:
              "A prograde burn at perigee raises apogee on a bound orbit. What happens to apogee speed?",
            options: [
              "It decreases.",
              "It increases.",
              "It stays the same because energy is conserved.",
              "It becomes zero at the new apogee.",
            ],
            correctIndex: 0,
            explanation:
              "A prograde perigee burn adds specific energy and raises eccentricity while perigee stays fixed. Apogee moves farther out and the period increases. At fixed perigee, apogee speed v_a = √(μ(1 − e) / (r_p(1 + e))) decreases as e rises. Specific energy stays constant along the new orbit, but it is higher than before the burn.",
          },
        ],
      },
    ],
  },
] as const;

export function getPathwayById(
  id: string | null | undefined,
): Pathway | undefined {
  if (!id) return undefined;
  return PATHWAYS.find((pathway) => pathway.id === id);
}

export function getPathwayBySlug(
  slug: string | null | undefined,
): Pathway | undefined {
  if (!slug) return undefined;
  return PATHWAYS.find((pathway) => pathway.slug === slug);
}

export function getPathwayStep(
  pathwayId: string | null | undefined,
  stepId: string | null | undefined,
): PathwayStep | undefined {
  if (!stepId) return undefined;
  return getPathwayById(pathwayId)?.steps.find((step) => step.id === stepId);
}

const LESSON_PATHWAYS: Readonly<Record<string, PathwayId>> = {
  "circular-orbits": "understanding-orbital-mechanics",
  "orbit-planes": "designing-an-orbit",
  "elliptical-orbits": "elliptical-orbits-and-energy",
};

/** Matching guided pathway for a lesson id used by the Learn sidebar. */
export function getPathwayForLesson(lessonId: string): Pathway | undefined {
  const pathwayId = LESSON_PATHWAYS[lessonId];
  return pathwayId ? getPathwayById(pathwayId) : undefined;
}

/** Near-polar or retrograde model orbits connect to orbit design. */
export function getSatelliteLearningInfo(inclinationDeg: number): {
  pathwayId: PathwayId;
  lessonHref: string;
  lessonLabel: string;
} {
  if (inclinationDeg >= 90) {
    return {
      pathwayId: "designing-an-orbit",
      lessonHref: "/learn/orbit-planes",
      lessonLabel: "Lesson 02: Orbit planes and ground tracks",
    };
  }
  return {
    pathwayId: "understanding-orbital-mechanics",
    lessonHref: "/learn",
    lessonLabel: "Lesson 01: Circular orbits",
  };
}

export interface GuidedExperimentPathway {
  pathwayId: PathwayId;
  /** Matching pathway step anchor, when the experiment is a core step. */
  stepId?: string;
}

const GUIDED_EXPERIMENT_PATHWAYS: Readonly<
  Record<string, GuidedExperimentPathway>
> = {
  "altitude-period": {
    pathwayId: "understanding-orbital-mechanics",
    stepId: "guided-experiment",
  },
  "velocity-shape": {
    pathwayId: "elliptical-orbits-and-energy",
    stepId: "velocity-shape",
  },
  "eccentricity-apsides": {
    pathwayId: "elliptical-orbits-and-energy",
    stepId: "eccentricity-apsides",
  },
  "escape-velocity": {
    pathwayId: "elliptical-orbits-and-energy",
  },
};

/** Optional pathway connection shown on a guided experiment card. */
export function getPathwayForGuidedExperiment(
  experimentId: string,
): GuidedExperimentPathway | undefined {
  return GUIDED_EXPERIMENT_PATHWAYS[experimentId];
}
