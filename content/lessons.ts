export interface KnowledgeCheckQuestion {
  id: string;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
}

/**
 * Questions for the first lesson. They are answered only in the browser and
 * are not stored or sent anywhere.
 */
export const CIRCULAR_ORBIT_QUESTIONS: readonly KnowledgeCheckQuestion[] = [
  {
    id: "speed-altitude",
    prompt:
      "In a circular two-body orbit, what happens to orbital speed when altitude increases?",
    options: ["It increases.", "It stays the same.", "It decreases."],
    correctIndex: 2,
    explanation:
      "Speed is v = √(μ / r). A larger radius r gives a smaller speed. The path is also longer, so the orbital period increases.",
  },
  {
    id: "peak-latitude",
    prompt:
      "A circular orbit has an inclination of 51.6°. What is the highest latitude its ground track reaches on a spherical Earth?",
    options: ["0°", "51.6°", "90°", "180°"],
    correctIndex: 1,
    explanation:
      "Latitude follows sin(latitude) = sin(u) · sin(i), where u is the argument of latitude. For i = 51.6°, the largest latitude magnitude is 51.6°.",
  },
  {
    id: "inclination-period",
    prompt:
      "Which quantity does not depend on orbital inclination in this circular two-body model?",
    options: [
      "Peak latitude reached",
      "Orbital period",
      "Tilt of the orbital plane",
    ],
    correctIndex: 1,
    explanation:
      "T = 2π √(r³ / μ) depends only on the orbit radius r. Inclination changes the plane and the peak latitude, but it does not change period or speed.",
  },
];

/**
 * Questions for the second lesson. They are answered only in the browser and
 * are not stored or sent anywhere.
 */
export const ORBIT_PLANES_QUESTIONS: readonly KnowledgeCheckQuestion[] = [
  {
    id: "retrograde-peak-latitude",
    prompt:
      "A circular orbit has an inclination of 120°. What is the highest latitude its ground track reaches?",
    options: ["60°", "90°", "120°", "It depends on RAAN."],
    correctIndex: 0,
    explanation:
      "An inclination above 90° is retrograde. Peak latitude is 180° − i, so 180° − 120° = 60°. The satellite travels against Earth's rotation, but it does not reach latitude 120°.",
  },
  {
    id: "raan-effect",
    prompt:
      "You increase an orbit's RAAN by 90° and keep altitude and inclination the same. What changes?",
    options: [
      "Orbital period and speed",
      "The latitude band reached",
      "The longitudes of the ground track",
      "Earth's rotation rate",
    ],
    correctIndex: 2,
    explanation:
      "RAAN turns the orbital plane around Earth's polar axis. The orbit keeps the same size and tilt, so period, speed, and peak latitude stay the same. The track shifts in longitude.",
  },
  {
    id: "westward-shift",
    prompt:
      "Why does a low Earth orbit ground track usually start farther west on the next orbit?",
    options: [
      "Earth turns east while the satellite completes one orbit.",
      "The satellite loses speed after each orbit.",
      "Inclination makes the orbit shrink.",
      "RAAN decreases steadily with each orbit.",
    ],
    correctIndex: 0,
    explanation:
      "The orbital plane keeps its inertial direction in this model, while Earth rotates east beneath it. During one 92.8-minute ASTRION-1 orbit, Earth turns about 23.3°, so the next ground track starts about 23.3° west of the last one.",
  },
];

/**
 * Questions for the third lesson. They are answered only in the browser and
 * are not stored or sent anywhere.
 */
export const ELLIPTICAL_ORBIT_QUESTIONS: readonly KnowledgeCheckQuestion[] = [
  {
    id: "same-a-same-period",
    prompt:
      "Two bound orbits have the same semi-major axis but different eccentricities. Which statement is true?",
    options: [
      "They have the same period and specific energy.",
      "The more eccentric orbit has a longer period.",
      "The more eccentric orbit has less specific energy.",
      "The circular orbit has a higher perigee speed.",
    ],
    correctIndex: 0,
    explanation:
      "Period T = 2π √(a³ / μ) and specific energy ε = −μ / (2a) depend only on the semi-major axis a. Eccentricity changes how radius and speed vary around the orbit, not the period or energy.",
  },
  {
    id: "fastest-point",
    prompt:
      "A satellite on an elliptical orbit moves fastest at which point?",
    options: [
      "Apogee, the farthest point from Earth",
      "Perigee, the closest point to Earth",
      "The centre of the ellipse",
      "Every point, because orbital speed is constant",
    ],
    correctIndex: 1,
    explanation:
      "The vis-viva equation v = √(μ (2/r − 1/a)) gives a higher speed when r is smaller. The satellite is fastest at perigee and slowest at apogee. Constant speed applies only to a circular orbit.",
  },
  {
    id: "raise-apogee",
    prompt:
      "A satellite in a circular 420 km orbit makes a prograde tangential burn at perigee to raise its apogee. What happens to a, T, and ε?",
    options: [
      "a and T increase; ε becomes less negative (increases).",
      "a increases; T stays the same; ε decreases.",
      "a stays the same; T increases; ε stays the same.",
      "a, T, and ε all decrease.",
    ],
    correctIndex: 0,
    explanation:
      "Raising apogee while keeping perigee fixed increases the semi-major axis a = (r_p + r_a) / 2. Period grows as a^(3/2), and ε = −μ / (2a) moves closer to zero, so specific energy increases.",
  },
];

export interface LearningPathItem {
  id: string;
  index: string;
  title: string;
  meta: string;
  status: "live" | "planned";
  /** Route for a live lesson. Planned items have no route. */
  href?: string;
}

export const ORBITAL_MECHANICS_PATH: readonly LearningPathItem[] = [
  {
    id: "circular-orbits",
    index: "01",
    title: "How a circular orbit works",
    meta: "Introductory · about 10 minutes",
    status: "live",
    href: "/learn",
  },
  {
    id: "orbit-planes",
    index: "02",
    title: "Orbit planes, inclination, and ground tracks",
    meta: "Introductory · about 12 minutes",
    status: "live",
    href: "/learn/orbit-planes",
  },
  {
    id: "elliptical-orbits",
    index: "03",
    title: "Elliptical orbits and energy",
    meta: "Intermediate · about 14 minutes",
    status: "live",
    href: "/learn/elliptical-orbits",
  },
];

export const CIRCULAR_ORBIT_LESSON = {
  index: "01",
  title: "How a circular orbit works",
  summary:
    "Why a satellite does not fall straight down, what sets its speed and period, and how altitude and inclination change what it passes over.",
} as const;

export const ORBIT_PLANES_LESSON = {
  index: "02",
  title: "Orbit planes, inclination, and ground tracks",
  summary:
    "How inclination and RAAN set an orbit's plane, how that plane maps to latitude and longitude on a turning Earth, and how to read a ground track.",
} as const;

export const ELLIPTICAL_ORBIT_LESSON = {
  index: "03",
  title: "Elliptical orbits and energy",
  summary:
    "How eccentricity shapes a bound orbit, why speed changes from perigee to apogee, and why period and specific orbital energy depend only on the semi-major axis.",
} as const;
