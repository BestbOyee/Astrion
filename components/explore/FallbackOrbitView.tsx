"use client";

import type { ExploreSatellite } from "@/content/exploreSatellites";
import { stateAtTime } from "@/modules/orbits";
import {
  OrbitalSchematic,
  type SchematicSatellite,
} from "@/components/orbits/OrbitalSchematic";

interface FallbackOrbitViewProps {
  satellites: readonly ExploreSatellite[];
  selectedId: string | null;
  elapsedSeconds: number;
}

/**
 * Non-WebGL view for devices without WebGL 2. It draws the same orbit model
 * as the 3D scene as a 2D schematic and keeps updating from the shared
 * simulation clock. Every satellite in the scene is shown.
 */
export function FallbackOrbitView({
  satellites,
  selectedId,
  elapsedSeconds,
}: FallbackOrbitViewProps) {
  const primary = satellites[0];
  if (!primary) return null;

  const primaryState = stateAtTime(primary.orbit, elapsedSeconds);
  const companions: SchematicSatellite[] = satellites
    .slice(1)
    .map((satellite) => ({
      id: satellite.id,
      name: satellite.name,
      orbit: satellite.orbit,
      positionKm: stateAtTime(satellite.orbit, elapsedSeconds).positionKm,
      color: satellite.color,
      selected: selectedId === satellite.id,
    }));

  const names = satellites.map((satellite) => satellite.name).join(", ");
  const title = `2D schematic of ${satellites.length} satellites orbiting Earth: ${names}. Each marker follows the simulated position from the circular orbit model. Orbit spacing is enlarged and not to scale.`;

  return (
    <div className="absolute inset-0 flex items-center justify-center px-2 pb-10 pt-14 sm:px-8 sm:pb-12 sm:pt-16">
      <OrbitalSchematic
        orbit={primary.orbit}
        positionKm={primaryState.positionKm}
        selected={selectedId === primary.id}
        color={primary.color}
        satellites={companions}
        className="h-full w-full"
        title={title}
      />
    </div>
  );
}
