"use client";

import {
  memo,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import type { ComponentRef, RefObject } from "react";
import { Line, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  EARTH_MEAN_RADIUS_KM,
  eciToThreeScene,
  ellipsePlanePoints,
  ellipsePositionAtTime,
  stateAtTime,
  type CircularOrbit,
  type EllipticalOrbit,
} from "@/modules/orbits";
import { Earth } from "./Earth";
import { OrbitPath } from "./OrbitPath";
import { SatelliteModel } from "./SatelliteModel";
import { Starfield } from "./Starfield";
import { useCameraKeyboard } from "./useCameraKeyboard";

const FOV_DEG = 38;
const FIT_MARGIN = 1.25;
const CANVAS_CAMERA = {
  position: [0, 0, 6] as [number, number, number],
  fov: FOV_DEG,
  near: 0.05,
  far: 200,
};

/** Elevated three-quarter viewing direction, shared by the lesson scenes. */
const INITIAL_DIRECTION = new THREE.Vector3(0.62, 0.58, 1.12).normalize();

function fitDistance(fitRadius: number): number {
  const halfFovRad = THREE.MathUtils.degToRad(FOV_DEG / 2);
  return Math.max(3.4, (fitRadius * FIT_MARGIN) / Math.tan(halfFovRad));
}

interface LessonCameraProps {
  /** Largest distance from Earth's centre that must stay in view, in Earth radii. */
  fitRadius: number;
}

/**
 * OrbitControls gives drag/touch rotation and wheel/pinch zoom. The camera
 * keeps the user's viewing direction and refits its distance when the orbit
 * grows or shrinks, so the whole orbit stays visible.
 */
function LessonCamera({ fitRadius }: LessonCameraProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const distance = fitDistance(fitRadius);
  const directionRef = useRef(INITIAL_DIRECTION.clone());
  const hasPlaced = useRef(false);

  useCameraKeyboard(controlsRef);

  useLayoutEffect(() => {
    const controls = controlsRef.current;
    if (hasPlaced.current && controls) {
      // Keep the user's current viewing direction when the orbit refits.
      const offset = camera.position.clone().sub(controls.target);
      if (offset.lengthSq() > 1e-6) {
        directionRef.current.copy(offset.normalize());
      }
    } else {
      // First placement: use the elevated three-quarter direction, not the
      // horizontal Canvas starting position.
      directionRef.current.copy(INITIAL_DIRECTION);
      hasPlaced.current = true;
    }

    const nextPosition = directionRef.current
      .clone()
      .multiplyScalar(distance);
    if (controls) {
      controls.target.set(0, 0, 0);
      camera.position.copy(nextPosition);
      controls.update();
    } else {
      camera.position.copy(nextPosition);
    }
    invalidate();
  }, [distance, camera, invalidate]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.55}
      zoomSpeed={0.7}
      minDistance={1.6}
      maxDistance={Math.max(9, distance * 2.2)}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI - 0.15}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
    />
  );
}

interface SceneInvalidatorProps {
  orbit: CircularOrbit | EllipticalOrbit;
  playing: boolean;
  mode: string;
  invalidateSignal: number;
}

/**
 * Scenes use frameloop="demand" while paused. Request a frame whenever the
 * orbit, play state, or reset state changes.
 */
function SceneInvalidator({
  orbit,
  playing,
  mode,
  invalidateSignal,
}: SceneInvalidatorProps) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [invalidate, orbit, playing, mode, invalidateSignal]);

  return null;
}

/** Shared scene lights and stars. One scene unit is one Earth radius. */
function SceneBackdrop() {
  return (
    <>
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
      <Starfield count={520} />
    </>
  );
}

interface CircularSatelliteProps {
  orbit: CircularOrbit;
  simulationTimeRef: RefObject<number>;
  invalidateSignal: number;
  modelScale: number;
}

/** Satellite marker that follows the circular orbit model each frame. */
function CircularSatellite({
  orbit,
  simulationTimeRef,
  invalidateSignal,
  modelScale,
}: CircularSatelliteProps) {
  const groupRef = useRef<THREE.Group>(null);

  const place = () => {
    const group = groupRef.current;
    if (!group) return;
    const { positionKm } = stateAtTime(orbit, simulationTimeRef.current);
    const [x, y, z] = eciToThreeScene(positionKm);
    group.position.set(x, y, z);
  };

  useLayoutEffect(place, [orbit, simulationTimeRef, invalidateSignal]);
  useFrame(place);

  return (
    <group ref={groupRef} name="Lesson satellite">
      <SatelliteModel scale={modelScale} />
      <mesh>
        <sphereGeometry args={[0.022, 12, 12]} />
        <meshBasicMaterial color="#8ce2f7" toneMapped={false} />
      </mesh>
    </group>
  );
}

