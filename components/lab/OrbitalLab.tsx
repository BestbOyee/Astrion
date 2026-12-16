"use client";

import { useCallback, useMemo, useState } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "@/components/ui/Icons";
import {
  GUIDED_EXPERIMENTS,
  LAB_SIM_SPEED_LIMITS,
  type GuidedExperiment,
} from "@/content/orbitalLab";
import { useLabClock } from "@/lib/hooks/useLabClock";
import { formatElapsed, formatFixed, formatNumber } from "@/lib/format";
import { describeOrbitChange } from "@/lib/orbitalLab";
import { ConceptExplanations } from "./ConceptExplanations";
import { DynamicExplanation } from "./DynamicExplanation";
import { GuidedExperiments } from "./GuidedExperiments";
import { LabCharts } from "./LabCharts";
import { LabControlPanel } from "./LabControlPanel";
import { LabResultsPanel } from "./LabResultsPanel";
import { ManeuverPlanner } from "./ManeuverPlanner";
import { ModelNotes } from "./ModelNotes";
import { OrbitLabViewport } from "./OrbitLabViewport";
import { SavedInvestigations } from "./SavedInvestigations";
import { useManeuverPlanner } from "./useManeuverPlanner";
import { useOrbitalLab } from "./useOrbitalLab";
import {
  DEFAULT_ORBIT_VIEW_SETTINGS,
  type OrbitViewSettings,
} from "./viewTypes";

/**
 * Interactive orbital mechanics laboratory. Responsibilities are kept
 * separate: the engine calculates and propagates, `useOrbitalLab` manages
 * validated parameter state, `useLabClock` manages simulation time, and the
 * components below handle visualization, results, graphs, and education.
 */
