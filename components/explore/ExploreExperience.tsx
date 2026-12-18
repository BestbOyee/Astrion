"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import { REFERENCE_MISSION, REFERENCE_ORBIT } from "@/content/referenceMission";
import {
  EXPLORE_SATELLITES,
  getExploreSatellite,
} from "@/content/exploreSatellites";
import { stateAtTime } from "@/modules/orbits";
import { useOrbitSimulation } from "@/lib/hooks/useOrbitSimulation";
import { useSceneVisibility } from "@/lib/hooks/useSceneVisibility";
import { useWebGL2Support } from "@/lib/hooks/useWebGL2Support";
import { WebGLBoundary } from "@/components/3d/WebGLBoundary";
import { Button } from "@/components/ui/Button";
import { CrosshairIcon, RotateCcwIcon } from "@/components/ui/Icons";
import { FallbackOrbitView } from "./FallbackOrbitView";
import { OrbitInfoPanel } from "./OrbitInfoPanel";
import { SatellitePicker } from "./SatellitePicker";
import { SimulationControls } from "./SimulationControls";

/**
 * Three.js is loaded only in the browser and only when the user opens Explore.
 * `ssr: false` keeps WebGL and Three.js out of the server render and the
 * homepage bundle.
 */
const OrbitalViewport = dynamic(
  () =>
    import("@/components/3d/OrbitalViewport").then(
      (module) => module.OrbitalViewport,
    ),
  { ssr: false, loading: () => null },
);

type ViewportMode = "checking" | "3d" | "fallback";

const SPINNER_CLASSES =
  "h-3.5 w-3.5 animate-spin rounded-full border border-line-strong border-t-signal";

