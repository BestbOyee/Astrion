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

interface SatelliteProps {
  orbit: CircularOrbit;
  simulationTimeRef: RefObject<number>;
  selected: boolean;
  onSelect: () => void;
}

const SOLAR_CELL_STRIPS = [-0.04, -0.013, 0.013, 0.04];

/**
 * ASTRION-1 model. Position comes from the orbital model each frame.
 * The mesh is deliberately enlarged relative to Earth so it stays visible
 * and selectable on small screens (labelled "not to scale" in the UI).
 */
export function Satellite({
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
      name="ASTRION-1"
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <group rotation={[0.42, 0.36, 0.16]} scale={1.1}>
        {/* Main bus */}
        <mesh>
          <boxGeometry args={[0.064, 0.046, 0.046]} />
          <meshStandardMaterial
            color="#c8d4e2"
            metalness={0.72}
            roughness={0.34}
          />
        </mesh>

        {/* Gold foil band */}
        <mesh position={[0, 0.027, 0]}>
          <boxGeometry args={[0.052, 0.012, 0.036]} />
          <meshStandardMaterial
            color="#d2a34b"
            metalness={0.68}
            roughness={0.36}
          />
        </mesh>

        {/* Solar arrays */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.045, 0, 0]}>
              <boxGeometry args={[0.03, 0.006, 0.012]} />
              <meshStandardMaterial
                color="#9aa8b9"
                metalness={0.7}
                roughness={0.4}
              />
            </mesh>

            <mesh position={[side * 0.118, 0, 0]}>
              <boxGeometry args={[0.12, 0.005, 0.09]} />
              <meshStandardMaterial
                color="#1a5cab"
                metalness={0.55}
                roughness={0.26}
                emissive="#0a2a5e"
                emissiveIntensity={0.7}
              />
            </mesh>

            {SOLAR_CELL_STRIPS.map((stripPosition) => (
              <mesh
                key={stripPosition}
                position={[side * 0.118, 0.003, stripPosition]}
              >
                <boxGeometry args={[0.121, 0.0014, 0.0035]} />
                <meshBasicMaterial color="#86bce8" toneMapped={false} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Dish antenna facing away from Earth */}
        <mesh position={[0, -0.038, 0]}>
          <coneGeometry args={[0.025, 0.024, 18, 1, true]} />
          <meshStandardMaterial
            color="#d6e0ea"
            metalness={0.55}
            roughness={0.38}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Whip antenna */}
        <mesh position={[0.02, 0.036, -0.012]} rotation={[0, 0, -0.25]}>
          <cylinderGeometry args={[0.0016, 0.0016, 0.045, 6]} />
          <meshStandardMaterial
            color="#aebccd"
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* Oversized invisible hit target: easier selection on touch screens. */}
      <mesh>
        <sphereGeometry args={[0.24, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Screen-facing selection / hover ring. */}
      <Billboard>
        {selected ? (
          <mesh>
            <ringGeometry args={[0.235, 0.243, 48]} />
            <meshBasicMaterial
              color="#8ce2f7"
              transparent
              opacity={0.92}
              side={THREE.DoubleSide}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ) : null}
        {hovered && !selected ? (
          <mesh>
            <ringGeometry args={[0.235, 0.241, 48]} />
            <meshBasicMaterial
              color="#b7e9f8"
              transparent
              opacity={0.48}
              side={THREE.DoubleSide}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ) : null}
      </Billboard>
    </group>
  );
}
