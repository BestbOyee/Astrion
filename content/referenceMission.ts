import {
  createCircularOrbit,
  type CircularOrbitInput,
} from "@/modules/orbits";

/**
 * Reference satellite used by both the homepage visual and the Explore
 * viewport. This is an educational scenario inspired by the ISS orbit, not a
 * real mission and not a prediction of the ISS position.
 */
export const REFERENCE_MISSION = {
  id: "astrion-1",
  name: "ASTRION-1",
  role: "Reference satellite in low Earth orbit",
  orbitClass: "Low Earth orbit (LEO)",
  summary:
    "ASTRION-1 is a reference satellite for learning orbital mechanics. Its path is similar to the International Space Station's: about 420 km above the surface and inclined 51.6° to the equator.",
  orbitInput: {
    altitudeKm: 420,
    inclinationDeg: 51.6,
    raanDeg: 40,
    // Chosen so the satellite starts on the camera-facing side at t = 0.
    initialArgumentOfLatitudeDeg: 300,
  } satisfies CircularOrbitInput,
} as const;

export const REFERENCE_ORBIT = createCircularOrbit(
  REFERENCE_MISSION.orbitInput,
);
