"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_LAB_PARAMS,
  type LabParams,
} from "@/content/orbitalLab";
import {
  LAB_FIELDS,
  buildLabDrafts,
  deriveLabOrbit,
  formatDraftValue,
  parseLabField,
  validateLabDrafts,
  withAltitudeKm,
  withBodyId,
  withEccentricity,
  withPeriapsisSpeedKms,
  withSemiMajorAxisKm,
  withSpacecraftMassKg,
  FIELD_KIND,
  type LabChange,
  type LabDrafts,
  type LabField,
  type LabFieldErrors,
} from "@/lib/orbitalLab";
import type { BoundOrbit, CentralBodyId } from "@/modules/orbital-mechanics";

interface LabState {
  params: LabParams;
  drafts: LabDrafts;
  lastChange: LabChange;
}

function stateFromParams(
  params: LabParams,
  lastChange: LabChange,
  draftOverrides?: Partial<LabDrafts>,
): LabState {
  const orbit = deriveLabOrbit(params);
  return {
    params,
    drafts: buildLabDrafts(params, orbit, draftOverrides),
    lastChange,
  };
}

export interface OrbitalLabInitialState {
  params: LabParams;
  change?: LabChange;
}

function normalizeLabParams(params: LabParams): LabParams {
  return withSpacecraftMassKg(
    withEccentricity(
      withAltitudeKm(withBodyId(params, params.bodyId), params.periapsisAltitudeKm),
      params.eccentricity,
    ),
    params.spacecraftMassKg,
  );
}

function initialState(initial?: OrbitalLabInitialState): LabState {
  if (!initial) {
    return stateFromParams(
      { ...DEFAULT_LAB_PARAMS },
      { kind: "initial" },
    );
  }
  return stateFromParams(normalizeLabParams(initial.params), initial.change ?? { kind: "initial" });
}

export interface OrbitalLabController {
  params: LabParams;
  orbit: BoundOrbit;
  drafts: LabDrafts;
  errors: LabFieldErrors;
  hasErrors: boolean;
  lastChange: LabChange;
  setFieldText: (field: LabField, raw: string) => void;
  commitField: (field: LabField) => void;
  setAltitudeKm: (value: number) => void;
  setEccentricity: (value: number) => void;
  setBodyId: (bodyId: CentralBodyId) => void;
  setSpacecraftMassKg: (value: number) => void;
  setSemiMajorAxisKm: (value: number) => void;
  setPeriapsisSpeedKms: (value: number) => void;
  applyExperimentSetup: (setup: LabParams, label: string) => void;
  resetAll: () => void;
}

/**
 * UI state for the orbital lab. Scientific results are always derived from
 * the last valid parameters; invalid text drafts show an error without
 * replacing the current orbit. Synchronized fields (semi-major axis and
 * periapsis speed) are rebuilt from the engine whenever a control changes.
 */
export function useOrbitalLab(
  initial?: OrbitalLabInitialState,
): OrbitalLabController {
  const [state, setState] = useState<LabState>(() => initialState(initial));

  const orbit = useMemo(() => deriveLabOrbit(state.params), [state.params]);
  const errors = useMemo(
    () => validateLabDrafts(state.drafts, state.params),
    [state.drafts, state.params],
  );
  const hasErrors = LAB_FIELDS.some((field) => Boolean(errors[field]));

  const setFieldText = useCallback((field: LabField, raw: string) => {
    setState((previous) => {
      const parsed = parseLabField(field, raw, previous.params);
      if (!parsed.nextParams) {
        return {
          ...previous,
          drafts: { ...previous.drafts, [field]: raw },
        };
      }
      const overrides: Partial<LabDrafts> = {};
      overrides[field] = raw;
      return stateFromParams(
        parsed.nextParams,
        { kind: FIELD_KIND[field] },
        overrides,
      );
    });
  }, []);

  const commitField = useCallback((field: LabField) => {
    setState((previous) => {
      const parsed = parseLabField(field, previous.drafts[field], previous.params);
      if (parsed.error) return previous;
      const currentOrbit = deriveLabOrbit(previous.params);
      return {
        ...previous,
        drafts: {
          ...previous.drafts,
          [field]: formatDraftValue(field, previous.params, currentOrbit),
        },
      };
    });
  }, []);

  const setAltitudeKm = useCallback((value: number) => {
    setState((previous) =>
      stateFromParams(
        withAltitudeKm(previous.params, value),
        { kind: "altitude" },
      ),
    );
  }, []);

  const setEccentricity = useCallback((value: number) => {
    setState((previous) =>
      stateFromParams(
        withEccentricity(previous.params, value),
        { kind: "eccentricity" },
      ),
    );
  }, []);

  const setBodyId = useCallback((bodyId: CentralBodyId) => {
    setState((previous) =>
      stateFromParams(withBodyId(previous.params, bodyId), { kind: "body" }),
    );
  }, []);

  const setSpacecraftMassKg = useCallback((value: number) => {
    setState((previous) =>
      stateFromParams(
        withSpacecraftMassKg(previous.params, value),
        { kind: "mass" },
      ),
    );
  }, []);

  const setSemiMajorAxisKm = useCallback((value: number) => {
    setState((previous) =>
      stateFromParams(
        withSemiMajorAxisKm(previous.params, value),
        { kind: "semiMajorAxis" },
      ),
    );
  }, []);

  const setPeriapsisSpeedKms = useCallback((value: number) => {
    setState((previous) =>
      stateFromParams(
        withPeriapsisSpeedKms(previous.params, value),
        { kind: "velocity" },
      ),
    );
  }, []);

  const applyExperimentSetup = useCallback((setup: LabParams, label: string) => {
    setState(
      stateFromParams(
        normalizeLabParams(setup),
        { kind: "experiment", label },
      ),
    );
  }, []);

  const resetAll = useCallback(() => {
    setState(
      stateFromParams({ ...DEFAULT_LAB_PARAMS }, { kind: "reset" }),
    );
  }, []);

  return {
    params: state.params,
    orbit,
    drafts: state.drafts,
    errors,
    hasErrors,
    lastChange: state.lastChange,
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
  };
}
