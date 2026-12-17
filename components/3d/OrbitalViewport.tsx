"use client";

import { memo, Suspense, useEffect, useRef } from "react";
import type { ComponentRef, RefObject } from "react";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CircularOrbit } from "@/modules/orbits";
import { Earth } from "./Earth";
import { OrbitPath } from "./OrbitPath";
import { Satellite } from "./Satellite";
import { Starfield } from "./Starfield";
import { useCameraKeyboard } from "./useCameraKeyboard";

/** One scene unit is one Earth radius; camera sits about 5 radii from Earth. */
const INITIAL_CAMERA_POSITION: [number, number, number] = [2.6, 1.05, 4.25];

export interface ViewportSatellite {
  readonly id: string;
  readonly name: string;
  readonly color: string;
  readonly orbit: CircularOrbit;
}

interface CameraControllerProps {
  resetSignal: number;
}

/**
 * OrbitControls provides mouse and touch rotation plus zoom. Panning is
 * disabled so the Earth stays centred. A reset button increments resetSignal.
 */
function CameraController({ resetSignal }: CameraControllerProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const hasMounted = useRef(false);

  useCameraKeyboard(controlsRef);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      invalidate();
      return;
    }

    const controls = controlsRef.current;
    if (controls) {
      // OrbitControls saves its construction state as the reset target.
      controls.reset();
    } else {
      camera.position.set(...INITIAL_CAMERA_POSITION);
    }
    invalidate();
  }, [resetSignal, camera, invalidate]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.55}
      zoomSpeed={0.7}
      minDistance={2.5}
      maxDistance={8}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI - 0.15}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
    />
  );
}

interface SceneInvalidatorProps {
  invalidateSignal: number;
  selectedId: string | null;
  playing: boolean;
}

/**
 * When paused, the canvas uses frameloop="demand". These effects request a
 * frame after state changes that affect the image (selection, reset, play).
 */
function SceneInvalidator({
  invalidateSignal,
  selectedId,
  playing,
}: SceneInvalidatorProps) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [invalidate, invalidateSignal, selectedId, playing]);

  return null;
}

export interface OrbitalViewportProps {
  satellites: readonly ViewportSatellite[];
  /** Mutable simulation clock (seconds). Read once per frame; never triggers React renders. */
  simulationTimeRef: RefObject<number>;
  playing: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Increment to reset the camera to its starting view. */
  resetSignal: number;
  /** Increment to force a single frame while paused (used by simulation reset). */
  invalidateSignal: number;
  /** Called after the Earth texture has loaded and the scene is visible. */
  onSceneReady: () => void;
}

function OrbitalViewportComponent({
  satellites,
  simulationTimeRef,
  playing,
  selectedId,
  onSelect,
  resetSignal,
  invalidateSignal,
  onSceneReady,
}: OrbitalViewportProps) {
  const satelliteNames = satellites.map((satellite) => satellite.name).join(", ");

  return (
    <Canvas
      camera={{
        position: INITIAL_CAMERA_POSITION,
        fov: 36,
        near: 0.05,
        far: 160,
      }}
      dpr={[1, 1.75]}
      frameloop={playing ? "always" : "demand"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      // Touch drags on the globe rotate or zoom the camera; they must not
      // scroll the page. OrbitControls also sets this, but keep it explicit.
      style={{ touchAction: "none" }}
      className="rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal"
      data-camera-keyboard
      tabIndex={0}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      role="application"
      aria-roledescription="interactive 3D view"
      aria-describedby="viewport-help"
      aria-label={`3D scene of Earth with ${satellites.length} satellites on circular low Earth model orbits: ${satelliteNames}. Simulated position and orbital data are available in the satellite information panel.`}
    >
      <SceneInvalidator
        invalidateSignal={invalidateSignal}
        selectedId={selectedId}
        playing={playing}
      />
      <CameraController resetSignal={resetSignal} />

      <ambientLight intensity={0.62} />
      <directionalLight
        position={[5, 2.6, 4]}
        intensity={2.5}
        color="#fff4e2"
      />
      <directionalLight
        position={[-4, -2.5, -3]}
        intensity={0.28}
        color="#4a86c8"
      />

      <Starfield />

      <Suspense fallback={null}>
        <Earth simulationTimeRef={simulationTimeRef} onReady={onSceneReady} />
      </Suspense>

      {satellites.map((satellite) => (
        <OrbitPath
          key={satellite.id}
          orbit={satellite.orbit}
          color={satellite.color}
          highlighted={selectedId === satellite.id}
        />
      ))}
      {satellites.map((satellite) => (
        <Satellite
          key={satellite.id}
          name={satellite.name}
          color={satellite.color}
          orbit={satellite.orbit}
          simulationTimeRef={simulationTimeRef}
          selected={selectedId === satellite.id}
          onSelect={() => onSelect(satellite.id)}
        />
      ))}
    </Canvas>
  );
}

/**
 * Memoised so 10 Hz telemetry updates in the parent do not re-render the
 * canvas tree. The module is loaded with next/dynamic (ssr: false) by the
 * Explore experience, keeping Three.js out of the initial page bundle.
 */
export const OrbitalViewport = memo(OrbitalViewportComponent);
