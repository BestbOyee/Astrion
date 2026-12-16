/**
 * Physical constants for the ASTRION two-body orbital model.
 *
 * Units: kilometres (km), seconds (s), radians (rad).
 * Values are standard geodetic/astronomical constants used in educational
 * orbital mechanics. The model treats Earth as a sphere of mean radius.
 */
export const EARTH_MU_KM3_S2 = 398600.4418;
// ^ Geocentric gravitational parameter (GM) of Earth, km^3 / s^2.

export const EARTH_MEAN_RADIUS_KM = 6371.0;
// ^ IUGG mean Earth radius, km. Equatorial radius (6378.137 km) is not used
//   because the educational model is spherical.

export const EARTH_ROTATION_RATE_RAD_S = 7.2921159e-5;
// ^ Earth's sidereal rotation rate, rad / s.

export const MIN_CIRCULAR_ALTITUDE_KM = 100;
// ^ Lower validation bound (Kármán line). Sustained circular orbits below this
//   altitude are not physically realistic because of atmospheric drag.

export const MAX_CIRCULAR_ALTITUDE_KM = 100000;
// ^ Upper validation bound. Keeps inputs in a physically meaningful range.