export function ExploreExperience({
  initialSelectedId = null,
}: {
  initialSelectedId?: string | null;
}) {
  const webglSupported = useWebGL2Support();
  const [forceFallback, setForceFallback] = useState(false);
  const [userViewMode, setUserViewMode] = useState<"2d" | "3d">("3d");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId,
  );
  const [sceneReady, setSceneReady] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const viewportVisible = useSceneVisibility(viewportRef);

  const canUse3D = webglSupported === true && !forceFallback;
  const mode: ViewportMode =
    webglSupported === null
      ? "checking"
      : canUse3D && userViewMode !== "2d"
        ? "3d"
        : "fallback";
  const manual2D = canUse3D && userViewMode === "2d";

  const {
    timeRef,
    telemetry,
    playing,
    togglePlaying,
    reset,
    timeScale,
    setTimeScale,
    reducedMotion,
    revision,
  } = useOrbitSimulation({
    orbit: REFERENCE_ORBIT,
    initialTimeScale: 60,
    telemetryIntervalMs: 100,
    active: viewportVisible,
  });

  const activeSatellite = getExploreSatellite(selectedId);
  const referenceSelected = selectedId === REFERENCE_MISSION.id;

  // The shared clock drives every satellite. Simulated readouts for the active
  // satellite come from the same elapsed simulation time as the 3D scene.
  const activeTelemetry = useMemo(() => {
    const elapsedSeconds = telemetry.elapsedSeconds;
    return {
      ...stateAtTime(activeSatellite.orbit, elapsedSeconds),
      elapsedSeconds,
      orbitCount: Math.floor(elapsedSeconds / activeSatellite.orbit.periodSeconds),
    };
  }, [activeSatellite, telemetry.elapsedSeconds]);

  const handleSelectSatellite = useCallback(
    (id: string) => setSelectedId(id),
    [],
  );
  const handleToggleSatellite = useCallback(
    (id: string) => setSelectedId((current) => (current === id ? null : id)),
    [],
  );
  const handleSelectToggle = useCallback(() => {
    setSelectedId((current) =>
      current === REFERENCE_MISSION.id ? null : REFERENCE_MISSION.id,
    );
  }, []);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleFallback = useCallback(() => setForceFallback(true), []);
  const handleResetView = useCallback(
    () => setResetSignal((value) => value + 1),
    [],
  );
  const handleShow2D = useCallback(() => setUserViewMode("2d"), []);
  const handleShow3D = useCallback(() => {
    setUserViewMode("3d");
    // Show the loading overlay again while the 3D scene remounts.
    setSceneReady(false);
  }, []);

  const showSceneChrome = mode !== "checking";
  const showCanvasLoader = mode === "3d" && !sceneReady;

  return (
    <section aria-label="Earth orbit viewport" className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-6">
      <div className="min-w-0">
        <div className="overflow-hidden surface-card">
          <div
            ref={viewportRef}
            className="space-backdrop relative h-[430px] overflow-hidden sm:h-[520px] lg:h-[590px] xl:h-[630px]"
          >
            {mode === "checking" ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                  <span aria-hidden="true" className={SPINNER_CLASSES} />
                  Preparing viewport
                </p>
              </div>
            ) : null}

            {mode === "fallback" ? (
              <FallbackOrbitView
                satellites={EXPLORE_SATELLITES}
                selectedId={selectedId}
                elapsedSeconds={telemetry.elapsedSeconds}
              />
            ) : null}

            {mode === "3d" ? (
              <WebGLBoundary
                onError={handleFallback}
                fallback={
                  <div className="absolute inset-0 flex items-center justify-center px-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                    Switching to the 2D schematic…
                  </div>
                }
              >
                <OrbitalViewport
                  satellites={EXPLORE_SATELLITES}
                  simulationTimeRef={timeRef}
                  playing={playing && viewportVisible}
                  selectedId={selectedId}
                  onSelect={handleSelectSatellite}
                  resetSignal={resetSignal}
                  invalidateSignal={revision}
                  onSceneReady={handleSceneReady}
                />
              </WebGLBoundary>
            ) : null}

            {showCanvasLoader ? (
              <div
                role="status"
                className="absolute inset-0 z-10 flex items-center justify-center bg-abyss/80 backdrop-blur-[2px]"
              >
                <p className="flex items-center gap-3 rounded-full border border-line/70 bg-abyss/85 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-mist">
                  <span aria-hidden="true" className={SPINNER_CLASSES} />
                  Loading Earth model
                </p>
              </div>
            ) : null}

            {showSceneChrome ? (
              <>
                <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
                  <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                    {mode === "fallback" ? (
                      <span className="hidden rounded-lg border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-mist backdrop-blur-sm sm:inline-flex">
                        2D schematic
                      </span>
                    ) : (
                      <span className="hidden rounded-lg border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-mist backdrop-blur-sm sm:inline-flex">
                        3D viewport · inertial frame
                      </span>
                    )}

                    {canUse3D ? (
                      <button
                        type="button"
                        onClick={mode === "3d" ? handleShow2D : handleShow3D}
                        aria-label={
                          mode === "3d"
                            ? "Switch to 2D schematic view"
                            : "Switch to 3D Earth view"
                        }
                        className="rounded-lg border border-line-strong bg-abyss/80 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-signal backdrop-blur-sm transition-colors hover:border-signal/55 hover:bg-signal/[0.08]"
                      >
                        {mode === "3d" ? (
                          <>
                            <span className="sm:hidden">2D view</span>
                            <span className="hidden sm:inline">2D schematic</span>
                          </>
                        ) : (
                          <>
                            <span className="sm:hidden">3D view</span>
                            <span className="hidden sm:inline">Back to 3D</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="rounded-lg border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-mist backdrop-blur-sm sm:hidden">
                        2D schematic
                      </span>
                    )}
                  </div>

                  <div className="pointer-events-auto flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-abyss/80 backdrop-blur-sm"
                      aria-pressed={referenceSelected}
                      aria-label={
                        referenceSelected
                          ? `Deselect satellite ${REFERENCE_MISSION.name}`
                          : `Select satellite ${REFERENCE_MISSION.name}`
                      }
                      onClick={handleSelectToggle}
                    >
                      <CrosshairIcon className="h-4 w-4" />
                      <span className="sm:hidden">
                        {referenceSelected ? "Deselect" : "Select"}
                      </span>
                      <span className="hidden sm:inline">
                        {referenceSelected
                          ? `Deselect ${REFERENCE_MISSION.name}`
                          : `Select ${REFERENCE_MISSION.name}`}
                      </span>
                    </Button>

                    {mode === "3d" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="bg-abyss/80 backdrop-blur-sm"
                        onClick={handleResetView}
                        aria-label="Reset camera view"
                        title="Reset view"
                      >
                        <RotateCcwIcon className="h-4 w-4" />
                        <span className="sm:hidden">Reset</span>
                        <span className="hidden sm:inline">Reset view</span>
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-3 sm:p-4">
                  <div className="flex items-center gap-4 rounded-lg border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-mist backdrop-blur-sm">
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-px w-4 bg-signal"
                      />
                      Orbit
                    </span>
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: activeSatellite.color }}
                      />
                      {activeSatellite.name}
                    </span>
                  </div>
                  {mode === "3d" ? (
                    <span className="hidden rounded-lg border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[11px] tracking-[0.02em] text-dim backdrop-blur-sm md:inline">
                      Drag or arrow keys rotate · Scroll or pinch to zoom
                    </span>
                  ) : null}
                </div>
              </>
            ) : null}
          </div>

          <SimulationControls
            playing={playing}
            onTogglePlaying={togglePlaying}
            timeScale={timeScale}
            onTimeScaleChange={setTimeScale}
            onReset={reset}
            elapsedSeconds={telemetry.elapsedSeconds}
            orbitCount={telemetry.orbitCount}
            disabled={mode === "checking"}
          />

          {reducedMotion && !playing ? (
            <p className="border-t border-line/60 px-4 py-3 text-xs leading-5 text-mist sm:px-5">
              Motion is paused because your device requests reduced motion.
              Press <span className="font-medium text-frost">Play</span> to run
              the simulation.
            </p>
          ) : null}
        </div>

        <SatellitePicker
          satellites={EXPLORE_SATELLITES}
          selectedId={selectedId}
          onToggle={handleToggleSatellite}
        />

        {mode === "3d" ? (
          <p className="mt-3 px-1 text-xs leading-5 text-dim md:hidden">
            Drag to rotate · Pinch to zoom · Tap the satellite to select it.
          </p>
        ) : null}

        {mode === "fallback" ? (
          manual2D ? (
            <div
              role="status"
              className="mt-4 flex flex-col gap-1 rounded-xl border border-signal/25 bg-signal/[0.045] px-4 py-3.5 text-sm leading-6 text-mist sm:flex-row sm:gap-3"
            >
              <span className="shrink-0 pt-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal">
                2D view
              </span>
              <p>
                <span className="font-medium text-frost">
                  You are using the 2D schematic.
                </span>{" "}
                It shows the same calculated orbit and simulated satellite position
                as the 3D view. Use the view button above the card to return to
                3D.
              </p>
            </div>
          ) : (
            <div
              role="status"
              className="mt-4 flex flex-col gap-1 rounded-xl border border-warning/25 bg-warning/[0.045] px-4 py-3.5 text-sm leading-6 text-mist sm:flex-row sm:gap-3"
            >
              <span className="shrink-0 pt-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-warning">
                2D fallback
              </span>
              <p>
                <span className="font-medium text-frost">
                  3D view unavailable on this device.
                </span>{" "}
                The schematic shows the same calculated orbit and simulated
                satellite position. Rotation and zoom need WebGL 2. The
                simulation controls and information panel still work.
              </p>
            </div>
          )
        ) : null}
      </div>

      <OrbitInfoPanel
        satellite={activeSatellite}
        selected={selectedId !== null}
        telemetry={activeTelemetry}
      />

      <p id="viewport-help" className="sr-only">
        Interactive view. Drag, or use one finger, to rotate. Scroll or pinch
        to zoom. When the view is focused, use the arrow keys to rotate and
        plus or minus to zoom. The scene shows {EXPLORE_SATELLITES.length}
        satellites. Use the buttons above the viewport to select ASTRION-1,
        reset the view, or switch between the 3D scene and a 2D schematic. Use
        the satellite list under the viewport, or click a satellite in the 3D
        scene, to select any satellite. Keyboard users can reach all of those
        actions with the buttons.
      </p>

      <p className="sr-only" role="status" aria-live="polite">
        {selectedId !== null
          ? `${activeSatellite.name} selected. Its information panel is highlighted.`
          : `No satellite selected. The information panel shows the default satellite, ${activeSatellite.name}.`}
      </p>
    </section>
  );
}
