/**
 * Mission requirements for the first interactive challenge. The model and
 * requirement checks are validated by tests; this file holds only the brief
 * data and numeric limits.
 */
export const POLAR_OBSERVER_CHALLENGE = {
  id: "polar-climate-observer",
  index: "01",
  title: "Design a polar climate observer",
  summary:
    "Choose a circular orbit for a satellite that monitors ice, snow, and clouds near both poles. Balance altitude, coverage, and revisit rate against four mission requirements.",
  mission:
    "A small climate satellite must measure ice, snow, and clouds near both poles. Its camera can see a wide swath, but the spacecraft bus, ground-station schedule, and daily climate update all place limits on the orbit. Pick an altitude and an inclination that satisfy every requirement.",
  context:
    "RAAN does not change the latitude range, period, or number of orbits per day, so this brief leaves it fixed at 0°. All checks use the same circular, spherical-Earth model as Learn and Experiment.",
  limits: {
    altitudeKm: {
      min: 450,
      max: 900,
      step: 5,
      initial: 800,
      minLabel: "450 km",
      maxLabel: "900 km",
    },
    inclinationDeg: {
      min: 0,
      max: 180,
      step: 0.5,
      initial: 45,
      minLabel: "0°",
      maxLabel: "180°",
    },
  },
  requirements: {
    altitudeKm: { min: 550, max: 850 },
    peakLatitudeDeg: { min: 88 },
    periodMinutes: { min: 97, max: 101 },
    orbitsPerDay: { min: 14.5 },
  },
  requirementNotes: {
    altitudeKm:
      "Keeps the satellite inside the useful range for the camera and limits atmospheric drag.",
    peakLatitudeDeg:
      "The camera must cover polar ice and snow in both hemispheres.",
    periodMinutes:
      "The orbit must line up with the ground-station pass schedule.",
    orbitsPerDay:
      "The mission needs frequent passes for daily climate updates.",
  },
  example: {
    altitudeKm: 680,
    inclinationDeg: 90,
  },
} as const;
