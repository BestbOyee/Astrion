"use client";

import { useEffect, useMemo, useRef } from "react";
import type { RefObject } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { EARTH_ROTATION_RATE_RAD_S } from "@/modules/orbits";

const EARTH_TEXTURE_URL = "/textures/earth-blue-marble.jpg";

/**
 * Texture loader that tags the equirectangular image as sRGB before it is
 * returned to React. Use loader extensions/hooks for this instead of mutating
 * the texture during render.
 */
class EarthTextureLoader extends THREE.TextureLoader {
  override load(
    url: string,
    onLoad?: (texture: THREE.Texture<HTMLImageElement>) => void,
    onProgress?: (event: ProgressEvent) => void,
    onError?: (error: unknown) => void,
  ): THREE.Texture<HTMLImageElement> {
    return super.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        onLoad?.(texture);
      },
      onProgress,
      onError,
    );
  }
}

/**
 * Atmosphere rim shader. A slightly larger sphere with BackSide rendering
 * produces a halo around the Earth edge; depth testing hides the part of the
 * shell that sits behind the opaque Earth.
 */
const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying vec3 vNormal;

  void main() {
    float rim = pow(max(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.5);
    gl_FragColor = vec4(uColor, 1.0) * rim * 0.72;
  }
`;

interface EarthProps {
  simulationTimeRef: RefObject<number>;
  /** Called once after the Earth texture has loaded and the mesh is mounted. */
  onReady?: () => void;
}

export function Earth({ simulationTimeRef, onReady }: EarthProps) {
  const earthRef = useRef<THREE.Mesh>(null);
  const texture = useLoader(EarthTextureLoader, EARTH_TEXTURE_URL);

  const atmosphereUniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color("#4a9fe8") } }),
    [],
  );

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useFrame(() => {
    if (!earthRef.current) return;

    // Earth rotates eastward in the inertial frame at its sidereal rate.
    // Texture longitude 0 is aligned with the inertial +x axis at t = 0.
    earthRef.current.rotation.y =
      EARTH_ROTATION_RATE_RAD_S * simulationTimeRef.current;
  });

  return (
    <group>
      {/* One scene unit equals Earth's mean radius. */}
      <mesh ref={earthRef} name="Earth">
        <sphereGeometry args={[1, 64, 48]} />
        <meshStandardMaterial map={texture} roughness={0.9} metalness={0} />
      </mesh>

      <mesh name="Atmosphere" scale={1.07}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX_SHADER}
          fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
          uniforms={atmosphereUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
