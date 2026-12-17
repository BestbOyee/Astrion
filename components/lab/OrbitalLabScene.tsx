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
import { Billboard, Html, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BODY_VISUALS } from "@/content/orbitalLab";
import { formatFixed, formatNumber } from "@/lib/format";
import {
  getCentralBody,
  metresToKilometres,
  orbitPlanePointsM,
  propagateBoundOrbit,
  type BoundOrbit,
  type CentralBodyId,
  type ManeuverPath,
  type TransferPlan,
} from "@/modules/orbital-mechanics";
import { Starfield } from "@/components/3d/Starfield";
import { useCameraKeyboard } from "@/components/3d/useCameraKeyboard";
import type { OrbitViewSettings } from "./viewTypes";

const FOV_DEG = 38;
const FIT_MARGIN = 1.38;
const EARTH_TEXTURE_URL = "/textures/earth-blue-marble.jpg";

/** Initial viewing direction: an elevated three-quarter view of the orbital plane. */
const INITIAL_DIRECTION = new THREE.Vector3(0.55, 0.72, 1.15).normalize();

/** Stable Canvas camera props; CameraController moves and fits the camera. */
const CANVAS_CAMERA = {
  position: [0, 3, 6] as [number, number, number],
  fov: FOV_DEG,
  near: 0.05,
  far: 4000,
};

function fitDistanceFor(
  orbit: BoundOrbit,
  maneuverPlan?: TransferPlan | null,
): number {
  const largestRadiusM = maneuverPlan
    ? Math.max(
        orbit.apoapsisRadiusM,
        ...maneuverPlan.paths.map((path) => path.orbit.apoapsisRadiusM),
      )
    : orbit.apoapsisRadiusM;
  const radiusUnits = largestRadiusM / orbit.bodyMeanRadiusM;
  const halfFovRad = THREE.MathUtils.degToRad(FOV_DEG / 2);
  return Math.max(3.6, (radiusUnits * FIT_MARGIN) / Math.tan(halfFovRad));
}

class LabTextureLoader extends THREE.TextureLoader {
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
        texture.anisotropy = 4;
        onLoad?.(texture);
      },
      onProgress,
      onError,
    );
  }
}

function EarthSurface() {
  const texture = useLoader(LabTextureLoader, EARTH_TEXTURE_URL);
  return (
    <mesh name="Earth">
      <sphereGeometry args={[1, 64, 48]} />
      <meshStandardMaterial map={texture} roughness={0.9} metalness={0} />
    </mesh>
  );
}

function RockSurface({ color, name }: { color: string; name: string }) {
  return (
    <mesh name={name}>
      <sphereGeometry args={[1, 64, 48]} />
      <meshStandardMaterial color={color} roughness={0.95} metalness={0} />
    </mesh>
  );
}

/**
 * Central body rendered as a sphere. One scene unit equals the body's mean
 * radius, so orbit distances in scene units are proportional to the physical
 * model. The body does not spin because rotation is not part of the lab model.
 */
function CentralBody({ bodyId }: { bodyId: CentralBodyId }) {
  const visual = BODY_VISUALS[bodyId];
  const body = getCentralBody(bodyId);

  return (
    <group name={`${body.name} central body`}>
      <Suspense
        fallback={
          <mesh>
            <sphereGeometry args={[1, 32, 24]} />
            <meshBasicMaterial color={visual.color} />
          </mesh>
        }
      >
        {visual.useEarthTexture ? (
          <EarthSurface />
        ) : (
          <RockSurface color={visual.color} name={body.name} />
        )}
      </Suspense>

      {/* Subtle atmosphere rim so the body reads clearly against deep space. */}
      <mesh scale={1.065}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshBasicMaterial
          color={visual.glowColor}
          transparent
          opacity={bodyId === "earth" ? 0.2 : 0.13}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

interface CameraControllerProps {
  viewDistance: number;
  resetSignal: number;
}

/**
 * OrbitControls provides drag/touch rotation and wheel/pinch zoom. Panning is
 * disabled so the central body stays at the focus. When the orbit grows or
 * shrinks, the camera keeps its viewing direction but refits its distance so
 * the whole calculated trajectory stays visible. Reset restores the initial
 * direction at the current fit distance.
 */
function CameraController({ viewDistance, resetSignal }: CameraControllerProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const lastResetSignal = useRef(resetSignal);

  useCameraKeyboard(controlsRef);

  useLayoutEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const resetRequested = resetSignal !== lastResetSignal.current;
    lastResetSignal.current = resetSignal;

    const target = controls.target;
    const direction = resetRequested
      ? INITIAL_DIRECTION.clone()
      : camera.position.clone().sub(target).normalize();
    if (!Number.isFinite(direction.x) || direction.lengthSq() < 1e-8) {
      direction.copy(INITIAL_DIRECTION);
    }

    camera.position.copy(target).addScaledVector(direction, viewDistance);
    controls.update();
    invalidate();
  }, [viewDistance, resetSignal, camera, invalidate]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.6}
      zoomSpeed={0.75}
      minDistance={1.35}
      maxDistance={Math.max(12, viewDistance * 2.5)}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI - 0.12}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
    />
  );
}