export function OrbitalLab() {
  const lab = useOrbitalLab();
  const {
    orbit,
    params,
    drafts,
    errors,
    hasErrors,
    lastChange,
    setFieldText,
    commitField,
    setAltitudeKm,
    setEccentricity,
    setBodyId,
    setSpacecraftMassKg,
    setSemiMajorAxisKm,
    setPeriapsisSpeedKms,
    applyExperimentSetup,
    resetAll,
  } = lab;

  const clock = useLabClock({
    orbit,
    initialTimeScale: LAB_SIM_SPEED_LIMITS.defaultValue,
    minTimeScale: LAB_SIM_SPEED_LIMITS.min,
    maxTimeScale: LAB_SIM_SPEED_LIMITS.max,
  });
  const {
    timeRef,
    telemetry,
    playing,
    togglePlaying,
    reset: resetClock,
    timeScale,
    setTimeScale,
    reducedMotion,
    revision,
  } = clock;

  const [viewSettings, setViewSettings] = useState<OrbitViewSettings>(() => ({
    ...DEFAULT_ORBIT_VIEW_SETTINGS,
  }));
  const maneuver = useManeuverPlanner(orbit.bodyId, orbit);
  const { reset: resetManeuver } = maneuver;

  const explanation = useMemo(
    () => describeOrbitChange(orbit, params, lastChange),
    [orbit, params, lastChange],
  );

  const handleLoadExperiment = useCallback(
    (experiment: GuidedExperiment) => {
      applyExperimentSetup(experiment.setup, experiment.setupLabel);
      resetClock();
    },
    [applyExperimentSetup, resetClock],
  );

  const handleResetAll = useCallback(() => {
    resetAll();
    resetClock();
    resetManeuver();
    setTimeScale(LAB_SIM_SPEED_LIMITS.defaultValue);
    setViewSettings({ ...DEFAULT_ORBIT_VIEW_SETTINGS });
  }, [resetAll, resetClock, resetManeuver, setTimeScale]);

  const handleLoadSaved = useCallback(
    (savedParams: typeof params, savedTitle: string) => {
      applyExperimentSetup(savedParams, `Saved: ${savedTitle}`);
      resetClock();
    },
    [applyExperimentSetup, resetClock],
  );

  const handleViewSettingChange = useCallback(
    (key: keyof OrbitViewSettings, value: boolean) => {
      setViewSettings((previous) => ({ ...previous, [key]: value }));
    },
    [],
  );

  return (
    <div className="space-y-10 lg:space-y-12">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="contents xl:col-start-1 xl:row-start-1 xl:block xl:min-w-0 xl:space-y-5">
          <div className="order-1 min-w-0">
            <section
            aria-label="Orbit visualization and simulation controls"
            className="overflow-hidden rounded-2xl border border-line/80 bg-panel/70"
          >
            <div className="space-backdrop relative h-[320px] overflow-hidden sm:h-[380px] xl:h-[450px]">
              <OrbitLabViewport
                orbit={orbit}
                telemetry={telemetry}
                simulationTimeRef={timeRef}
                playing={playing}
                invalidateSignal={revision}
                settings={viewSettings}
                maneuverPlan={
                  viewSettings.showManeuver ? maneuver.plan : null
                }
              />
            </div>

            <div className="border-t border-line/70 bg-[#060d18]/90">
              <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlaying}
                    className="inline-flex h-9 items-center gap-2 rounded-md border border-signal/40 bg-signal/[0.10] px-3.5 text-xs font-medium text-signal transition-colors hover:border-signal/70 hover:bg-signal/[0.16] hover:text-signal-strong"
                  >
                    {playing ? (
                      <PauseIcon className="h-4 w-4" />
                    ) : (
                      <PlayIcon className="h-4 w-4" />
                    )}
                    {playing ? "Pause" : "Play"}
                  </button>
                  <button
                    type="button"
                    onClick={resetClock}
                    className="inline-flex h-9 items-center gap-2 rounded-md border border-line-strong bg-white/[0.025] px-3.5 text-xs font-medium text-mist transition-colors hover:border-signal/40 hover:text-frost"
                  >
                    <RotateCcwIcon className="h-4 w-4" />
                    Reset clock
                  </button>
                </div>

                <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[11px]">
                  <div className="flex items-center gap-2">
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-dim">
                      Sim time
                    </dt>
                    <dd className="tabular-nums text-frost">
                      {formatElapsed(telemetry.elapsedSeconds)}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-dim">
                      Orbit phase
                    </dt>
                    <dd className="tabular-nums text-frost">
                      {formatFixed(telemetry.orbitFraction * 100, 1)}%
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-dim">
                      Speed
                    </dt>
                    <dd className="tabular-nums text-frost">
                      {formatNumber(timeScale, 0)} sim s/s
                    </dd>
                  </div>
                </dl>
              </div>
              {reducedMotion ? (
                <p className="border-t border-line/50 px-4 py-2 text-[11px] leading-5 text-dim sm:px-5">
                  Reduced motion is on, so the simulation starts paused and
                  stays still until you press Play. All calculations and
                  parameter changes still work.
                </p>
              ) : null}
            </div>
            </section>
          </div>

          <div className="order-3 min-w-0">
            <LabResultsPanel orbit={orbit} params={params} />
          </div>

          <div className="order-4 min-w-0">
            <DynamicExplanation explanation={explanation} />
          </div>
        </div>

        <div className="order-2 min-w-0 xl:col-start-2 xl:row-start-1">
          <LabControlPanel
            params={params}
            orbit={orbit}
            drafts={drafts}
            errors={errors}
            hasErrors={hasErrors}
            viewSettings={viewSettings}
            timeScale={timeScale}
            onFieldTextChange={setFieldText}
            onFieldCommit={commitField}
            onAltitudeChange={setAltitudeKm}
            onEccentricityChange={setEccentricity}
            onBodyChange={setBodyId}
            onMassChange={setSpacecraftMassKg}
            onSemiMajorAxisChange={setSemiMajorAxisKm}
            onPeriapsisSpeedChange={setPeriapsisSpeedKms}
            onTimeScaleChange={setTimeScale}
            onViewSettingChange={handleViewSettingChange}
            onResetAll={handleResetAll}
          />
        </div>
      </div>

      <section
        aria-labelledby="lab-maneuvers-heading"
        className="space-y-5"
      >
        <div className="max-w-3xl">
          <SectionLabel>Maneuver planner</SectionLabel>
          <h2
            id="lab-maneuvers-heading"
            className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
          >
            Plan a transfer between circular orbits
          </h2>
          <p className="mt-3 text-sm leading-6 text-mist">
            Compare a two-burn Hohmann transfer with a three-burn bi-elliptic
            transfer from the current periapsis radius. The selected plan
            overlays the viewport, and every burn, time, and plane-change
            estimate comes from the same SI engine.
          </p>
        </div>

        <ManeuverPlanner
          orbit={orbit}
          controller={maneuver}
          viewSettings={viewSettings}
          onViewSettingChange={handleViewSettingChange}
        />
      </section>

      <section
        aria-labelledby="lab-graphs-heading"
        className="space-y-5"
      >
        <div className="max-w-3xl">
          <SectionLabel>Scientific graphs</SectionLabel>
          <h2
            id="lab-graphs-heading"
            className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
          >
            What the equations look like
          </h2>
          <p className="mt-3 text-sm leading-6 text-mist">
            Four live graphs computed by the same engine that drives the
            viewport and results panel. Each graph has a sample data table for
            keyboard and screen-reader readers.
          </p>
        </div>

        <LabCharts orbit={orbit} params={params} />
      </section>

      <section
        aria-labelledby="lab-experiments-heading"
        className="space-y-5"
      >
        <div className="max-w-3xl">
          <SectionLabel>Guided experiments</SectionLabel>
          <h2
            id="lab-experiments-heading"
            className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
          >
            Test the relationships yourself
          </h2>
          <p className="mt-3 text-sm leading-6 text-mist">
            Each experiment has a question, starting conditions, a control
            synchronized with the main lab, and live calculated readouts. The
            expected relationship and interpretation stay collapsed so you can
            predict and explain the result first.
          </p>
        </div>

        <GuidedExperiments
          experiments={GUIDED_EXPERIMENTS}
          lab={lab}
          onLoadSetup={handleLoadExperiment}
        />
      </section>

      <section
        aria-labelledby="lab-concepts-heading"
        className="space-y-5"
      >
        <div className="max-w-3xl">
          <SectionLabel>Concepts</SectionLabel>
          <h2
            id="lab-concepts-heading"
            className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
          >
            The physics behind the controls
          </h2>
          <p className="mt-3 text-sm leading-6 text-mist">
            Short explanations of orbits, gravity, energy, and escape speed.
            Open an item when you want the reasoning behind what the
            visualization shows.
          </p>
        </div>

        <ConceptExplanations />
      </section>

      <section
        aria-labelledby="lab-saved-heading"
        className="space-y-5"
      >
        <div className="max-w-3xl">
          <SectionLabel>Saved investigations</SectionLabel>
          <h2
            id="lab-saved-heading"
            className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
          >
            Keep a local record of what you tested
          </h2>
          <p className="mt-3 text-sm leading-6 text-mist">
            Save parameter snapshots with a short note, then load them again
            in this browser. Saving is optional and account-free; nothing is
            uploaded or stored on a server.
          </p>
        </div>

        <SavedInvestigations
          params={params}
          orbit={orbit}
          onLoadSaved={handleLoadSaved}
        />
      </section>

      <ModelNotes />
    </div>
  );
}
