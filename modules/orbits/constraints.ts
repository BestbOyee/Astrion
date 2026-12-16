/**
 * Small numeric constraint checks for engineering design requirements.
 *
 * These helpers compare already-calculated values with requirement limits.
 * They do not calculate orbital physics. Margins are positive when a
 * requirement is met and negative when it is missed; for a range, the margin
 * is measured to the nearest limit.
 */

export interface ConstraintCheck {
  /** True when the value satisfies the requirement. */
  meets: boolean;
  /** Positive inside the limit, zero on the boundary, negative outside. */
  margin: number;
}

function assertFinite(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

/** Check `value >= minimum`. */
export function checkMinimum(value: number, minimum: number): ConstraintCheck {
  assertFinite(value, "value");
  assertFinite(minimum, "minimum");
  return {
    meets: value >= minimum,
    margin: value - minimum,
  };
}

/** Check `value <= maximum`. */
export function checkMaximum(value: number, maximum: number): ConstraintCheck {
  assertFinite(value, "value");
  assertFinite(maximum, "maximum");
  return {
    meets: value <= maximum,
    margin: maximum - value,
  };
}

/** Check `minimum <= value <= maximum`. */
export function checkRange(
  value: number,
  minimum: number,
  maximum: number,
): ConstraintCheck {
  assertFinite(value, "value");
  assertFinite(minimum, "minimum");
  assertFinite(maximum, "maximum");
  if (minimum > maximum) {
    throw new RangeError("minimum must not be greater than maximum.");
  }
  return {
    meets: value >= minimum && value <= maximum,
    margin: Math.min(value - minimum, maximum - value),
  };
}