function OrbitTrail({
  orbit,
  viewDistance,
}: {
  orbit: BoundOrbit;
  viewDistance: number;
}) {
  const geometry = useMemo(() => {
    const radiusUnits = orbit.bodyMeanRadiusM;
    // Geometry is sampled evenly in eccentric anomaly by the engine.
    const points = orbitPlanePointsM(orbit, 260)
      .slice(0, -1)
      .map((point) => {
        const x = point.xM / radiusUnits;
        const z = -point.yM / radiusUnits;
        return new THREE.Vector3(x, 0, z);
      });
    const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
    const tubeRadius = Math.min(0.032, Math.max(0.011, viewDistance * 0.0024));
    return new THREE.TubeGeometry(curve, 300, tubeRadius, 8, true);
  }, [orbit, viewDistance]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} name="Orbit trajectory" renderOrder={1}>
      <meshBasicMaterial
        color="#8ce8fb"
        transparent
        opacity={0.96}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

function ManeuverTrail({
  path,
  viewDistance,
}: {
  path: ManeuverPath;
  viewDistance: number;
}) {
  const geometry = useMemo(() => {
    const radiusUnits = path.orbit.bodyMeanRadiusM;
    const points = orbitPlanePointsM(path.orbit, 260)
      .slice(0, -1)
      .map((point) => {
        const x = point.xM / radiusUnits;
        const z = -point.yM / radiusUnits;
        return new THREE.Vector3(x, 0, z);
      });
    const curve = new THREE.CatmullRomCurve3(points, true, "centripetal");
    const tubeRadius = Math.min(
      0.022,
      Math.max(0.008, viewDistance * 0.0018),
    );
    return new THREE.TubeGeometry(curve, 260, tubeRadius, 8, true);
  }, [path, viewDistance]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      name={path.label}
      renderOrder={1}
      userData={{ role: path.role }}
    >
      <meshBasicMaterial
        color={path.role === "target" ? "#65d3a6" : "#dfb264"}
        transparent
        opacity={0.82}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

function ManeuverOverlay({
  maneuverPlan,
  viewDistance,
}: {
  maneuverPlan: TransferPlan;
  viewDistance: number;
}) {
  return (
    <group name="Planned maneuver">
      {maneuverPlan.paths.map((path) => (
        <ManeuverTrail
          key={path.id}
          path={path}
          viewDistance={viewDistance}
        />
      ))}
    </group>
  );
}

function ApsidesMarkers({
  orbit,
  viewDistance,
}: {
  orbit: BoundOrbit;
  viewDistance: number;
}) {
  if (orbit.classification !== "elliptical") return null;

  const radiusUnits = orbit.bodyMeanRadiusM;
  const periapsisX = orbit.periapsisRadiusM / radiusUnits;
  const apoapsisX = -orbit.apoapsisRadiusM / radiusUnits;
  const markerRadius = Math.min(0.22, Math.max(0.04, viewDistance * 0.009));
  const labelOffset = markerRadius * 3.2;

  return (
    <group name="Apsides markers">
      <mesh position={[periapsisX, 0, 0]} renderOrder={4}>
        <octahedronGeometry args={[markerRadius, 0]} />
        <meshBasicMaterial
          color="#65d3a6"
          toneMapped={false}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      <Html
        position={[periapsisX, labelOffset, 0]}
        center
        zIndexRange={[8, 0]}
        style={{ pointerEvents: "none" }}
      >
        <span
          className="pointer-events-none whitespace-nowrap rounded border bg-abyss/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]"
          style={{ borderColor: "rgba(101, 211, 166, 0.35)", color: "#8fe3c1" }}
        >
          Periapsis
        </span>
      </Html>

      <mesh position={[apoapsisX, 0, 0]} renderOrder={4}>
        <octahedronGeometry args={[markerRadius, 0]} />
        <meshBasicMaterial
          color="#dfb264"
          toneMapped={false}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      <Html
        position={[apoapsisX, labelOffset, 0]}
        center
        zIndexRange={[8, 0]}
        style={{ pointerEvents: "none" }}
      >
        <span
          className="pointer-events-none whitespace-nowrap rounded border bg-abyss/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]"
          style={{ borderColor: "rgba(223, 178, 100, 0.35)", color: "#ecc98b" }}
        >
          Apoapsis
        </span>
      </Html>
    </group>
  );
}

function RadiusVector({
  orbit,
  simulationTimeRef,
}: {
  orbit: BoundOrbit;
  simulationTimeRef: RefObject<number>;
}) {
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(6), 3),
    );
    const material = new THREE.LineBasicMaterial({
      color: "#8fb8d8",
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    return new THREE.Line(geometry, material);
  }, []);

  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  useLayoutEffect(() => {
    const state = propagateBoundOrbit(orbit, simulationTimeRef.current);
    const radiusUnits = orbit.bodyMeanRadiusM;
    const attribute = line.geometry.getAttribute("position") as THREE.BufferAttribute;
    attribute.setXYZ(0, 0, 0, 0);
    attribute.setXYZ(
      1,
      state.positionM.xM / radiusUnits,
      0,
      -state.positionM.yM / radiusUnits,
    );
    attribute.needsUpdate = true;
    line.geometry.computeBoundingSphere();
  }, [orbit, simulationTimeRef, line]);

  useFrame(() => {
    const state = propagateBoundOrbit(orbit, simulationTimeRef.current);
    const radiusUnits = orbit.bodyMeanRadiusM;
    const attribute = line.geometry.getAttribute("position") as THREE.BufferAttribute;
    attribute.setXYZ(0, 0, 0, 0);
    attribute.setXYZ(
      1,
      state.positionM.xM / radiusUnits,
      0,
      -state.positionM.yM / radiusUnits,
    );
    attribute.needsUpdate = true;
  });

  return <primitive object={line} frustumCulled={false} name="Radius line" />;
}

function SpacecraftMarker({
  orbit,
  simulationTimeRef,
  viewDistance,
}: {
  orbit: BoundOrbit;
  simulationTimeRef: RefObject<number>;
  viewDistance: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  // Marker size tracks the fitted view distance so it stays readable at every
  // orbit scale. The cap stops the marker from dominating wide ellipses. Orbit
  // geometry remains to scale; the marker is not to scale.
  const markerScale = Math.min(1.35, Math.max(0.22, viewDistance * 0.055));

  const updatePosition = () => {
    const group = groupRef.current;
    if (!group) return;
    const state = propagateBoundOrbit(orbit, simulationTimeRef.current);
    const radiusUnits = orbit.bodyMeanRadiusM;
    group.position.set(
      state.positionM.xM / radiusUnits,
      0,
      -state.positionM.yM / radiusUnits,
    );
  };

  useLayoutEffect(updatePosition, [orbit, simulationTimeRef]);
  useFrame(updatePosition);

  return (
    <group ref={groupRef} name="Spacecraft">
      <group rotation={[0.35, 0.45, 0.15]} scale={markerScale}>
        {/* Main body */}
        <mesh>
          <boxGeometry args={[0.12, 0.09, 0.08]} />
          <meshStandardMaterial
            color="#c8d4e2"
            metalness={0.7}
            roughness={0.35}
          />
        </mesh>
        {/* Gold thermal band */}
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[0.1, 0.025, 0.07]} />
          <meshStandardMaterial
            color="#d2a34b"
            metalness={0.65}
            roughness={0.4}
          />
        </mesh>
        {/* Solar arrays */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.13, 0, 0]}>
              <boxGeometry args={[0.1, 0.008, 0.03]} />
              <meshStandardMaterial
                color="#9aa8b9"
                metalness={0.65}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[side * 0.2, 0, 0]}>
              <boxGeometry args={[0.19, 0.012, 0.14]} />
              <meshStandardMaterial
                color="#1a5cab"
                metalness={0.5}
                roughness={0.28}
                emissive="#0a2a5e"
                emissiveIntensity={0.75}
              />
            </mesh>
            {[-0.045, 0, 0.045].map((strip) => (
              <mesh key={strip} position={[side * 0.2, 0.009, strip]}>
                <boxGeometry args={[0.18, 0.002, 0.008]} />
                <meshBasicMaterial color="#86bce8" toneMapped={false} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Antenna */}
        <mesh position={[0.04, -0.065, 0]}>
          <coneGeometry args={[0.032, 0.032, 16, 1, true]} />
          <meshStandardMaterial
            color="#d6e0ea"
            metalness={0.55}
            roughness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* HUD beacon ring: always visible so current position is clear even behind the body. */}
      <Billboard>
        <mesh renderOrder={10}>
          <ringGeometry
            args={[markerScale * 0.34, markerScale * 0.4, 40]}
          />
          <meshBasicMaterial
            color="#8ce2f7"
            transparent
            opacity={0.9}
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </Billboard>

    </group>
  );
}

