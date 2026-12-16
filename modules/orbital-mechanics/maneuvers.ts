/**
 * Ideal in-plane orbital maneuvers in SI units.
 *
 * Assumptions and limits:
 * - Instantaneous tangential burns at apsides (impulsive delta-v).
 * - Coplanar circular parking and target orbits around a fixed spherical body.
 * - Hohmann transfers raise a circular orbit from startRadiusM to targetRadiusM
 *   using two prograde burns and one half-ellipse coast.
 * - Bi-elliptic transfers use two half-ellipse coasts through an intermediate
 *   apoapsis above the target radius and three burns.
 * - Plane-change estimates are pure plane rotations at constant circular
 *   radius and speed. They are not combined with the transfer burns.
 * - Atmospheric drag, oblateness, third-body gravity, finite-burn losses,
 *   inclination/RAAN geometry, and relativity are omitted.
 *
 * Invalid inputs throw RangeError. All returned values use m, s, and m/s.
 */

import { getCentralBody, type CentralBodyId } from "./constants";
import {
  circularOrbitSpeedMps,
  createBoundOrbitFromPeriapsis,
  visVivaSpeedMps,
  type BoundOrbit,
} from "./mechanics";
import { degreesToRadians } from "./units";

const TWO_PI = Math.PI * 2;

export type BurnDirection = "prograde" | "retrograde";

export interface TransferBurn {
  /** 1-based order in the burn sequence. */
  order: number;
  /** Where the burn is applied, in readable text. */
  location: string;
  /** Orbit the spacecraft coasts on after the burn. */
  result: string;
  direction: BurnDirection;
  /** Magnitude of the velocity change, m/s. */
  deltaVMps: number;
  /** Tangential speed just before the burn, m/s. */
  speedBeforeMps: number;
  /** Tangential speed just after the burn, m/s. */
  speedAfterMps: number;
  /** Altitude above the spherical body surface where the burn occurs, m. */
  altitudeM: number;
}

export interface ManeuverPath {
  id: string;
  label: string;
  role: "transfer" | "target";
  /** Bound orbit geometry for drawing and bounds calculation. */
  orbit: BoundOrbit;
}

export interface TransferPlanBase {
  bodyId: CentralBodyId;
  /** Radius of the circular parking orbit, m. */
  startRadiusM: number;
  /** Radius of the circular target orbit, m. */
  targetRadiusM: number;
  /** Altitude of the circular parking orbit, m. */
  startAltitudeM: number;
  /** Altitude of the target circular orbit, m. */
  targetAltitudeM: number;
  /** Total delta-v of all burns in the sequence, m/s. */
  totalDeltaVMps: number;
  /** Total coasting time between the first and last burn, s. */
  totalTimeSeconds: number;
  burns: readonly TransferBurn[];
  paths: readonly ManeuverPath[];
}

export interface HohmannTransferPlan extends TransferPlanBase {
  kind: "hohmann";
  /** Semi-major axis of the transfer ellipse, m. */
  transferSemiMajorAxisM: number;
  /** Eccentricity of the transfer ellipse. */
  transferEccentricity: number;
}

export interface BiEllipticTransferPlan extends TransferPlanBase {
  kind: "bi-elliptic";
  /** Radius of the intermediate apoapsis shared by both transfer ellipses, m. */
  intermediateApoapsisRadiusM: number;
  /** Altitude of the intermediate apoapsis, m. */
  intermediateApoapsisAltitudeM: number;
  /** Semi-major axis of the first transfer ellipse, m. */
  firstTransferSemiMajorAxisM: number;
  /** Semi-major axis of the second transfer ellipse, m. */
  secondTransferSemiMajorAxisM: number;
}

export type TransferPlan = HohmannTransferPlan | BiEllipticTransferPlan;

export interface TransferInput {
  bodyId: CentralBodyId;
  /** Radius of the circular parking orbit, m. Must exceed the body radius. */
  startRadiusM: number;
  /** Radius of the circular target orbit, m. Must be greater than startRadiusM. */
  targetRadiusM: number;
}

export interface BiEllipticTransferInput extends TransferInput {
  /**
   * Radius of the intermediate apoapsis, m. Must be greater than
   * targetRadiusM for a standard bi-elliptic raising transfer.
   */
  intermediateApoapsisRadiusM: number;
}

