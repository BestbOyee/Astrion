"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_LAB_PARAMS,
  MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS,
  MANEUVER_PLANE_CHANGE_LIMITS,
  MANEUVER_TARGET_ALTITUDE_LIMITS,
} from "@/content/orbitalLab";
import { kilometresToMetres, metresToKilometres } from "@/modules/orbital-mechanics";
import {
  planBiEllipticTransfer,
  planHohmannTransfer,
  planPlaneChange,
  type BoundOrbit,
  type CentralBodyId,
  type HohmannTransferPlan,
  type BiEllipticTransferPlan,
  type PlaneChangePlan,
} from "@/modules/orbital-mechanics";

export type TransferKind = "hohmann" | "bi-elliptic";

export interface ManeuverPlannerController {
  transferKind: TransferKind;
  setTransferKind: (kind: TransferKind) => void;
  /** Requested target altitude; may be clamped into the valid range below. */
  targetAltitudeKm: number;
  setTargetAltitudeKm: (value: number) => void;
  targetMinKm: number;
  targetMaxKm: number;
  targetStepKm: number;
  /** Intermediate apoapsis altitude for a bi-elliptic plan, km. */
  intermediateApoapsisKm: number;
  setIntermediateApoapsisKm: (value: number) => void;
  intermediateMinKm: number;
  intermediateMaxKm: number;
  intermediateStepKm: number;
  planeChangeDeg: number;
  setPlaneChangeDeg: (value: number) => void;
  hohmann: HohmannTransferPlan;
  biElliptic: BiEllipticTransferPlan;
  /** Selected transfer plan shown in the overlay. */
  plan: HohmannTransferPlan | BiEllipticTransferPlan;
  planeChangeAtStart: PlaneChangePlan;
  planeChangeAtTarget: PlaneChangePlan;
  /** Restore planner defaults (used by Reset lab, which returns to Earth). */
  reset: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundUpToStep(value: number, step: number): number {
  return Math.ceil(value / step) * step;
}

/**
 * UI state for the maneuver planner. The planner starts from a circular
 * parking orbit at the current lab periapsis radius. Requested values are
 * clamped into valid ranges so the pure engine only receives valid radii.
 */
export function useManeuverPlanner(
  bodyId: CentralBodyId,
  orbit: BoundOrbit,
): ManeuverPlannerController {
  const targetLimit = MANEUVER_TARGET_ALTITUDE_LIMITS[bodyId];
  const periapsisAltitudeKm = metresToKilometres(orbit.periapsisAltitudeM);

  const targetMinKm = Math.max(
    targetLimit.min,
    roundUpToStep(periapsisAltitudeKm + 1, targetLimit.step),
  );
  const targetMaxKm = targetLimit.max;

  const [requestedTargetKm, setRequestedTargetKm] = useState<number>(
    targetLimit.defaultValue,
  );
  const [requestedIntermediateKm, setRequestedIntermediateKm] = useState<number>(
    targetLimit.defaultValue +
      MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.defaultGapAboveTargetKm,
  );
  const [transferKind, setTransferKind] = useState<TransferKind>("hohmann");
  const [planeChangeDeg, setPlaneChangeDegState] = useState<number>(
    MANEUVER_PLANE_CHANGE_LIMITS.defaultValue,
  );

  const targetAltitudeKm = clamp(
    requestedTargetKm,
    targetMinKm,
    targetMaxKm,
  );

  const intermediateMinKm = roundUpToStep(
    targetAltitudeKm +
      MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.minGapAboveTargetKm,
    MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.step,
  );
  const intermediateMaxKm = Math.max(
    intermediateMinKm,
    MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.max,
  );
  const intermediateApoapsisKm = clamp(
    requestedIntermediateKm,
    intermediateMinKm,
    intermediateMaxKm,
  );

  const startRadiusM = orbit.periapsisRadiusM;
  const targetRadiusM =
    orbit.bodyMeanRadiusM + kilometresToMetres(targetAltitudeKm);
  const intermediateRadiusM =
    orbit.bodyMeanRadiusM + kilometresToMetres(intermediateApoapsisKm);

  const hohmann = useMemo(
    () =>
      planHohmannTransfer({
        bodyId,
        startRadiusM,
        targetRadiusM,
      }),
    [bodyId, startRadiusM, targetRadiusM],
  );
  const biElliptic = useMemo(
    () =>
      planBiEllipticTransfer({
        bodyId,
        startRadiusM,
        targetRadiusM,
        intermediateApoapsisRadiusM: intermediateRadiusM,
      }),
    [bodyId, startRadiusM, targetRadiusM, intermediateRadiusM],
  );
  const planeChangeAtStart = useMemo(
    () =>
      planPlaneChange({
        bodyId,
        radiusM: startRadiusM,
        planeChangeDeg,
      }),
    [bodyId, startRadiusM, planeChangeDeg],
  );
  const planeChangeAtTarget = useMemo(
    () =>
      planPlaneChange({
        bodyId,
        radiusM: targetRadiusM,
        planeChangeDeg,
      }),
    [bodyId, targetRadiusM, planeChangeDeg],
  );

  const setTargetAltitudeKm = useCallback(
    (value: number) => {
      if (Number.isFinite(value)) setRequestedTargetKm(value);
    },
    [],
  );

  const setIntermediateApoapsisKm = useCallback((value: number) => {
    if (Number.isFinite(value)) setRequestedIntermediateKm(value);
  }, []);

  const setPlaneChangeDeg = useCallback((value: number) => {
    if (!Number.isFinite(value)) return;
    setPlaneChangeDegState(
      clamp(
        value,
        MANEUVER_PLANE_CHANGE_LIMITS.min,
        MANEUVER_PLANE_CHANGE_LIMITS.max,
      ),
    );
  }, []);

  const reset = useCallback(() => {
    const defaultLimit =
      MANEUVER_TARGET_ALTITUDE_LIMITS[DEFAULT_LAB_PARAMS.bodyId];
    setRequestedTargetKm(defaultLimit.defaultValue);
    setRequestedIntermediateKm(
      defaultLimit.defaultValue +
        MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.defaultGapAboveTargetKm,
    );
    setTransferKind("hohmann");
    setPlaneChangeDegState(MANEUVER_PLANE_CHANGE_LIMITS.defaultValue);
  }, []);

  const plan = transferKind === "hohmann" ? hohmann : biElliptic;

  return {
    transferKind,
    setTransferKind,
    targetAltitudeKm,
    setTargetAltitudeKm,
    targetMinKm,
    targetMaxKm,
    targetStepKm: targetLimit.step,
    intermediateApoapsisKm,
    setIntermediateApoapsisKm,
    intermediateMinKm,
    intermediateMaxKm,
    intermediateStepKm: MANEUVER_INTERMEDIATE_APOAPSIS_LIMITS.step,
    planeChangeDeg,
    setPlaneChangeDeg,
    hohmann,
    biElliptic,
    plan,
    planeChangeAtStart,
    planeChangeAtTarget,
    reset,
  };
}
