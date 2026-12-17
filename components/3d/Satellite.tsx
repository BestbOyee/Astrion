"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Billboard, useCursor } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import {
  eciToThreeScene,
  stateAtTime,
  type CircularOrbit,
} from "@/modules/orbits";
import { SatelliteModel } from "./SatelliteModel";

interface SatelliteProps {
  /** Name used for the Three.js object and accessibility labels. */
  name: string;
  /** Accent colour for the marker ring, matching the orbit path. */
  color: string;
  orbit: CircularOrbit;
  simulationTimeRef: RefObject<number>;
  selected: boolean;
  onSelect: () => void;
}

/**
 * Satellite model. Position comes from the orbital model each frame.
 * The mesh is deliberately enlarged relative to Earth so it stays visible
 * and selectable on small screens (labelled "not to scale" in the UI).
 */
export function Satellite({
  name,
  color,
  orbit,
  simulationTimeRef,
  selected,
  onSelect,
}: SatelliteProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  // Place the satellite before the first painted frame. Reading the mutable
  // clock is only allowed in effects, never during render.
  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const state = stateAtTime(orbit, simulationTimeRef.current);
    const [x, y, z] = eciToThreeScene(state.positionKm);
    group.position.set(x, y, z);
  }, [orbit, simulationTimeRef]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    const state = stateAtTime(orbit, simulationTimeRef.current);
    const [x, y, z] = eciToThreeScene(state.positionKm);
    group.position.set(x, y, z);
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect();
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(false);
  };

  return (
    <group
      ref={groupRef}
      name={name}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <SatelliteModel scale={1.1} />

      {/* Oversized invisible hit target: easier selection on touch screens. */}
      <mesh>
        <sphereGeometry args={[0.24, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Screen-facing selection / hover ring in the satellite's colour. */}
      <Billboard>
        {selected ? (
          <mesh>
            <ringGeometry args={[0.235, 0.243, 48]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.95}
              side={THREE.DoubleSide}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ) : hovered ? (
          <mesh>
            <ringGeometry args={[0.235, 0.241, 48]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.7}
              side={THREE.DoubleSide}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ) : (
          <mesh>
            <ringGeometry args={[0.235, 0.239, 48]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.3}
              side={THREE.DoubleSide}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        )}
      </Billboard>
    </group>
  );
}
