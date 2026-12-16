import { describe, expect, it } from "vitest";
import {
  createViewBasis,
  projectOrbitPosition,
  SCHEMATIC_VIEW,
} from "@/lib/orbitalProjection";
import {
  createCircularOrbit,
  orbitPathPoints,
  type Vec3Kilometers,
} from "@/modules/orbits";

function dot(a: Vec3Kilometers, b: Vec3Kilometers): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function magnitude(vector: Vec3Kilometers): number {
  return Math.hypot(vector.x, vector.y, vector.z);
}

describe("createViewBasis", () => {
  it("returns an orthonormal right-handed basis", () => {
    const basis = createViewBasis({ x: 0.8, y: -0.3, z: 0.5 });

    expect(magnitude(basis.right)).toBeCloseTo(1, 12);
    expect(magnitude(basis.up)).toBeCloseTo(1, 12);
    expect(magnitude(basis.towardViewer)).toBeCloseTo(1, 12);

    expect(dot(basis.right, basis.up)).toBeCloseTo(0, 12);
    expect(dot(basis.right, basis.towardViewer)).toBeCloseTo(0, 12);
    expect(dot(basis.up, basis.towardViewer)).toBeCloseTo(0, 12);

    // right x up = towardViewer for a right-handed view basis.
    const rightCrossUp = {
      x: basis.right.y * basis.up.z - basis.right.z * basis.up.y,
      y: basis.right.z * basis.up.x - basis.right.x * basis.up.z,
      z: basis.right.x * basis.up.y - basis.right.y * basis.up.x,
    };
    expect(dot(rightCrossUp, basis.towardViewer)).toBeCloseTo(1, 12);
  });

  it("handles a view direction parallel to the north axis", () => {
    const basis = createViewBasis({ x: 0, y: 0, z: 1 });

    expect(basis.right).toEqual({ x: 1, y: 0, z: 0 });
    expect(basis.towardViewer.z).toBeCloseTo(1, 12);
    expect(magnitude(basis.up)).toBeCloseTo(1, 12);
  });

  it.each([
    { x: 0, y: 0, z: 0 },
    { x: Number.NaN, y: 0, z: 1 },
    { x: 1, y: Infinity, z: 0 },
  ])("rejects invalid view direction %o", (direction) => {
    expect(() => createViewBasis(direction)).toThrow(RangeError);
  });
});

describe("projectOrbitPosition", () => {
  const orbit = createCircularOrbit({
    altitudeKm: 420,
    inclinationDeg: 51.6,
    raanDeg: 40,
    initialArgumentOfLatitudeDeg: 300,
  });

  it("keeps every projected point on the schematic orbit radius", () => {
    const radiusPx = 200;
    for (const point of orbitPathPoints(orbit, 24)) {
      const projected = projectOrbitPosition(point, radiusPx);
      expect(Math.hypot(projected.x, projected.y)).toBeLessThanOrEqual(
        radiusPx + 1e-9,
      );
      // Projection of a unit vector has length sqrt(1 - depth^2).
      expect(Math.hypot(projected.x, projected.y)).toBeCloseTo(
        radiusPx * Math.sqrt(Math.max(0, 1 - projected.depth ** 2)),
        8,
      );
      expect(projected.depth).toBeGreaterThanOrEqual(-1);
      expect(projected.depth).toBeLessThanOrEqual(1);
    }
  });

  it("places the inertial north pole toward the top of the SVG", () => {
    const north = projectOrbitPosition({ x: 0, y: 0, z: 1 }, 100);
    expect(north.y).toBeLessThan(0);
    expect(north.x).toBeCloseTo(0, 9);
  });

  it("is independent of the position vector length", () => {
    const unit = projectOrbitPosition({ x: 3, y: 4, z: 0 }, 150);
    const scaledVector = projectOrbitPosition({ x: 300, y: 400, z: 0 }, 150);

    expect(scaledVector.x).toBeCloseTo(unit.x, 10);
    expect(scaledVector.y).toBeCloseTo(unit.y, 10);
    expect(scaledVector.depth).toBeCloseTo(unit.depth, 10);
  });

  it("exposes the default oblique schematic view", () => {
    expect(SCHEMATIC_VIEW.towardViewer.z).toBeGreaterThan(0);
    expect(SCHEMATIC_VIEW.towardViewer.y).toBeLessThan(0);
  });

  it("rejects invalid radii and positions", () => {
    expect(() =>
      projectOrbitPosition({ x: 1, y: 0, z: 0 }, 0),
    ).toThrow(RangeError);
    expect(() =>
      projectOrbitPosition({ x: 1, y: 0, z: 0 }, Number.NaN),
    ).toThrow(RangeError);
    expect(() =>
      projectOrbitPosition({ x: Number.NaN, y: 0, z: 0 }, 100),
    ).toThrow(RangeError);
  });
});
