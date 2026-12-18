"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
  ChevronDownIcon,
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
import { useSceneVisibility } from "@/lib/hooks/useSceneVisibility";
import { formatElapsed, formatFixed, formatNumber } from "@/lib/format";
import { getPathwayById } from "@/content/pathways";
import { describeOrbitChange } from "@/lib/orbitalLab";
import type { BoundOrbit } from "@/modules/orbital-mechanics";
import {
  missionCircularLabHref,
  missionDiscoverHref,
  type MissionLabTransfer,
} from "@/lib/missionTransfer";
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
const TEXT_LINK =
  "rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal";

/** Collapsible secondary panel so the main lab stays focused at first. */
function LabDisclosure({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <details
        id={id}
        className="group scroll-mt-24 surface-card"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.025] sm:px-6">
          <span className="min-w-0">
            <span className="block font-mono text-[11px] font-medium tracking-[0.06em] text-signal">
              {eyebrow}
            </span>
            <h2
              id={`${id}-heading`}
              className="mt-1.5 text-lg font-semibold tracking-[-0.015em] text-frost sm:text-xl"
            >
              {title}
            </h2>
            <span className="mt-1 block text-xs leading-5 text-dim">
              {intro}
            </span>
          </span>
          <ChevronDownIcon className="h-5 w-5 shrink-0 text-dim transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-line/60 px-4 py-5 sm:px-6">
          {children}
        </div>
      </details>
    </section>
  );
}

function NextStepLinks({ orbit }: { orbit: BoundOrbit }) {
  const isCircular = orbit.classification === "circular";
  const pathway = getPathwayById(
    isCircular
      ? "understanding-orbital-mechanics"
      : "elliptical-orbits-and-energy",
  );
  return (
    <details className="group surface-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-xs font-medium text-mist transition-colors hover:bg-white/[0.025] hover:text-frost sm:px-5">
        Continue learning
        <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-line/60 px-4 py-4 sm:px-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-dim">
          Why these next steps
        </p>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm leading-6 text-mist marker:text-dim">
          <li>
            {isCircular ? (
              <>
                <Link href="/learn" className={TEXT_LINK}>
                  Lesson 01: Circular orbits
                </Link>{" "}
                derives v = √(μ/r) and T = 2π√(r³/μ) behind the numbers above.
              </>
            ) : (
              <>
                <Link href="/learn/elliptical-orbits" className={TEXT_LINK}>
                  Lesson 03: Elliptical orbits and energy
                </Link>{" "}
                explains the apsides and specific energy calculated above.
              </>
            )}
          </li>
          {pathway ? (
            <li>
              <Link
                href={`/learn/pathways/${pathway.slug}`}
                className={TEXT_LINK}
              >
                Follow the {pathway.title} pathway
              </Link>{" "}
              to connect this lab to a lesson, a real spacecraft or mission, and
              an engineering application.
            </li>
          ) : null}
          <li>
            <Link
              href="#lab-maneuvers"
              onClick={() => {
                const panel = document.getElementById("lab-maneuvers");
                if (panel instanceof HTMLDetailsElement) panel.open = true;
              }}
              className={TEXT_LINK}
            >
              Open the maneuver planner section
            </Link>{" "}
            to compare Hohmann and bi-elliptic transfers from this periapsis
            radius.
          </li>
          <li>
            <Link href="/discover" className={TEXT_LINK}>
              Open Discover
            </Link>{" "}
            and load a real mission&apos;s published altitude directly into the
            labs instead of typing it again.
          </li>
        </ul>
      </div>
    </details>
  );
}

