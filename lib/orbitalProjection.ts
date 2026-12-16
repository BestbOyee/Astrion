import type { Vec3Kilometers } from "@/modules/orbits";

/**
 * Orthographic projection used by the 2D orbital schematics.
 *
 * This module only handles presentation geometry. Positions come from the
 * orbital model in `modules/orbits`; nothing here changes the physics.
 */
export interface ViewBasis {
  right: Vec3Kilometers;
  up: Vec3Kilometers;
  /** Unit vector pointing from the Earth toward the viewer. */
  towardViewer: Vec3Kilometers;
}

export interface ProjectedPoint {
  /** Horizontal screen offset from the Earth centre, px. +x is right. */
  x: number;
  /** Vertical screen offset from the Earth centre, px. +y is down (SVG). */
  y: number;
  /** dot(direction, towardViewer). Positive values are on the near side. */
  depth: number;
}

function dot(a: Vec3Kilometers, b: Vec3Kilometers): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a: Vec3Kilometers, b: Vec3Kilometers): Vec3Kilometers {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function magnitude(vector: Vec3Kilometers): number {
  return Math.hypot(vector.x, vector.y, vector.z);
}

function scale(vector: Vec3Kilometers, factor: number): Vec3Kilometers {
  return { x: vector.x * factor, y: vector.y * factor, z: vector.z * factor };
}

function assertVector(vector: Vec3Kilometers, name: string): void {
  if (
    !Number.isFinite(vector.x) ||
    !Number.isFinite(vector.y) ||
    !Number.isFinite(vector.z)
  ) {
    throw new RangeError(`${name} must contain finite coordinates.`);
  }
}

/**
 * Build a right-handed orthonormal view basis from a viewing direction.
 * The inertial +z axis (north) is treated as world up. If the viewing
 * direction is parallel to +z, a fixed fallback right vector is used.
 */
export function createViewBasis(direction: Vec3Kilometers): ViewBasis {
  assertVector(direction, "direction");
  const directionLength = magnitude(direction);
  if (directionLength === 0) {
    throw new RangeError("direction must not be the zero vector.");
  }
  const towardViewer = scale(direction, 1 / directionLength);

  const worldUp: Vec3Kilometers = { x: 0, y: 0, z: 1 };
  const crossRight = cross(worldUp, towardViewer);
  const right =
    magnitude(crossRight) < 1e-9
      ? { x: 1, y: 0, z: 0 }
      : scale(crossRight, 1 / magnitude(crossRight));

  const crossUp = cross(towardViewer, right);
  const up = scale(crossUp, 1 / magnitude(crossUp));

  return { right, up, towardViewer };
}

/**
 * Oblique view chosen so the reference orbit clears the Earth disc in the
 * 2D schematics while the orbital plane is still visibly inclined.
 */
export const SCHEMATIC_VIEW = createViewBasis({ x: 1.0, y: -0.12, z: 0.64 });

/**
 * Project a circular-orbit position onto a 2D schematic.
 *
 * Only the direction of the position vector is used, then scaled to
 * `orbitRadiusPx`. Schematics intentionally enlarge the orbit-to-Earth
 * spacing for clarity, so this is not a scale drawing.
 */
export function projectOrbitPosition(
  positionKm: Vec3Kilometers,
  orbitRadiusPx: number,
  basis: ViewBasis = SCHEMATIC_VIEW,
): ProjectedPoint {
  assertVector(positionKm, "positionKm");
  if (!Number.isFinite(orbitRadiusPx) || orbitRadiusPx <= 0) {
    throw new RangeError("orbitRadiusPx must be a positive finite number.");
  }

  const radius = magnitude(positionKm);
  if (radius === 0) {
    return { x: 0, y: 0, depth: 0 };
  }

  const direction = scale(positionKm, 1 / radius);
  return {
    x: dot(direction, basis.right) * orbitRadiusPx,
    // SVG y grows downward, so flip the upward component.
    y: -dot(direction, basis.up) * orbitRadiusPx,
    depth: dot(direction, basis.towardViewer),
  };
}