export interface LessonCircularSceneProps {
  orbit: CircularOrbit;
  /** "plane" adds Earth's equator ring, polar axis, and ascending node. */
  mode: "circular" | "plane";
  simulationTimeRef: RefObject<number>;
  playing: boolean;
  /** Changes when the clock resets so a paused scene redraws. */
  invalidateSignal: number;
}

function LessonCircularSceneComponent({
  orbit,
  mode,
  simulationTimeRef,
  playing,
  invalidateSignal,
}: LessonCircularSceneProps) {
  const fitRadius = orbit.radiusKm / EARTH_MEAN_RADIUS_KM;
  const modelScale = Math.max(1.8, fitRadius * 0.45);
  const referenceRadius = fitRadius * 1.03;

  const equatorPoints = useMemo(() => {
    const points: [number, number, number][] = [];
    const segments = 128;
    for (let index = 0; index <= segments; index += 1) {
      const angle = (index / segments) * Math.PI * 2;
      points.push([
        Math.cos(angle) * referenceRadius,
        0,
        Math.sin(angle) * referenceRadius,
      ]);
    }
    return points;
  }, [referenceRadius]);

  const axisLength = referenceRadius * 1.18;
  const nodePoint: [number, number, number] = [
    Math.cos(orbit.raanRad) * referenceRadius,
    0,
    -Math.sin(orbit.raanRad) * referenceRadius,
  ];

  const ariaLabel = `3D scene of Earth with a circular orbit at ${Math.round(orbit.altitudeKm)} kilometres altitude and ${orbit.inclinationDeg.toFixed(1)} degrees inclination${mode === "plane" ? ", with Earth's equatorial reference ring, polar axis, and ascending node" : ""}. Drag or use the arrow keys to rotate, and scroll, pinch, or use plus and minus to zoom.`;

  return (
    <Canvas
      camera={CANVAS_CAMERA}
      dpr={[1, 1.75]}
      frameloop={playing ? "always" : "demand"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "none" }}
      className="rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal"
      data-camera-keyboard
      tabIndex={0}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      role="application"
      aria-roledescription="interactive 3D view"
      aria-label={ariaLabel}
    >
      <SceneInvalidator
        orbit={orbit}
        playing={playing}
        mode={mode}
        invalidateSignal={invalidateSignal}
      />
      <LessonCamera fitRadius={fitRadius} />
      <SceneBackdrop />

      <Suspense fallback={null}>
        <Earth simulationTimeRef={simulationTimeRef} />
      </Suspense>

      <OrbitPath orbit={orbit} color="#7fe0f5" tubeRadius={0.0085} />

      {mode === "plane" ? (
        <>
          <Line
            points={equatorPoints}
            color="#dfb264"
            lineWidth={1.6}
            transparent
            opacity={0.7}
          />
          <Line
            points={[
              [0, -axisLength, 0],
              [0, axisLength, 0],
            ]}
            color="#9cc7e8"
            lineWidth={1}
            transparent
            opacity={0.35}
            dashed
            dashSize={0.05}
            gapSize={0.04}
          />
          <Line
            points={[
              [0, 0, 0],
              nodePoint,
            ]}
            color="#dfb264"
            lineWidth={1.4}
            transparent
            opacity={0.8}
          />
          <mesh position={nodePoint}>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshBasicMaterial color="#dfb264" toneMapped={false} />
          </mesh>
        </>
      ) : null}

      <CircularSatellite
        orbit={orbit}
        simulationTimeRef={simulationTimeRef}
        invalidateSignal={invalidateSignal}
        modelScale={modelScale}
      />
    </Canvas>
  );
}

export const LessonCircularScene = memo(LessonCircularSceneComponent);

interface EllipsePathProps {
  orbit: EllipticalOrbit;
  fitRadius: number;
}

