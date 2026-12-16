/**
 * Physical constants and central-body data for the orbital mechanics engine.
 *
 * Sources: NASA NSSDCA planetary fact sheets (Earth, Moon, Mars) for mean
 * radius and rounded GM, with the standard JPL/IAU GM values in km^3/s^2
 * converted to m^3/s^2. The model treats every body as a sphere with the
 * tabulated standard gravitational parameter.
 *
 * Mass is derived as mu / G so that F = G * m1 * m2 / r^2 and all formulas
 * based on mu use one consistent gravity value. The implied masses agree with
 * the NASA fact-sheet masses to the shown precision.
 */

/** Newtonian constant of gravitation, CODATA 2018, m^3 kg^-1 s^-2. */
export const GRAVITATIONAL_CONSTANT_SI = 6.6743e-11;

export const CENTRAL_BODY_IDS = ["earth", "moon", "mars"] as const;

export type CentralBodyId = (typeof CENTRAL_BODY_IDS)[number];

export interface CentralBody {
  id: CentralBodyId;
  name: string;
  /** Standard gravitational parameter GM, m^3/s^2. */
  muM3S2: number;
  /** Volumetric mean radius of the spherical model, m. */
  meanRadiusM: number;
  /** Primary mass implied by mu / G, kg. */
  massKg: number;
}

function defineBody(
  id: CentralBodyId,
  name: string,
  muM3S2: number,
  meanRadiusM: number,
): CentralBody {
  return Object.freeze({
    id,
    name,
    muM3S2,
    meanRadiusM,
    massKg: muM3S2 / GRAVITATIONAL_CONSTANT_SI,
  });
}

/**
 * Central bodies supported by the orbital mechanics laboratory. Earth and
 * Mars use mean-radius spherical models; the Moon uses its volumetric mean
 * radius. Spherical symmetry is a deliberate simplification.
 */
export const CENTRAL_BODIES: readonly CentralBody[] = Object.freeze([
  defineBody("earth", "Earth", 3.986004418e14, 6.371e6),
  defineBody("moon", "Moon", 4.902800118e12, 1.7374e6),
  defineBody("mars", "Mars", 4.2828375214e13, 3.3895e6),
]);

/** Look up a central body by id, throwing RangeError for unknown ids. */
export function getCentralBody(id: CentralBodyId | string): CentralBody {
  const body = CENTRAL_BODIES.find((item) => item.id === id);
  if (!body) {
    throw new RangeError(
      `Unknown central body "${String(id)}". Use earth, moon, or mars.`,
    );
  }
  return body;
}