export interface PlaneChangeInput {
  bodyId: CentralBodyId;
  /** Circular orbit radius where the plane change occurs, m. */
  radiusM: number;
  /** Plane rotation angle in degrees, 0 to 180. */
  planeChangeDeg: number;
}

export interface PlaneChangePlan {
  bodyId: CentralBodyId;
  radiusM: number;
  altitudeM: number;
  /** Circular orbital speed at radiusM, m/s. */
  circularSpeedMps: number;
  planeChangeDeg: number;
  /** Ideal impulsive delta-v for the pure plane rotation, m/s. */
  deltaVMps: number;
}

function assertFinite(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

function validateRaiseRadii(input: TransferInput) {
  const body = getCentralBody(input.bodyId);
  assertFinite(input.startRadiusM, "startRadiusM");
  assertFinite(input.targetRadiusM, "targetRadiusM");
  if (input.startRadiusM <= body.meanRadiusM) {
    throw new RangeError(
      `Start radius must be above the mean radius of ${body.name}.`,
    );
  }
  if (input.targetRadiusM <= body.meanRadiusM) {
    throw new RangeError(
      `Target radius must be above the mean radius of ${body.name}.`,
    );
  }
  if (input.targetRadiusM <= input.startRadiusM) {
    throw new RangeError(
      "targetRadiusM must be greater than startRadiusM for a raising transfer.",
    );
  }
  return body;
}

function orbitTimeSeconds(
  semiMajorAxisM: number,
  muM3S2: number,
): number {
  return TWO_PI * Math.sqrt((semiMajorAxisM ** 3) / muM3S2);
}

function halfPeriodSeconds(semiMajorAxisM: number, muM3S2: number): number {
  return orbitTimeSeconds(semiMajorAxisM, muM3S2) / 2;
}

/**
 * Plan an ideal Hohmann transfer that raises a circular orbit at
 * startRadiusM to a circular orbit at targetRadiusM. The transfer ellipse has
 * periapsis at the parking orbit and apoapsis at the target orbit.
 */
export function planHohmannTransfer(
  input: TransferInput,
): HohmannTransferPlan {
  const body = validateRaiseRadii(input);
  const { muM3S2, meanRadiusM } = body;
  const startRadiusM = input.startRadiusM;
  const targetRadiusM = input.targetRadiusM;

  const transferSemiMajorAxisM = (startRadiusM + targetRadiusM) / 2;
  const transferEccentricity =
    (targetRadiusM - startRadiusM) / (targetRadiusM + startRadiusM);

  const startCircularMps = circularOrbitSpeedMps(body.id, startRadiusM);
  const targetCircularMps = circularOrbitSpeedMps(body.id, targetRadiusM);
  const transferPeriapsisMps = visVivaSpeedMps(
    body.id,
    startRadiusM,
    transferSemiMajorAxisM,
  );
  const transferApoapsisMps = visVivaSpeedMps(
    body.id,
    targetRadiusM,
    transferSemiMajorAxisM,
  );

  const firstDeltaV = transferPeriapsisMps - startCircularMps;
  const secondDeltaV = targetCircularMps - transferApoapsisMps;

  if (
    !(firstDeltaV > 0) ||
    !(secondDeltaV > 0) ||
    !Number.isFinite(firstDeltaV) ||
    !Number.isFinite(secondDeltaV)
  ) {
    throw new RangeError("Transfer delta-v is not finite for these radii.");
  }

  const burns: readonly TransferBurn[] = Object.freeze([
    Object.freeze({
      order: 1,
      location: "Periapsis of the parking orbit",
      result: "Transfer ellipse",
      direction: "prograde" as const,
      deltaVMps: firstDeltaV,
      speedBeforeMps: startCircularMps,
      speedAfterMps: transferPeriapsisMps,
      altitudeM: startRadiusM - meanRadiusM,
    }),
    Object.freeze({
      order: 2,
      location: "Apoapsis of the transfer ellipse",
      result: "Target circular orbit",
      direction: "prograde" as const,
      deltaVMps: secondDeltaV,
      speedBeforeMps: transferApoapsisMps,
      speedAfterMps: targetCircularMps,
      altitudeM: targetRadiusM - meanRadiusM,
    }),
  ]);

  const paths: readonly ManeuverPath[] = Object.freeze([
    Object.freeze({
      id: "hohmann-transfer",
      label: "Transfer ellipse",
      role: "transfer" as const,
      orbit: createBoundOrbitFromPeriapsis({
        bodyId: body.id,
        periapsisRadiusM: startRadiusM,
        eccentricity: transferEccentricity,
      }),
    }),
    Object.freeze({
      id: "hohmann-target",
      label: "Target orbit",
      role: "target" as const,
      orbit: createBoundOrbitFromPeriapsis({
        bodyId: body.id,
        periapsisRadiusM: targetRadiusM,
        eccentricity: 0,
      }),
    }),
  ]);

  return Object.freeze({
    kind: "hohmann" as const,
    bodyId: body.id,
    startRadiusM,
    targetRadiusM,
    startAltitudeM: startRadiusM - meanRadiusM,
    targetAltitudeM: targetRadiusM - meanRadiusM,
    transferSemiMajorAxisM,
    transferEccentricity,
    totalDeltaVMps: firstDeltaV + secondDeltaV,
    totalTimeSeconds: halfPeriodSeconds(transferSemiMajorAxisM, muM3S2),
    burns,
    paths,
  });
}

/**
 * Plan an ideal bi-elliptic transfer that raises a circular orbit at
 * startRadiusM to a circular orbit at targetRadiusM through an intermediate
 * apoapsis at intermediateApoapsisRadiusM (> targetRadiusM).
 */
export function planBiEllipticTransfer(
  input: BiEllipticTransferInput,
): BiEllipticTransferPlan {
  const body = validateRaiseRadii(input);
  assertFinite(input.intermediateApoapsisRadiusM, "intermediateApoapsisRadiusM");
  if (input.intermediateApoapsisRadiusM <= input.targetRadiusM) {
    throw new RangeError(
      "intermediateApoapsisRadiusM must be greater than targetRadiusM for a bi-elliptic transfer.",
    );
  }

  const { muM3S2, meanRadiusM } = body;
  const startRadiusM = input.startRadiusM;
  const targetRadiusM = input.targetRadiusM;
  const intermediateApoapsisRadiusM = input.intermediateApoapsisRadiusM;

  const firstTransferSemiMajorAxisM =
    (startRadiusM + intermediateApoapsisRadiusM) / 2;
  const secondTransferSemiMajorAxisM =
    (targetRadiusM + intermediateApoapsisRadiusM) / 2;

  const startCircularMps = circularOrbitSpeedMps(body.id, startRadiusM);
  const targetCircularMps = circularOrbitSpeedMps(body.id, targetRadiusM);

  const firstPeriapsisMps = visVivaSpeedMps(
    body.id,
    startRadiusM,
    firstTransferSemiMajorAxisM,
  );
  const firstApoapsisMps = visVivaSpeedMps(
    body.id,
    intermediateApoapsisRadiusM,
    firstTransferSemiMajorAxisM,
  );
  const secondApoapsisMps = visVivaSpeedMps(
    body.id,
    intermediateApoapsisRadiusM,
    secondTransferSemiMajorAxisM,
  );
  const secondPeriapsisMps = visVivaSpeedMps(
    body.id,
    targetRadiusM,
    secondTransferSemiMajorAxisM,
  );

  const firstDeltaV = firstPeriapsisMps - startCircularMps;
  const secondDeltaV = secondApoapsisMps - firstApoapsisMps;
  const thirdDeltaV = secondPeriapsisMps - targetCircularMps;

  if (
    !(firstDeltaV > 0) ||
    !(secondDeltaV > 0) ||
    !(thirdDeltaV > 0) ||
    !Number.isFinite(firstDeltaV) ||
    !Number.isFinite(secondDeltaV) ||
    !Number.isFinite(thirdDeltaV)
  ) {
    throw new RangeError("Transfer delta-v is not finite for these radii.");
  }

  const burns: readonly TransferBurn[] = Object.freeze([
    Object.freeze({
      order: 1,
      location: "Periapsis of the parking orbit",
      result: "First transfer ellipse",
      direction: "prograde" as const,
      deltaVMps: firstDeltaV,
      speedBeforeMps: startCircularMps,
      speedAfterMps: firstPeriapsisMps,
      altitudeM: startRadiusM - meanRadiusM,
    }),
    Object.freeze({
      order: 2,
      location: "Intermediate apoapsis",
      result: "Second transfer ellipse",
      direction: "prograde" as const,
      deltaVMps: secondDeltaV,
      speedBeforeMps: firstApoapsisMps,
      speedAfterMps: secondApoapsisMps,
      altitudeM: intermediateApoapsisRadiusM - meanRadiusM,
    }),
    Object.freeze({
      order: 3,
      location: "Periapsis of the second transfer ellipse",
      result: "Target circular orbit",
      direction: "retrograde" as const,
      deltaVMps: thirdDeltaV,
      speedBeforeMps: secondPeriapsisMps,
      speedAfterMps: targetCircularMps,
      altitudeM: targetRadiusM - meanRadiusM,
    }),
  ]);

  const paths: readonly ManeuverPath[] = Object.freeze([
    Object.freeze({
      id: "bielliptic-transfer-1",
      label: "First transfer ellipse",
      role: "transfer" as const,
      orbit: createBoundOrbitFromPeriapsis({
        bodyId: body.id,
        periapsisRadiusM: startRadiusM,
        eccentricity:
          (intermediateApoapsisRadiusM - startRadiusM) /
          (intermediateApoapsisRadiusM + startRadiusM),
      }),
    }),
    Object.freeze({
      id: "bielliptic-transfer-2",
      label: "Second transfer ellipse",
      role: "transfer" as const,
      orbit: createBoundOrbitFromPeriapsis({
        bodyId: body.id,
        periapsisRadiusM: targetRadiusM,
        eccentricity:
          (intermediateApoapsisRadiusM - targetRadiusM) /
          (intermediateApoapsisRadiusM + targetRadiusM),
      }),
    }),
    Object.freeze({
      id: "bielliptic-target",
      label: "Target orbit",
      role: "target" as const,
      orbit: createBoundOrbitFromPeriapsis({
        bodyId: body.id,
        periapsisRadiusM: targetRadiusM,
        eccentricity: 0,
      }),
    }),
  ]);

  return Object.freeze({
    kind: "bi-elliptic" as const,
    bodyId: body.id,
    startRadiusM,
    targetRadiusM,
    startAltitudeM: startRadiusM - meanRadiusM,
    targetAltitudeM: targetRadiusM - meanRadiusM,
    intermediateApoapsisRadiusM,
    intermediateApoapsisAltitudeM: intermediateApoapsisRadiusM - meanRadiusM,
    firstTransferSemiMajorAxisM,
    secondTransferSemiMajorAxisM,
    totalDeltaVMps: firstDeltaV + secondDeltaV + thirdDeltaV,
    totalTimeSeconds:
      halfPeriodSeconds(firstTransferSemiMajorAxisM, muM3S2) +
      halfPeriodSeconds(secondTransferSemiMajorAxisM, muM3S2),
    burns,
    paths,
  });
}

/**
 * Ideal delta-v for a pure plane change at speed speedMps through angle
 * planeChangeDeg: dv = 2*v*sin(delta_i / 2).
 */
export function planeChangeDeltaVMps(
  speedMps: number,
  planeChangeDeg: number,
): number {
  assertFinite(speedMps, "speedMps");
  assertFinite(planeChangeDeg, "planeChangeDeg");
  if (speedMps <= 0) {
    throw new RangeError("speedMps must be greater than zero.");
  }
  if (planeChangeDeg < 0 || planeChangeDeg > 180) {
    throw new RangeError("planeChangeDeg must satisfy 0 <= angle <= 180.");
  }
  return 2 * speedMps * Math.sin(degreesToRadians(planeChangeDeg) / 2);
}

/**
 * Plan a pure plane rotation on a circular orbit of radius radiusM. This is a
 * standalone estimate, not a burn in the Hohmann or bi-elliptic sequence.
 */
export function planPlaneChange(input: PlaneChangeInput): PlaneChangePlan {
  const body = getCentralBody(input.bodyId);
  assertFinite(input.radiusM, "radiusM");
  if (input.radiusM <= body.meanRadiusM) {
    throw new RangeError(
      `Plane-change radius must be above the mean radius of ${body.name}.`,
    );
  }
  const circularSpeedMps = circularOrbitSpeedMps(body.id, input.radiusM);
  const deltaVMps = planeChangeDeltaVMps(
    circularSpeedMps,
    input.planeChangeDeg,
  );
  return Object.freeze({
    bodyId: body.id,
    radiusM: input.radiusM,
    altitudeM: input.radiusM - body.meanRadiusM,
    circularSpeedMps,
    planeChangeDeg: input.planeChangeDeg,
    deltaVMps,
  });
}
