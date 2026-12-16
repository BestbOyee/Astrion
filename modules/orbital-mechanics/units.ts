/**
 * Unit conversions at the display boundary of the orbital mechanics engine.
 * Calculations use SI units (m, s, kg, N, J/kg); these helpers convert only
 * for user-facing controls, labels, and readouts.
 */

function assertFinite(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

/** Convert a length from kilometres to metres. */
export function kilometresToMetres(valueKm: number): number {
  assertFinite(valueKm, "valueKm");
  return valueKm * 1000;
}

/** Convert a length from metres to kilometres. */
export function metresToKilometres(valueM: number): number {
  assertFinite(valueM, "valueM");
  return valueM / 1000;
}

/** Convert a speed from metres per second to kilometres per second. */
export function metresPerSecondToKilometresPerSecond(valueMps: number): number {
  assertFinite(valueMps, "valueMps");
  return valueMps / 1000;
}

/** Convert a speed from kilometres per second to metres per second. */
export function kilometresPerSecondToMetresPerSecond(valueKps: number): number {
  assertFinite(valueKps, "valueKps");
  return valueKps * 1000;
}

/** Convert a time from seconds to minutes. */
export function secondsToMinutes(valueSeconds: number): number {
  assertFinite(valueSeconds, "valueSeconds");
  return valueSeconds / 60;
}

/** Convert a time from seconds to hours. */
export function secondsToHours(valueSeconds: number): number {
  assertFinite(valueSeconds, "valueSeconds");
  return valueSeconds / 3600;
}

/** Convert specific energy from joules per kilogram to megajoules per kilogram. */
export function joulesPerKilogramToMegajoulesPerKilogram(
  valueJPerKg: number,
): number {
  assertFinite(valueJPerKg, "valueJPerKg");
  return valueJPerKg / 1e6;
}

/** Convert a force from newtons to kilonewtons. */
export function newtonsToKilonewtons(valueN: number): number {
  assertFinite(valueN, "valueN");
  return valueN / 1000;
}

/** Convert an angle from degrees to radians. */
export function degreesToRadians(valueDeg: number): number {
  assertFinite(valueDeg, "valueDeg");
  return (valueDeg * Math.PI) / 180;
}

/** Convert an angle from radians to degrees. */
export function radiansToDegrees(valueRad: number): number {
  assertFinite(valueRad, "valueRad");
  return (valueRad * 180) / Math.PI;
}
