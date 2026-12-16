"use client";

import { useEffect, useMemo } from "react";
import type {} from "@react-three/fiber";
import * as THREE from "three";

/** Small deterministic PRNG so the star field is identical on every load. */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

interface StarfieldProps {
  count?: number;
}

/** Lightweight star field built from a single Points draw call. */
export function Starfield({ count = 700 }: StarfieldProps) {
  const geometry = useMemo(() => {
    const random = createSeededRandom(0x41535452);
    const positions = new Float32Array(count * 3);

    for (let index = 0; index < count; index += 1) {
      // Uniform direction on a sphere, radius 28–52 scene units.
      const vertical = random() * 2 - 1;
      const angle = random() * Math.PI * 2;
      const horizontal = Math.sqrt(1 - vertical * vertical);
      const radius = 28 + random() * 24;

      positions[index * 3] = radius * horizontal * Math.cos(angle);
      positions[index * 3 + 1] = radius * vertical;
      positions[index * 3 + 2] = radius * horizontal * Math.sin(angle);
    }

    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    return starGeometry;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry} frustumCulled={false} name="Starfield">
      <pointsMaterial
        color="#cfe2fa"
        size={0.12}
        sizeAttenuation
        transparent
        opacity={0.65}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}