function SceneInvalidator({
  invalidateSignal,
  orbit,
  playing,
  settings,
  maneuverPlan,
}: {
  invalidateSignal: number;
  orbit: BoundOrbit;
  playing: boolean;
  settings: OrbitViewSettings;
  maneuverPlan?: TransferPlan | null;
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [
    invalidate,
    invalidateSignal,
    orbit,
    playing,
    settings.showTrajectory,
    settings.showApsides,
    settings.showRadius,
    settings.showManeuver,
    settings,
    maneuverPlan,
  ]);

  return null;
}

export interface OrbitalLabSceneProps {
  orbit: BoundOrbit;
  simulationTimeRef: RefObject<number>;
  playing: boolean;
  /** Increment to restore the initial camera direction. */
  resetViewSignal: number;
  /** Increment when the paused clock resets so the scene redraws. */
  invalidateSignal: number;
  settings: OrbitViewSettings;
  maneuverPlan?: TransferPlan | null;
}

function OrbitalLabSceneComponent({
  orbit,
  simulationTimeRef,
  playing,
  resetViewSignal,
  invalidateSignal,
  settings,
  maneuverPlan = null,
}: OrbitalLabSceneProps) {
  const viewDistance = fitDistanceFor(orbit, maneuverPlan);
  const body = getCentralBody(orbit.bodyId);
  const periapsisAltitude = formatNumber(
    metresToKilometres(orbit.periapsisAltitudeM),
    0,
  );
  const shapeLabel =
    orbit.classification === "circular"
      ? "a circular orbit"
      : `an elliptical orbit with eccentricity ${formatFixed(orbit.eccentricity, 2)}, periapsis altitude ${periapsisAltitude} kilometres, and apoapsis altitude ${formatNumber(metresToKilometres(orbit.apoapsisAltitudeM), 0)} kilometres`;
  const maneuverLabel = maneuverPlan
    ? ` A planned ${maneuverPlan.kind === "hohmann" ? "Hohmann" : "bi-elliptic"} transfer to ${formatNumber(metresToKilometres(maneuverPlan.targetAltitudeM), 0)} kilometres altitude is overlaid.`
    : "";
  const sceneLabel =
    orbit.classification === "circular"
      ? `3D view of a satellite on a circular orbit around ${body.name} at ${periapsisAltitude} kilometres altitude.${maneuverLabel}`
      : `3D view of a satellite on ${shapeLabel} around ${body.name}.${maneuverLabel}`;

  return (
    <Canvas
      camera={CANVAS_CAMERA}
      dpr={[1, 1.75]}
      frameloop={playing ? "always" : "demand"}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ touchAction: "none" }}
      className="rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal"
      data-camera-keyboard
      tabIndex={0}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      role="application"
      aria-roledescription="interactive 3D view"
      aria-describedby="lab-viewport-help"
      aria-label={`${sceneLabel} Drag or use the arrow keys to rotate the camera; scroll, pinch, or use plus and minus to zoom. Simulated position and calculated results are in the overlay and results panel.`}
    >
      <SceneInvalidator
        invalidateSignal={invalidateSignal}
        orbit={orbit}
        playing={playing}
        settings={settings}
        maneuverPlan={maneuverPlan}
      />
      <CameraController
        viewDistance={viewDistance}
        resetSignal={resetViewSignal}
      />

      <Starfield count={650} />

      <ambientLight intensity={0.5} />
      <directionalLight
        position={[5, 3.5, 4]}
        intensity={2.6}
        color="#fff4e2"
      />
      <directionalLight
        position={[-4, -2.5, -3]}
        intensity={0.35}
        color="#4a86c8"
      />

      <CentralBody bodyId={orbit.bodyId} />

      {maneuverPlan ? (
        <ManeuverOverlay
          maneuverPlan={maneuverPlan}
          viewDistance={viewDistance}
        />
      ) : null}

      {settings.showTrajectory ? (
        <OrbitTrail orbit={orbit} viewDistance={viewDistance} />
      ) : null}
      {settings.showApsides ? (
        <ApsidesMarkers orbit={orbit} viewDistance={viewDistance} />
      ) : null}
      {settings.showRadius ? (
        <RadiusVector orbit={orbit} simulationTimeRef={simulationTimeRef} />
      ) : null}

      <SpacecraftMarker
        orbit={orbit}
        simulationTimeRef={simulationTimeRef}
        viewDistance={viewDistance}
      />
    </Canvas>
  );
}

/** Memoised so 10 Hz readout refresh does not re-render the Three.js tree. */
export const OrbitalLabScene = memo(OrbitalLabSceneComponent);
