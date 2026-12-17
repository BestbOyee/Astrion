"use client";

import * as THREE from "three";

const SOLAR_CELL_STRIPS = [-0.04, -0.013, 0.013, 0.04];

/**
 * Small stylised satellite model shared by the Explore scene and the Learn
 * scenes. The mesh is not to scale with Earth or the orbit spacing. `scale`
 * enlarges it so it stays visible when the camera is far from Earth.
 */
export function SatelliteModel({ scale = 1 }: { scale?: number }) {
  return (
    <group rotation={[0.42, 0.36, 0.16]} scale={scale}>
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
  );
}
