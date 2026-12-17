import type { CentralBodyId } from "@/modules/orbital-mechanics";

export interface LabParams {
  bodyId: CentralBodyId;
  /** Periapsis altitude above the spherical body surface, km. */
  periapsisAltitudeKm: number;
  /** Eccentricity e in [0, 0.9]; zero is circular. */
  eccentricity: number;
  /** Spacecraft mass used for gravitational-force calculations, kg. */
  spacecraftMassKg: number;
}

export interface AltitudeLimit {
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

/**
 * Lab control ranges for periapsis altitude. They keep every orbit clear of
 * the spherical surface and inside a useful teaching range. The science
 * module validates all inputs independently.
 */
export const LAB_ALTITUDE_LIMITS: Record<CentralBodyId, AltitudeLimit> = {
  earth: { min: 160, max: 2000, step: 1, defaultValue: 420 },
  moon: { min: 50, max: 1000, step: 1, defaultValue: 100 },
  mars: { min: 150, max: 2000, step: 1, defaultValue: 400 },
};

export const LAB_ECCENTRICITY_LIMITS = {
  min: 0,
  max: 0.9,
  step: 0.01,
} as const;

export const LAB_MASS_LIMITS = {
  min: 100,
  max: 10000,
  step: 50,
  defaultValue: 1000,
} as const;

export const LAB_SIM_SPEED_LIMITS = {
  min: 1,
  max: 600,
  step: 1,
  defaultValue: 60,
} as const;

/**
 * Target-altitude ranges for the maneuver planner. They deliberately extend
 * beyond the lab's bound-orbit teaching range so learners can compare LEO to
 * high orbits and see when a bi-elliptic transfer can save delta-v. The
 * idealized two-body model ignores third-body gravity at these distances.
 */
export const MANEUVER_TARGET_ALTITUDE_LIMITS: Record<
  CentralBodyId,
  AltitudeLimit
> = {
  earth: { min: LAB_ALTITUDE_LIMITS.earth.min, max: 150000, step: 1, defaultValue: 35786 },
  moon: { min: LAB_ALTITUDE_LIMITS.moon.min, max: 100000, step: 1, defaultValue: 5000 },
  mars: { min: LAB_ALTITUDE_LIMITS.mars.min, max: 100000, step: 1, defaultValue: 17032 },
};

export const MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS = {
  /** Maximum altitude of the intermediate apoapsis for a bi-elliptic plan, km. */
  max: 500000,
  /** Minimum gap above the target altitude, km. */
  minGapAboveTargetKm: 100,
  step: 100,
  /** Default gap above the target altitude, km, when a bi-elliptic plan starts. */
  defaultGapAboveTargetKm: 100000,
} as const;

export const MANEUVER_PLANE_CHANGE_LIMITS = {
  min: 0,
  max: 60,
  step: 0.5,
  defaultValue: 15,
} as const;

export const SAVED_INVESTIGATION_LIMITS = {
  maxEntries: 20,
  maxTitleLength: 60,
  maxNoteLength: 400,
} as const;

export const DEFAULT_LAB_PARAMS: LabParams = {
  bodyId: "earth",
  periapsisAltitudeKm: LAB_ALTITUDE_LIMITS.earth.defaultValue,
  eccentricity: LAB_ECCENTRICITY_LIMITS.min,
  spacecraftMassKg: LAB_MASS_LIMITS.defaultValue,
};

export interface BodyVisual {
  /** Base colour for the 2D fallback and lighting accents. */
  color: string;
  /** Rim/atmosphere accent colour. */
  glowColor: string;
  /** Short material description for the viewport legend. */
  surfaceLabel: string;
  /** True when the textured Blue Marble map is used in the 3D scene. */
  useEarthTexture: boolean;
}

export const BODY_VISUALS: Record<CentralBodyId, BodyVisual> = {
  earth: {
    color: "#2f7fc4",
    glowColor: "#5ab8f0",
    surfaceLabel: "NASA Blue Marble texture",
    useEarthTexture: true,
  },
  moon: {
    color: "#9aa1aa",
    glowColor: "#c8ced6",
    surfaceLabel: "grey rocky sphere",
    useEarthTexture: false,
  },
  mars: {
    color: "#b85731",
    glowColor: "#e08a5b",
    surfaceLabel: "red-orange rocky sphere",
    useEarthTexture: false,
  },
};

export type ExperimentControlKind =
  | "altitude"
  | "velocity"
  | "body"
  | "eccentricity";

export interface GuidedExperiment {
  id: string;
  index: string;
  title: string;
  question: string;
  /** Initial lab parameters loaded by the experiment's setup button. */
  setup: LabParams;
  setupLabel: string;
  /** One-sentence learning objective shown at the top of the experiment. */
  objective: string;
  /** Which interactive control is embedded in the experiment card. */
  control: ExperimentControlKind;
  initialConditions: readonly string[];
  instructions: readonly string[];
  /** Short observations the learner should see while using the control. */
  expectedObservations: readonly string[];
  expectedRelationship: string;
  resultsAndInterpretation: readonly string[];
}

/**
 * Guided experiments. Expected relationships and interpretations are kept in
 * closed sections in the UI so learners can test their own explanations first.
 */
export const GUIDED_EXPERIMENTS: readonly GuidedExperiment[] = [
  {
    id: "altitude-period",
    index: "01",
    title: "Circular orbit and altitude",
    question:
      "How do you set a circular orbit around Earth, and how does raising the altitude change its speed and the time for one orbit?",
    objective:
      "Create a circular Earth orbit, then explain how altitude changes orbital speed and period.",
    setup: {
      bodyId: "earth",
      periapsisAltitudeKm: 420,
      eccentricity: 0,
      spacecraftMassKg: 1000,
    },
    setupLabel: "Load circular Earth orbit at 420 km",
    control: "altitude",
    expectedObservations: [
      "At e = 0, the spacecraft stays at a constant altitude and output speed.",
      "Raising altitude lowers the circular speed.",
      "Raising altitude lengthens the orbital period.",
    ],
    initialConditions: [
      "Central body: Earth",
      "Periapsis altitude: 420 km",
      "Eccentricity: 0 (circular)",
      "Spacecraft mass: 1,000 kg",
    ],
    instructions: [
      "Select “Restart experiment” to load a circular orbit 420 km above Earth.",
      "Record the orbital speed and period shown in the results panel.",
      "Raise the altitude with the control below in steps, for example 420 → 800 → 1,400 → 2,000 km. Keep eccentricity at 0.",
      "At each step, compare the speed, period, and radius r = R + h. Watch the Orbital period vs altitude graph and the Circular velocity vs altitude graph.",
      "Write one sentence describing how period and speed depend on altitude, then open the sections below to check your reasoning.",
    ],
    expectedRelationship:
      "For a circular orbit, v = √(μ/r) and T = 2π√(r³/μ). With μ fixed, speed falls as radius grows (v ∝ r^(−1/2)) while period rises (T ∝ r^(3/2)). A larger orbit has farther to travel at a slower speed, so each revolution takes longer. Spacecraft mass does not enter either formula.",
    resultsAndInterpretation: [
      "At 420 km above Earth, r = 6,791 km. The model gives v ≈ 7.661 km/s and T ≈ 92.8 min (5,569 s).",
      "As altitude rises, the marker on the circular-speed curve moves down and the marker on the period curve moves up.",
      "Check the scaling: raising r by a factor k raises the circular period by k^(3/2). Doubling r would make the period about 2.83 times longer.",
      "If your numbers show a different trend, check that eccentricity is still 0 and the central body is still Earth.",
    ],
  },
  {
    id: "velocity-shape",
    index: "02",
    title: "Increasing orbital velocity",
    question:
      "Starting from a circular orbit, what happens to the orbit's shape, apoapsis, and energy when the tangential speed at periapsis increases?",
    setup: {
      bodyId: "earth",
      periapsisAltitudeKm: 420,
      eccentricity: 0,
      spacecraftMassKg: 1000,
    },
    setupLabel: "Load circular Earth orbit at 420 km",
    control: "velocity",
    objective:
      "Raise periapsis velocity above circular speed and observe the transition from a circle to an ellipse.",
    expectedObservations: [
      "The periapsis altitude stays at 420 km while speed increases.",
      "The orbit changes from circular to elliptical.",
      "Apoapsis altitude, period, and eccentricity grow as speed rises.",
      "Periapsis speed stays higher than apoapsis speed.",
    ],
    initialConditions: [
      "Central body: Earth",
      "Periapsis altitude: 420 km",
      "Periapsis speed: circular speed (eccentricity 0)",
      "Spacecraft mass: 1,000 kg",
    ],
    instructions: [
      "Restart the experiment. Note the circular speed and escape speed in the results panel.",
      "Use the periapsis-speed control to add speed above circular speed: try about 7.9, 8.5, 9.5, and 10.0 km/s while the periapsis altitude stays at 420 km.",
      "After each change, record eccentricity, apoapsis altitude, period, and specific orbital energy. Watch the ellipse and the Velocity through one orbit graph.",
      "Compare periapsis and apoapsis speeds. Explain why the spacecraft slows down as it climbs away from Earth.",
      "Open the sections below to check your explanation. The control stops at e = 0.9 so every simulated orbit stays bound.",
    ],
    expectedRelationship:
      "At a fixed periapsis radius, circular speed v_c = √(μ/r_p) is the minimum speed for a bound orbit with a periapsis at that point. Speeds between v_c and escape speed v_esc = √(2μ/r_p) = √2·v_c produce ellipses with periapsis at that point. Raising periapsis speed increases eccentricity, e = v_p²·r_p/μ − 1, stretches apoapsis r_a = a(1 + e), raises semi-major axis and period, and raises specific energy ε = v²/2 − μ/r toward zero. Angular momentum is conserved, so speed falls as radius grows and reaches its minimum at apoapsis. At v_esc, ε = 0 and the orbit is no longer bound; the lab does not simulate escape trajectories.",
    resultsAndInterpretation: [
      "At Earth with a 420 km periapsis, circular speed is 7.661 km/s and escape speed is 10.835 km/s.",
      "Raising speed from 7.661 to 9.383 km/s gives e ≈ 0.50. Apoapsis moves to about 14,002 km altitude and the period grows from 92.8 min to 262.5 min.",
      "A speed of 10.0 km/s gives e ≈ 0.70, so the same extra speed near circular produces a much larger shape change than near escape.",
      "Specific energy starts at −29.35 MJ/kg for the circular orbit and becomes less negative as speed rises; it reaches zero at escape speed.",
      "The orbit stays bound below escape speed: fast at periapsis and slow at apoapsis, as the speed graph shows.",
    ],
  },
  {
    id: "central-body",
    index: "03",
    title: "Changing the central body",
    question:
      "At the same 420 km altitude and circular shape, how do orbital speed, period, and escape speed differ around Earth, the Moon, and Mars?",
    setup: {
      bodyId: "earth",
      periapsisAltitudeKm: 420,
      eccentricity: 0,
      spacecraftMassKg: 1000,
    },
    setupLabel: "Load circular Earth orbit at 420 km",
    control: "body",
    objective:
      "Compare circular orbital speed, period, and escape speed around Earth, the Moon, and Mars at the same 420 km altitude.",
    expectedObservations: [
      "The central body changes: Earth, then the Moon, then Mars.",
      "The orbit radius changes because each body has a different mean radius.",
      "Earth gives the fastest circular orbit; the Moon gives the slowest.",
      "The Moon gives the longest period at this altitude.",
    ],
    initialConditions: [
      "Central body: Earth",
      "Periapsis altitude: 420 km",
      "Eccentricity: 0 (circular)",
      "Spacecraft mass: 1,000 kg",
    ],
    instructions: [
      "Restart the experiment and record Earth's circular speed, period, escape speed, and gravitational parameter μ from the results panel.",
      "Switch the central body to Moon, then Mars. Keep altitude at 420 km and eccentricity at 0.",
      "Notice that the orbit radius r = R + h changes with the body even though altitude stays fixed. Record R, μ, v, T, and v_esc for each body.",
      "Decide how the radius difference and the μ difference each push the speed and period, then open the sections below.",
    ],
    expectedRelationship:
      "Circular speed v = √(μ/r), escape speed v_esc = √(2μ/r), and period T = 2π√(r³/μ) depend on the central body through μ and on radius r = R + h. At the same altitude, a larger body radius gives a larger r, which lowers speed and lengthens period; a larger μ raises speed and shortens period. Earth has the largest μ and radius, and the Moon has the smallest μ and radius. The μ differences are much larger than the radius differences, so the Moon's orbit is the slowest and longest and Earth's is the fastest and shortest at this altitude.",
    resultsAndInterpretation: [
      "At 420 km altitude: Earth has r = 6,791 km, v = 7.661 km/s, T = 92.8 min, v_esc = 10.835 km/s.",
      "Moon has r = 2,157.4 km, v ≈ 1.507 km/s, T ≈ 149.9 min, v_esc ≈ 2.132 km/s.",
      "Mars has r = 3,809.5 km, v ≈ 3.353 km/s, T ≈ 119.0 min, v_esc ≈ 4.742 km/s.",
      "The Moon's r is about 0.32 of Earth's, which alone would raise speed by about 1/√0.32 ≈ 1.8. Its μ is about 0.0123 of Earth's, which lowers speed by about 1/√0.0123 ≈ 9.0. The μ effect wins by a wide margin.",
    ],
  },
  {
    id: "eccentricity-apsides",
    index: "04",
    title: "Eccentricity, periapsis, and apoapsis",
    question:
      "If periapsis altitude stays fixed, how does increasing eccentricity change apoapsis, semi-major axis, and period?",
    setup: {
      bodyId: "earth",
      periapsisAltitudeKm: 420,
      eccentricity: 0.2,
      spacecraftMassKg: 1000,
    },
    setupLabel: "Load elliptical Earth orbit at 420 km periapsis, e = 0.20",
    control: "eccentricity",
    objective:
      "Show how increasing eccentricity stretches apoapsis while periapsis stays fixed.",
    expectedObservations: [
      "Periapsis altitude stays at 420 km.",
      "Apoapsis altitude and semi-major axis increase with eccentricity.",
      "The orbital period grows as eccentricity rises.",
      "The gap between periapsis speed and apoapsis speed widens.",
    ],
    initialConditions: [
      "Central body: Earth",
      "Periapsis altitude: 420 km (held fixed)",
      "Eccentricity: 0.20",
      "Spacecraft mass: 1,000 kg",
    ],
    instructions: [
      "Restart the experiment. Record periapsis radius, apoapsis radius, semi-major axis, and period.",
      "Increase eccentricity in steps to 0.4, 0.6, 0.8, and 0.9. Keep periapsis altitude and central body fixed.",
      "At each step, compare r_p = a(1 − e) and r_a = a(1 + e). Check whether periapsis stays fixed while apoapsis grows.",
      "Watch the ellipse and the Velocity through one orbit graph. Explain why the speed range widens as e increases.",
      "Open the sections below to compare your findings with the model.",
    ],
    expectedRelationship:
      "With periapsis radius fixed, a = r_p/(1 − e), so r_p = a(1 − e) stays constant while r_a = a(1 + e) = r_p(1 + e)/(1 − e) grows rapidly with e. At e = 0 the orbit is circular. As e approaches 1, apoapsis becomes much larger than periapsis, the semi-major axis grows, and the period grows with it. Periapsis speed √(μ(1 + e)/r_p) increases, while apoapsis speed √(μ(1 − e)/r_a) decreases. Specific energy ε = −μ/(2a) becomes less negative as e rises at fixed r_p.",
    resultsAndInterpretation: [
      "At Earth with a 420 km periapsis, e = 0.20 gives r_p = 6,791 km, r_a = 10,187 km, a = 8,488.8 km, and T = 129.7 min.",
      "At e = 0.50, r_a = 20,373 km (14,002 km altitude), a = 13,582 km, and T = 262.5 min. Periapsis speed rises from 8.393 to 9.383 km/s while apoapsis speed falls from 5.595 to 3.128 km/s.",
      "At e = 0.90, r_a ≈ 129,029 km (122,658 km altitude), a = 67,910 km, and T ≈ 48.9 h. Small further increases in e near 1 would stretch apoapsis even more.",
      "Periapsis radius never changed because it was the fixed anchor. Apoapsis is r_p(1 + e)/(1 − e), which grows faster than linearly with e.",
    ],
  },
  {
    id: "escape-velocity",
    index: "05",
    title: "Approaching escape velocity",
    question:
      "How does the speed needed for a circular orbit compare with escape speed, and what happens as periapsis speed approaches escape speed?",
    objective:
      "Compare circular speed, escape speed, and the lab's bound-orbit limit, and explain why escape needs √2 times circular speed.",
    setup: {
      bodyId: "earth",
      periapsisAltitudeKm: 420,
      eccentricity: 0,
      spacecraftMassKg: 1000,
    },
    setupLabel: "Load circular Earth orbit at 420 km",
    control: "velocity",
    initialConditions: [
      "Central body: Earth",
      "Periapsis altitude: 420 km",
      "Eccentricity: 0 (circular)",
      "Spacecraft mass: 1,000 kg",
    ],
    instructions: [
      "Restart the experiment to load a circular orbit 420 km above Earth. Record circular speed and escape speed in the results panel.",
      "Raise periapsis speed in steps, for example 7.9, 8.5, 9.5, 10.0, and 10.56 km/s. Keep periapsis altitude at 420 km.",
      "At each step, record eccentricity, apoapsis altitude, period, and specific orbital energy. Watch the ellipse stretch and the energy approach zero.",
      "Compare the largest allowed speed at e = 0.9 with escape speed. Explain why the lab stops at e = 0.9 instead of reaching e = 1.",
      "Open the expected observations and explanation below to check your reasoning.",
    ],
    expectedObservations: [
      "At 420 km altitude, circular speed is 7.661 km/s.",
      "Escape speed at the same radius is 10.835 km/s, which is √2 times circular speed.",
      "At e = 0.9 the speed reaches 10.560 km/s, about 97.5% of escape speed.",
      "Specific energy rises toward zero but stays negative because the orbit is still bound.",
    ],
    expectedRelationship:
      "At radius r, circular speed is v_c = √(μ/r) and escape speed is v_esc = √(2μ/r) = √2·v_c. Escape needs extra kinetic energy because the spacecraft must climb out of the gravity well. Specific orbital energy ε = v²/2 − μ/r is negative for a bound orbit and reaches zero at escape speed. At exactly escape speed the path is a parabola; above it the path is a hyperbola. The lab keeps 0 ≤ e ≤ 0.9 so apoapsis stays finite and visible. As e approaches 1, apoapsis and period grow without bound, while ε approaches zero from below. The e = 0.9 cutoff is a display limit, not a physical ceiling.",
    resultsAndInterpretation: [
      "At Earth with a 420 km periapsis, circular speed is 7.661 km/s and escape speed is 10.835 km/s (√2 × 7.661).",
      "At e = 0.9, the maximum lab speed is 10.560 km/s. Apoapsis is about 122,658 km altitude, the period is about 48.9 hours, and specific energy is −2.93 MJ/kg.",
      "Escape speed is still 0.275 km/s higher than the fastest bound orbit this lab allows. Unbound paths (e ≥ 1) are not simulated.",
      "The percentage gap between current periapsis speed and escape speed is a useful check: it shrinks toward zero as e approaches 1.",
    ],
  },
] as const;

export interface ConceptExplanation {
  id: string;
  title: string;
  /** One-sentence overview shown beside the title. */
  summary: string;
  paragraphs: readonly string[];
}

export const CONCEPT_EXPLANATIONS: readonly ConceptExplanation[] = [
  {
    id: "what-is-an-orbit",
    title: "What is an orbit?",
    summary:
      "A balance between sideways motion and gravitational free fall.",
    paragraphs: [
      "An orbit is the curved path an object follows when gravity is the only force acting on it. Near a spherical body, gravity always pulls toward the body's centre. If the object also has enough sideways (tangential) speed, it keeps missing the surface: it falls toward the body while moving across it, so its path curves around the body.",
      "In this lab, orbits with eccentricity e < 1 are bound ellipses; e = 0 is a circle. The central body sits at one focus, not at the centre of the ellipse. Real orbits are disturbed by drag, oblateness, other bodies, and radiation pressure, so this is an idealized two-body model.",
    ],
  },
  {
    id: "why-satellites-stay-up",
    title: "Why satellites remain in orbit",
    summary:
      "They are continuously falling, but their sideways speed carries them around the curve of the body.",
    paragraphs: [
      "An astronaut in a low orbit is not outside gravity. At 420 km above Earth, gravity is only a little weaker than at the surface. The spacecraft is in continuous free fall toward Earth.",
      "What keeps it from reaching the ground is its tangential velocity. In a circular orbit the gravitational acceleration supplies exactly the centripetal acceleration needed to bend the path: μ/r² = v²/r, which rearranges to v = √(μ/r). The spacecraft and everything inside it accelerate together, which is why occupants feel weightless.",
      "If drag removes energy, the orbit shrinks. This lab omits drag, so a simulated orbit repeats forever with constant specific energy.",
    ],
  },
  {
    id: "gravity-and-velocity",
    title: "How gravity and velocity interact",
    summary:
      "Gravity sets the required circular speed; the actual tangential speed decides whether the orbit is circular, elliptical, or unbound.",
    paragraphs: [
      "For a given radius r around a body with gravitational parameter μ, circular speed is v_c = √(μ/r). Gravity pulls the spacecraft inward; its forward speed tries to carry it in a straight line. When these balance, the radius stays constant.",
      "If the tangential speed at periapsis is higher than v_c (but below escape speed), gravity cannot bend the path tightly enough for a circle there. The spacecraft climbs away from the body, slows as it climbs, then falls back: the orbit is an ellipse with periapsis at the starting point.",
      "In an ellipse, gravity is not the only thing changing: angular momentum is conserved, so speed is highest at periapsis and lowest at apoapsis. Specific energy stays constant along the orbit.",
    ],
  },
  {
    id: "circular-vs-elliptical",
    title: "Circular versus elliptical orbits",
    summary:
      "A circular orbit has e = 0 and constant radius and speed; an ellipse has 0 < e < 1 with a periapsis and an apoapsis.",
    paragraphs: [
      "Eccentricity e describes the shape. For a circle, e = 0 and every point is at radius r = a. For an ellipse, 0 < e < 1: the radius varies between periapsis r_p = a(1 − e) and apoapsis r_a = a(1 + e). The semi-major axis a is the average of those two distances.",
      "The central body is at one focus. The spacecraft moves fastest at periapsis and slowest at apoapsis, and the period depends on the semi-major axis through T = 2π√(a³/μ), not on eccentricity alone. At fixed periapsis, stretching an ellipse raises a, so the period grows.",
      "This lab anchors the orbit at periapsis altitude. Raising eccentricity keeps periapsis fixed and moves apoapsis farther out.",
    ],
  },
  {
    id: "escape-velocity",
    title: "Escape velocity",
    summary:
      "The minimum speed needed to leave a body on an unbound path, √2 times the local circular speed.",
    paragraphs: [
      "Escape speed at radius r is v_esc = √(2μ/r). It is exactly √2 times the circular speed at the same radius, about 11.19 km/s at Earth's surface in this spherical model. It depends on the central body's μ and on the distance from its centre, not on the spacecraft's mass.",
      "Escape corresponds to zero specific orbital energy: all the kinetic energy per kilogram is used up climbing out of the gravity well. Above escape speed the path is a hyperbola; at exactly escape speed it is a parabola. This lab restricts itself to bound orbits (e < 1) and only calculates escape speed for comparison.",
      "A useful check: at Earth's surface, circular speed is 7.91 km/s and escape speed is 11.19 km/s. The escape speed is larger by √2 ≈ 1.414.",
    ],
  },
  {
    id: "orbital-energy",
    title: "Orbital energy",
    summary:
      "Specific orbital energy decides whether an orbit is bound, marginal, or unbound; its sign is the key.",
    paragraphs: [
      "Specific orbital energy is the total mechanical energy per unit mass: ε = v²/2 − μ/r. The first term is kinetic energy per kilogram; the second is gravitational potential energy per kilogram, measured with zero at infinite distance.",
      "For a bound circular or elliptical orbit ε is negative. Its value fixes the semi-major axis: ε = −μ/(2a). More negative energy means a smaller orbit; adding energy raises ε toward zero and enlarges a and the period. In an ellipse, speed and radius trade places while ε stays constant.",
      "For a circular orbit ε = −μ/(2r) = −v_c²/2. At escape speed ε = 0; above it ε > 0 and the orbit is unbound. Spacecraft mass cancels from specific energy, so it does not change the orbit shape in this model.",
    ],
  },
] as const;
