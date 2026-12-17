export interface OrbitViewSettings {
  /** Draw the calculated orbit trajectory. */
  showTrajectory: boolean;
  /** Draw periapsis and apoapsis markers (elliptical orbits only). */
  showApsides: boolean;
  /** Draw a line from the central body centre to the spacecraft. */
  showRadius: boolean;
  /** Overlay the planned transfer and target orbit from the maneuver planner. */
  showManeuver: boolean;
}

export const DEFAULT_ORBIT_VIEW_SETTINGS: OrbitViewSettings = {
  showTrajectory: true,
  showApsides: true,
  showRadius: false,
  showManeuver: false,
};
