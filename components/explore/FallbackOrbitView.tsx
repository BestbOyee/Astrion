import { REFERENCE_MISSION, REFERENCE_ORBIT } from "@/content/referenceMission";
import type { SimulationTelemetry } from "@/lib/hooks/useOrbitSimulation";
import { OrbitalSchematic } from "@/components/orbits/OrbitalSchematic";

interface FallbackOrbitViewProps {
  telemetry: SimulationTelemetry;
  selected: boolean;
}

/**
 * Non-WebGL view for devices without WebGL 2. It draws the same orbit model
 * as a 2D schematic and keeps updating from the shared simulation clock.
 */
export function FallbackOrbitView({
  telemetry,
  selected,
}: FallbackOrbitViewProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center px-2 pb-10 pt-14 sm:px-8 sm:pb-12 sm:pt-16">
      <OrbitalSchematic
        orbit={REFERENCE_ORBIT}
        positionKm={telemetry.positionKm}
        selected={selected}
        className="h-full w-full"
        title={`2D schematic of ${REFERENCE_MISSION.name} orbiting Earth. The satellite marker follows the live position from the circular orbit model.`}
      />
    </div>
  );
}
