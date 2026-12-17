import Link from "next/link";
import { ChevronDownIcon } from "@/components/ui/Icons";

const EQUATIONS = [
  "v = √(μ / r)",
  "T = 2π√(a³ / μ)",
  "v_esc = √(2μ / r)",
  "F = G·m₁·m₂ / r²",
  "ε = v²/2 − μ/r = −μ/(2a)",
  "r_p = a(1 − e),  r_a = a(1 + e)",
  "M = E − e·sin E",
  "Δv_plane = 2v·sin(Δi/2)",
] as const;

const LINK_CLASS =
  "font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal";

/** Equations, constants, and limitations shown below the orbital laboratory. */
export function ModelNotes() {
  return (
    <details className="group rounded-2xl border border-line/80 bg-panel/60">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-frost transition-colors hover:bg-white/[0.025] sm:px-6">
        Model, equations, units, and assumptions
        <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
      </summary>

      <div className="space-y-5 border-t border-line/60 px-5 py-5 text-sm leading-6 text-mist sm:px-6">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {EQUATIONS.map((equation) => (
            <p
              key={equation}
              className="rounded-lg border border-line/70 bg-abyss/60 px-3 py-2.5 font-mono text-[12px] text-frost"
            >
              {equation}
            </p>
          ))}
        </div>

        <div className="space-y-2 font-mono text-[11px] leading-5 text-dim">
          <p>
            SI internally: m, s, kg, N, J/kg. Display units: km, km/s, min/h,
            MJ/kg, kN. Rounding happens only at display; every readout, marker,
            and graph is computed from the engine.
          </p>
          <p>
            G = 6.67430 × 10⁻¹¹ m³ kg⁻¹ s⁻² · Earth μ = 3.986004418 × 10¹⁴ m³/s²,
            R = 6,371.0 km · Moon μ = 4.902800118 × 10¹² m³/s², R = 1,737.4 km
            · Mars μ = 4.2828375214 × 10¹³ m³/s², R = 3,389.5 km. Central-body
            mass is derived as μ / G so F = G·m₁·m₂/r² agrees with every
            μ-based formula.
          </p>
        </div>

        <ul className="list-disc space-y-1.5 pl-4 marker:text-dim">
          <li>
            <span className="text-frost">Idealized two-body model.</span>{" "}
            The central body is a fixed, spherically symmetric point mass and
            the spacecraft is a test particle. The orbit plane is fixed in
            inertial space with periapsis on the +x axis; the focus is at the
            body centre. This is an educational calculation, not live
            spacecraft tracking, an ephemeris, or a precise real-time mission
            prediction.
          </li>
          <li>
            <span className="text-frost">Effects omitted.</span> Atmospheric
            drag, oblateness (J2), third-body gravity, solar radiation
            pressure, thrust, finite-burn losses, relativity, and mass loss are
            not modeled. These are scientific calculations for learning, not a
            complete real-world mission simulation.
          </li>
          <li>
            <span className="text-frost">Bound orbits only.</span> The engine
            accepts 0 ≤ e &lt; 1; the lab limits eccentricity to 0.9 so
            apoapsis stays finite and visible. Escape speed is calculated for
            comparison, but parabolic and hyperbolic trajectories are not
            simulated. Guided experiment 05 compares escape speed with this
            bound-orbit limit. An e = 0 orbit is labeled circular;
            eccentricities below 0.000001 are treated as circular for that
            label only.
          </li>
          <li>
            <span className="text-frost">Bodies and altitude.</span> Each
            central body is a sphere with its tabulated mean radius, and
            altitude h is measured above that surface: r = R + h. Earth&apos;s
            3D surface uses NASA Blue Marble imagery (public domain); Moon and
            Mars use plain rock-coloured spheres, not surface maps. Switching
            bodies clamps altitude to the new body&apos;s lab range.
          </li>
          <li>
            <span className="text-frost">Spacecraft mass.</span> Mass enters
            only F = G·m₁·m₂/r². In the two-body equations of motion it cancels
            from acceleration, specific energy, speed, and period, so the mass
            control changes force readouts and the force graph only. A finite
            spacecraft mass does not move the central body in this model.
          </li>
          <li>
            <span className="text-frost">Propagation.</span> Position and
            velocity come from Kepler&apos;s equation M = E − e·sin E, solved
            each frame with a bracketed Newton iteration for the eccentric
            anomaly E; mean anomaly is M = n·t with n = √(μ/a³). The
            trajectory curve is the closed ellipse sampled evenly in eccentric
            anomaly; the speed graph samples it evenly in time (mean anomaly).
            Simulation time and wall-clock timing stay in the simulation hook,
            outside the scientific engine.
          </li>
          <li>
            <span className="text-frost">Display and viewport.</span>{" "}
            Orbit distances in the 3D viewport use one scene unit per
            central-body mean radius, so the drawn ellipse matches the model
            relative to the sphere. The spacecraft marker, labels, and apsides
            markers are enlarged for visibility and are not to scale. Use the
            viewport&apos;s 2D view button to switch to the SVG schematic at
            any time; it uses the same orbit and simulation clock but is not a
            measuring diagram. The 3D scene also draws a decorative star field
            that is not part of the orbital model. No ground-track, body
            rotation, or orbital-plane orientation model is included on this
            page.
          </li>
          <li>
            <span className="text-frost">Time controls.</span> Simulation speed
            is simulated seconds per real second. Pause stops the clock without
            changing the orbit; reset clock returns elapsed time to zero
            (periapsis); reset lab restores all defaults. With reduced motion
            enabled, the simulation starts paused and runs only after Play is
            pressed.
          </li>
          <li>
            <span className="text-frost">Maneuver planner.</span> Transfers
            start from a circular parking orbit at the current periapsis
            radius. Hohmann burns are two impulsive tangential prograde burns
            on one half-ellipse; bi-elliptic burns add a third retrograde burn
            after two half-ellipse coasts through an intermediate apoapsis.
            Delta-v and coast time use the same two-body μ and a = (r_p + r_a)/2
            relations as the main lab. Plane-change delta-v uses Δv =
            2v·sin(Δi/2) at constant circular radius and is a separate estimate,
            not combined with transfer burns. Burns are instantaneous, with no
            drag, oblateness, third-body gravity, finite-burn loss, or
            inclination geometry; the overlay is planar.
          </li>
          <li>
            <span className="text-frost">Saved investigations.</span> Saving is
            optional and uses this browser&apos;s local storage only. A
            snapshot stores the body, periapsis altitude, eccentricity, mass,
            title, note, and save time. Nothing is uploaded, and clearing site
            data or opening another browser removes access to local snapshots.
          </li>
        </ul>

        <p>
          Go deeper with{" "}
          <Link href="/learn/elliptical-orbits" className={LINK_CLASS}>
            Lesson 03 on elliptical orbits and energy
          </Link>{" "}
          or the{" "}
          <Link href="/experiment" className={LINK_CLASS}>
            circular orbit lab and ground tracks
          </Link>
          . See the same circular model applied to spacecraft in{" "}
          <Link href="/explore" className={LINK_CLASS}>
            Explore
          </Link>{" "}
          and real missions in{" "}
          <Link href="/discover" className={LINK_CLASS}>
            Discover
          </Link>
          . The engine lives in{" "}
          <code className="font-mono text-[12px] text-frost">
            modules/orbital-mechanics/
          </code>{" "}
          with automated tests in{" "}
          <code className="font-mono text-[12px] text-frost">
            tests/orbitalMechanics.test.ts
          </code>{" "}
          and{" "}
          <code className="font-mono text-[12px] text-frost">
            tests/orbitalManeuvers.test.ts
          </code>
          .
        </p>
      </div>
    </details>
  );
}