export function OrbitalLab({
  transfer = null,
  initialExperimentId = null,
}: {
  transfer?: MissionLabTransfer | null;
  initialExperimentId?: string | null;
}) {
  const initialExperiment = useMemo(
    () =>
      GUIDED_EXPERIMENTS.find(
        (experiment) => experiment.id === initialExperimentId,
      ) ?? null,
    [initialExperimentId],
  );
  const lab = useOrbitalLab(
    initialExperiment
      ? {
          params: initialExperiment.setup,
          change: {
            kind: "experiment",
            label: initialExperiment.setupLabel,
          },
        }
      : transfer
        ? {
            params: transfer.params,
            change: {
              kind: "mission",
              label: `${transfer.missionName}: published ${formatNumber(transfer.publishedAltitudeKm, 0)} km altitude`,
            },
          }
        : undefined,
  );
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

  const viewportRef = useRef<HTMLDivElement>(null);
  const viewportVisible = useSceneVisibility(viewportRef);
  const clock = useLabClock({
    orbit,
    initialTimeScale: LAB_SIM_SPEED_LIMITS.defaultValue,
    minTimeScale: LAB_SIM_SPEED_LIMITS.min,
    maxTimeScale: LAB_SIM_SPEED_LIMITS.max,
    active: viewportVisible,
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
      <p className="sr-only" role="status" aria-live="polite">
        {hasErrors
          ? "Some inputs are invalid. Calculated results keep the last valid orbit."
          : `Calculated ${orbit.classification} orbit: periapsis altitude ${formatNumber(orbit.periapsisAltitudeM / 1000, 0)} kilometres, eccentricity ${formatFixed(orbit.eccentricity, 3)}, orbital period ${formatNumber(orbit.periodSeconds / 60, 1)} minutes.`}
      </p>
      {transfer ? (
        <section
          aria-labelledby="lab-transfer-heading"
          className="rounded-2xl border border-signal/25 bg-signal/[0.055] p-4 sm:p-5"
        >
          <p className="font-mono text-[11px] font-medium tracking-[0.06em] text-signal">
            Starting from a published mission profile
          </p>
          <h2
            id="lab-transfer-heading"
            className="mt-2 text-lg font-semibold tracking-[-0.015em] text-frost"
          >
            {transfer.missionName}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-mist">
            Published altitude{" "}
            {formatNumber(transfer.publishedAltitudeKm, 0)} km sets the circular
            periapsis altitude. Eccentricity is fixed at 0 as the profile&apos;s
            circular approximation, Earth is the central body, and the other
            inputs keep their lab defaults. The profile is a static snapshot;
            every result below is calculated by the two-body model, not live
            tracking data.
          </p>
          <p className="mt-2 max-w-3xl text-xs leading-5 text-dim">
            Inclination ({formatFixed(transfer.publishedInclinationDeg, 1)}°) and
            RAAN are not inputs to this planar lab, so they are not invented
            here. Open the circular orbit lab to include them.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs leading-5">
            <Link
              href={missionDiscoverHref(transfer.missionId)}
              className={TEXT_LINK}
            >
              View the published profile in Discover
            </Link>
            <Link
              href={missionCircularLabHref(transfer.missionId)}
              className={TEXT_LINK}
            >
              Open the circular lab with altitude and inclination
            </Link>
            <Link href="/learn/elliptical-orbits" className={TEXT_LINK}>
              Why eccentricity changes period: Lesson 03
            </Link>
          </div>
          <p className="mt-3 text-xs leading-5 text-mist">
            <span className="font-medium text-frost">Why this next step:</span>{" "}
            raise eccentricity or periapsis speed to see how the real, nearly
            circular orbit could be approximated by an ellipse. “Reset lab”
            returns to the default Earth orbit.
          </p>
          <details className="mt-3 text-xs leading-5 text-dim">
            <summary className="cursor-pointer rounded-sm font-medium text-mist transition-colors hover:text-frost">
              Published value and model limit
            </summary>
            <p className="mt-2">{transfer.orbitNote}</p>
            <p className="mt-1.5">{transfer.modelNote}</p>
          </details>
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="contents xl:col-start-1 xl:row-start-1 xl:block xl:min-w-0 xl:space-y-5">
          <div className="order-1 min-w-0">
            <section
            aria-label="Orbit visualization and simulation controls"
            className="overflow-hidden surface-card"
          >
            <div
              ref={viewportRef}
              className="space-backdrop relative h-[340px] overflow-hidden sm:h-[440px] xl:h-[560px]"
            >
              <OrbitLabViewport
                orbit={orbit}
                telemetry={telemetry}
                simulationTimeRef={timeRef}
                playing={playing && viewportVisible}
                invalidateSignal={revision}
                settings={viewSettings}
                maneuverPlan={
                  viewSettings.showManeuver ? maneuver.plan : null
                }
              />
            </div>

            <div className="border-t border-line/70 bg-navy/90">
              <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlaying}
                    aria-pressed={playing}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-signal/40 bg-signal/[0.10] px-3.5 text-xs font-medium text-signal transition-colors hover:border-signal/70 hover:bg-signal/[0.16] hover:text-signal-strong sm:h-9"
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
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-white/[0.025] px-3.5 text-xs font-medium text-mist transition-colors hover:border-signal/40 hover:text-frost sm:h-9"
                  >
                    <RotateCcwIcon className="h-4 w-4" />
                    Reset clock
                  </button>
                </div>

                <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[11px]">
                  <div className="flex items-center gap-2">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-dim">
                      Sim time
                    </dt>
                    <dd className="tabular-nums text-frost">
                      {formatElapsed(telemetry.elapsedSeconds)}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-dim">
                      Orbit phase
                    </dt>
                    <dd className="tabular-nums text-frost">
                      {formatFixed(telemetry.orbitFraction * 100, 1)}%
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="text-[11px] uppercase tracking-[0.12em] text-dim">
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

          <div className="order-4 min-w-0 space-y-5">
            <DynamicExplanation explanation={explanation} />
            <NextStepLinks orbit={orbit} />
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

      <LabDisclosure
        id="lab-maneuvers"
        eyebrow="Maneuver planner"
        title="Plan a transfer between circular orbits"
        intro="Compare a Hohmann two-burn transfer with a three-burn bi-elliptic transfer from this periapsis radius. Open to set targets and overlay the plan on the viewport."
      >
        <ManeuverPlanner
          orbit={orbit}
          controller={maneuver}
          viewSettings={viewSettings}
          onViewSettingChange={handleViewSettingChange}
        />
      </LabDisclosure>

      <LabDisclosure
        id="lab-graphs"
        eyebrow="Scientific graphs"
        title="What the equations look like"
        intro="Two main charts plus two optional comparison graphs, all calculated by the same engine as the viewport. Each includes labeled axes, tooltips, and a sample data table."
      >
        <LabCharts orbit={orbit} params={params} />
      </LabDisclosure>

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
            Choose one of five experiments. Selecting an experiment loads its
            starting conditions into the lab. Each includes a learning
            objective, steps, a synchronized control, live calculated results,
            and a restart button. Expected observations and explanations stay
            collapsed so you can predict first.
          </p>
        </div>

        <GuidedExperiments
          experiments={GUIDED_EXPERIMENTS}
          lab={lab}
          onLoadSetup={handleLoadExperiment}
          initialActiveId={initialExperiment?.id ?? null}
        />
      </section>

      <LabDisclosure
        id="lab-concepts"
        eyebrow="Concepts"
        title="The physics behind the controls"
        intro="Short explanations of orbits, gravity, energy, and escape speed."
      >
        <ConceptExplanations />
      </LabDisclosure>

      <LabDisclosure
        id="lab-saved"
        eyebrow="Saved investigations"
        title="Keep a local record of what you tested"
        intro="Save optional parameter snapshots with a short note in this browser. Nothing is uploaded."
      >
        <SavedInvestigations
          params={params}
          orbit={orbit}
          onLoadSaved={handleLoadSaved}
        />
      </LabDisclosure>

      <ModelNotes />
    </div>
  );
}