/** Elliptical orbit path in Earth's equatorial scene plane (XZ). */
function EllipsePath({ orbit, fitRadius }: EllipsePathProps) {
  const tubeRadius = Math.max(0.008, fitRadius * 0.009);

  const geometry = useMemo(() => {
    const points = ellipsePlanePoints(orbit, 240)
      .slice(0, -1)
      .map((point) => {
        const [x, y, z] = eciToThreeScene({
          x: point.xKm,
          y: point.yKm,
          z: 0,
        });
        return new THREE.Vector3(x, y, z);
      });
    const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
    return new THREE.TubeGeometry(curve, 360, tubeRadius, 6, true);
  }, [orbit, tubeRadius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} name="Elliptical orbit path" renderOrder={1}>
      <meshBasicMaterial
        color="#7fe0f5"
        transparent
        opacity={0.95}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

interface EllipseSatelliteProps {
  orbit: EllipticalOrbit;
  simulationTimeRef: RefObject<number>;
  invalidateSignal: number;
  modelScale: number;
}

/** Satellite marker that follows the ellipse at the speed from Kepler's equation. */
function EllipseSatellite({
  orbit,
  simulationTimeRef,
  invalidateSignal,
  modelScale,
}: EllipseSatelliteProps) {
  const groupRef = useRef<THREE.Group>(null);

  const place = () => {
    const group = groupRef.current;
    if (!group) return;
    const point = ellipsePositionAtTime(orbit, simulationTimeRef.current);
    const [x, y, z] = eciToThreeScene({ x: point.xKm, y: point.yKm, z: 0 });
    group.position.set(x, y, z);
  };

  useLayoutEffect(place, [orbit, simulationTimeRef, invalidateSignal]);
  useFrame(place);

  return (
    <group ref={groupRef} name="Lesson satellite">
      <SatelliteModel scale={modelScale} />
      <mesh>
        <sphereGeometry args={[Math.max(0.022, modelScale * 0.016), 12, 12]} />
        <meshBasicMaterial color="#8ce2f7" toneMapped={false} />
      </mesh>
    </group>
  );
}

export interface LessonEllipseSceneProps {
  orbit: EllipticalOrbit;
  simulationTimeRef: RefObject<number>;
  playing: boolean;
  /** Changes when the clock resets so a paused scene redraws. */
  invalidateSignal: number;
}

function LessonEllipseSceneComponent({
  orbit,
  simulationTimeRef,
  playing,
  invalidateSignal,
}: LessonEllipseSceneProps) {
  const fitRadius = orbit.apogeeRadiusKm / EARTH_MEAN_RADIUS_KM;
  const modelScale = Math.max(1.8, fitRadius * 0.45);
  const dotRadius = Math.max(0.018, fitRadius * 0.014);

  const perigeeX = orbit.perigeeRadiusKm / EARTH_MEAN_RADIUS_KM;
  const apogeeX = -orbit.apogeeRadiusKm / EARTH_MEAN_RADIUS_KM;
  const dashSize = Math.max(0.04, fitRadius * 0.025);

  const ariaLabel = `3D scene of Earth at one focus of an elliptical orbit with perigee altitude ${Math.round(orbit.perigeeAltitudeKm)} kilometres and apogee altitude ${Math.round(orbit.apogeeAltitudeKm)} kilometres. Drag or use the arrow keys to rotate, and scroll, pinch, or use plus and minus to zoom.`;

  return (
    <Canvas
      camera={CANVAS_CAMERA}
      dpr={[1, 1.75]}
      frameloop={playing ? "always" : "demand"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "none" }}
      className="rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal"
      data-camera-keyboard
      tabIndex={0}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      role="application"
      aria-roledescription="interactive 3D view"
      aria-label={ariaLabel}
    >
      <SceneInvalidator
        orbit={orbit}
        playing={playing}
        mode="ellipse"
        invalidateSignal={invalidateSignal}
      />
      <LessonCamera fitRadius={fitRadius} />
      <SceneBackdrop />

      <Suspense fallback={null}>
        <Earth simulationTimeRef={simulationTimeRef} />
      </Suspense>

      <EllipsePath orbit={orbit} fitRadius={fitRadius} />

      {/* Line of apsides through perigee, Earth, and apogee. */}
      <Line
        points={[
          [apogeeX, 0, 0],
          [perigeeX, 0, 0],
        ]}
        color="#9cc7e8"
        lineWidth={1}
        transparent
        opacity={0.35}
        dashed
        dashSize={dashSize}
        gapSize={dashSize}
      />

      {/* Perigee and apogee markers. */}
      <mesh position={[perigeeX, 0, 0]}>
        <sphereGeometry args={[dotRadius, 16, 16]} />
        <meshBasicMaterial color="#7fe0f5" toneMapped={false} />
      </mesh>
      <mesh position={[apogeeX, 0, 0]}>
        <sphereGeometry args={[dotRadius, 16, 16]} />
        <meshBasicMaterial color="#dfb264" toneMapped={false} />
      </mesh>

      <EllipseSatellite
        orbit={orbit}
        simulationTimeRef={simulationTimeRef}
        invalidateSignal={invalidateSignal}
        modelScale={modelScale}
      />
    </Canvas>
  );
}

export const LessonEllipseScene = memo(LessonEllipseSceneComponent);
