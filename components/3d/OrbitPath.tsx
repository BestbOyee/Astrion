"use client";

import { useEffect, useMemo } from "react";
import type {} from "@react-three/fiber";
import * as THREE from "three";
import {
  eciToThreeScene,
  orbitPathPoints,
  type CircularOrbit,
} from "@/modules/orbits";

/**
 * Orbit path drawn as a thin tube so it keeps a readable, consistent width
 * with depth testing (the far side is hidden when Earth blocks the view).
 */
export function OrbitPath({ orbit }: { orbit: CircularOrbit }) {
  const geometry = useMemo(() => {
    const points = orbitPathPoints(orbit, 240)
      .slice(0, -1)
      .map((positionKm) => {
        const [x, y, z] = eciToThreeScene(positionKm);
        return new THREE.Vector3(x, y, z);
      });

    const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
    return new THREE.TubeGeometry(curve, 360, 0.0062, 6, true);
  }, [orbit]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} name="Orbit path" renderOrder={1}>
      <meshBasicMaterial
        color="#86e2f8"
        transparent
        opacity={0.95}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
