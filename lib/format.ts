/** Display formatting for scientific values. Formatting never changes the underlying model. */

export function formatFixed(value: number, digits = 1): string {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}

/** Fixed-decimal number with grouping separators, e.g. 35,793 or 1,436.1. */
export function formatNumber(value: number, digits = 0): string {
  return Number.isFinite(value)
    ? value.toLocaleString("en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })
    : "—";
}

export function formatPeriodMinutes(periodSeconds: number): string {
  return Number.isFinite(periodSeconds) ? (periodSeconds / 60).toFixed(1) : "—";
}

/** Format elapsed simulation seconds as HH:MM:SS (hours may exceed two digits). */
export function formatElapsed(totalSeconds: number): string {
  const safeSeconds =
    Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 0;
  const wholeSeconds = Math.floor(safeSeconds);
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const seconds = wholeSeconds % 60;

  return [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function formatLatitude(degrees: number): string {
  if (!Number.isFinite(degrees)) return "—";
  const hemisphere = degrees >= 0 ? "N" : "S";
  const rounded = Math.abs(degrees).toFixed(1);
  // Avoid showing "-0.0" near the equator.
  return `${Number(rounded) === 0 ? "0.0" : rounded}° ${hemisphere}`;
}

export function formatLongitude(degrees: number): string {
  if (!Number.isFinite(degrees)) return "—";
  const hemisphere = degrees >= 0 ? "E" : "W";
  const rounded = Math.abs(degrees).toFixed(1);
  return `${Number(rounded) === 0 ? "0.0" : rounded}° ${hemisphere}`;
}

export function formatDegrees(degrees: number, digits = 1): string {
  return Number.isFinite(degrees) ? `${degrees.toFixed(digits)}°` : "—";
}
