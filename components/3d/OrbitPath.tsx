"use client";

import { useEffect, useMemo } from "react";
import type {} from "@react-three/fiber";
import * as THREE from "three";
import {
  eciToThreeScene,
  orbitPathPoints,
  type CircularOrbit,
} from "@/modules/orbits";

interface OrbitPathProps {
  orbit: CircularOrbit;
  color?: string;
  /** Selected orbits are drawn brighter than the others. */
  highlighted?: boolean;
  /** Tube radius in Earth-radius scene units. */
  tubeRadius?: number;
}

/**
 * Orbit path drawn as a thin tube so it keeps a readable, consistent width
 * with depth testing (the far side is hidden when Earth blocks the view).
 */
export function OrbitPath({
  orbit,
  color = "#86e2f8",
  highlighted = true,
  tubeRadius = 0.0062,
}: OrbitPathProps) {
  const geometry = useMemo(() => {
    const points = orbitPathPoints(orbit, 240)
      .slice(0, -1)
      .map((positionKm) => {
        const [x, y, z] = eciToThreeScene(positionKm);
        return new THREE.Vector3(x, y, z);
      });

    const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
    return new THREE.TubeGeometry(curve, 360, tubeRadius, 6, true);
  }, [orbit, tubeRadius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} name="Orbit path" renderOrder={1}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={highlighted ? 0.95 : 0.42}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
