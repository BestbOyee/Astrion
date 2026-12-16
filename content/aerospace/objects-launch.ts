import { DATA_UPDATED, type LaunchVehicleObject } from "./types";

export const LAUNCH_VEHICLE_OBJECTS: readonly LaunchVehicleObject[] = [
  {
    id: "saturn-v",
    slug: "saturn-v",
    name: "Saturn V",
    alternateNames: ["Saturn 5"],
    category: "launch-vehicle",
    subtype: "Heavy-lift lunar launch vehicle",
    diagramKind: "rocket",
    vehicleClass: "historical",
    manufacturerIds: ["boeing", "north-american-aviation", "mcdonnell-douglas"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "1967-11-09 (Apollo 4, uncrewed)",
    status: "historical",
    statusDetail:
      "Retired after the Apollo program; 13 flights between 1967 and 1973, including all crewed Apollo lunar landing missions.",
    purpose: "Launch Apollo spacecraft and crews to the Moon; later launch the Skylab station.",
    description:
      "Saturn V was the largest operational rocket of the Apollo era. Its three stages used five F-1 engines on the first stage and J-2 engines on the upper stages.",
    operatingEnvironment: "Atmospheric ascent, Earth orbit and translunar injection",
    missionIds: ["apollo-11", "skylab"],
    height: "110.6 m (363 ft) with the Apollo spacecraft",
    diameter: "10.1 m (33 ft) first stage",
    stages: 3,
    payloadCapacity:
      "About 118,000 kg to low Earth orbit; about 43,500 kg to translunar injection",
    propulsionType:
      "Liquid oxygen and RP-1 first stage (F-1 engines); liquid hydrogen and liquid oxygen upper stages (J-2 engines)",
    reusability: "Expendable",
    engineeringSystems: [
      {
        label: "S-IC first stage",
        summary: "Five F-1 engines and RP-1/LOX tanks produce liftoff thrust.",
      },
      {
        label: "S-II second stage",
        summary: "Five J-2 engines burn liquid hydrogen and liquid oxygen.",
      },
      {
        label: "S-IVB third stage",
        summary: "Single J-2 engine for orbital insertion and translunar injection.",
      },
      {
        label: "Instrument unit and launch escape",
        summary: "Guidance and control ring plus Apollo launch escape tower.",
      },
    ],
    specs: [
      { label: "First-stage engines", value: "Five Rocketdyne F-1 engines" },
      { label: "Liftoff thrust", value: "About 34 MN (7.6 million lbf)" },
      { label: "Flights", value: "13 (1967–1973)" },
    ],
    sourceIds: ["nasa-saturn-v", "nasa-apollo-11", "nasa-skylab"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Detailed component masses are not listed in the cited NASA summary.",
    ],
    tags: ["apollo", "lunar", "historical", "heavy-lift"],
  },
  {
    id: "falcon-9",
    slug: "falcon-9",
    name: "Falcon 9",
    alternateNames: ["Falcon 9 Block 5"],
    category: "launch-vehicle",
    subtype: "Reusable two-stage medium-lift launch vehicle",
    diagramKind: "rocket",
    vehicleClass: "reusable",
    manufacturerIds: ["spacex"],
    operatorIds: ["spacex"],
    firstFlightOrLaunch: "2010-06-04",
    status: "operational",
    statusDetail:
      "Active workhorse for commercial, NASA and government launches; the first stage and payload fairing are reusable on many missions.",
    purpose: "Place satellites and Dragon spacecraft into low Earth orbit and higher orbits.",
    description:
      "Falcon 9 is a two-stage rocket powered by LOX/RP-1 Merlin engines. Its first stage lands on droneships or on land, and Dragon crew and cargo missions launch on it.",
    operatingEnvironment: "Earth launch to low Earth orbit, geostationary transfer orbit and beyond",
    missionIds: ["iss-program"],
    height: "70 m (229.6 ft)",
    diameter: "3.7 m (12 ft)",
    stages: 2,
    payloadCapacity:
      "About 22,800 kg to low Earth orbit; about 8,300 kg to geostationary transfer orbit (SpaceX figures)",
    propulsionType:
      "LOX/RP-1: nine Merlin 1D engines on the first stage; one Merlin Vacuum engine on the second stage",
    reusability:
      "First stage and fairing are reusable after recovery on many missions; the second stage is expendable",
    engineeringSystems: [
      {
        label: "First stage",
        summary: "Nine Merlin engines, propellant tanks, landing legs and grid fins for recovery.",
      },
      {
        label: "Second stage",
        summary: "Single Merlin Vacuum engine and propellant tanks for orbital insertion.",
      },
      {
        label: "Fairing and payload",
        summary: "Two fairing halves protect the payload and separate in flight.",
      },
      {
        label: "Avionics and recovery",
        summary: "Flight computers, autonomous flight safety and booster landing guidance.",
      },
    ],
    specs: [
      { label: "First-stage engines", value: "9 × Merlin 1D" },
      { label: "Second-stage engine", value: "1 × Merlin Vacuum" },
      { label: "Recovery", value: "Drone ship or return-to-launch-site landings" },
    ],
    sourceIds: ["spacex-falcon-9", "spacex-dragon"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Payload capacity varies with orbit, recovery method and payload mass; consult SpaceX for current user-guide values.",
    ],
    tags: ["reusable", "orbital", "spacex", "operational"],
  },
  {
    id: "falcon-heavy",
    slug: "falcon-heavy",
    name: "Falcon Heavy",
    alternateNames: [],
    category: "launch-vehicle",
    subtype: "Heavy-lift partially reusable launch vehicle",
    diagramKind: "rocket",
    vehicleClass: "heavy-lift",
    manufacturerIds: ["spacex"],
    operatorIds: ["spacex"],
    firstFlightOrLaunch: "2018-02-06",
    status: "operational",
    statusDetail:
      "Active heavy-lift vehicle; side boosters land for reuse on many missions while the center core is expended.",
    purpose: "Launch heavy payloads to Earth orbit, Mars and outer-planet trajectories.",
    description:
      "Falcon Heavy combines three Falcon 9 first-stage cores, giving 27 Merlin engines at liftoff. It launched NASA's Europa Clipper spacecraft in October 2024.",
    operatingEnvironment: "Earth launch to low Earth orbit, geostationary transfer orbit and interplanetary trajectories",
    missionIds: ["europa-clipper"],
    height: "70 m (229.6 ft)",
    diameter: "3.7 m per core; about 12.2 m across the three cores",
    stages: 2,
    payloadCapacity:
      "About 63,800 kg to low Earth orbit; about 26,700 kg to geostationary transfer orbit; about 16,800 kg to Mars (SpaceX figures)",
    propulsionType:
      "27 Merlin 1D engines across three first-stage cores; one Merlin Vacuum engine on the second stage",
    reusability:
      "Side boosters reusable after landing; center core and second stage expendable",
    engineeringSystems: [
      {
        label: "Three first-stage cores",
        summary: "Two side boosters and a center core, each with nine Merlin engines.",
      },
      {
        label: "Second stage",
        summary: "Single Merlin Vacuum engine for orbital insertion and escape burns.",
      },
      {
        label: "Fairing and payload adapter",
        summary: "Large payload fairing and adapter for heavy spacecraft.",
      },
      {
        label: "Landing systems",
        summary: "Grid fins and landing legs on each core for booster recovery.",
      },
    ],
    specs: [
      { label: "Core and booster engines", value: "27 Merlin 1D engines total" },
      { label: "Notable mission", value: "Launch of Europa Clipper, 14 October 2024" },
      { label: "First flight payload", value: "Tesla Roadster test payload into heliocentric orbit" },
    ],
    sourceIds: ["spacex-falcon-heavy", "nasa-europa-clipper"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Performance figures depend on payload mass, target orbit and whether boosters are recovered.",
    ],
    tags: ["heavy-lift", "reusable", "spacex", "operational"],
  },
  {
    id: "starship",
    slug: "starship",
    name: "Starship",
    alternateNames: ["Starship/Super Heavy"],
    category: "launch-vehicle",
    subtype: "Fully reusable super-heavy launch system",
    diagramKind: "rocket",
    vehicleClass: "super-heavy",
    manufacturerIds: ["spacex"],
    operatorIds: ["spacex"],
    firstFlightOrLaunch: "2023-04-20 (first integrated flight test)",
    status: "in-development",
    statusDetail:
      "In orbital flight testing as of late 2026. Flight 15 in November 2026 deployed Starlink V3 satellites; the system is not yet operational for crewed or science missions.",
    purpose:
      "Fully reusable transport for crew and cargo to Earth orbit, the Moon, Mars and beyond.",
    description:
      "Starship pairs a Super Heavy booster with a Starship upper stage, both powered by liquid oxygen and methane Raptor engines. SpaceX is using an iterative test-flight campaign to mature the system.",
    operatingEnvironment: "Earth launch and orbital space; planned lunar and Mars destinations",
    missionIds: ["starship-flight-test"],
    height: "124 m (407 ft)",
    diameter: "9 m (29.5 ft)",
    stages: 2,
    payloadCapacity: "More than 100 t to orbit in a fully reusable configuration (SpaceX)",
    propulsionType:
      "Liquid oxygen and methane: 33 Raptor engines on Super Heavy; 6 Raptor engines on Starship",
    reusability:
      "Designed to be fully reusable; booster and ship recovery tests are ongoing",
    engineeringSystems: [
      {
        label: "Super Heavy booster",
        summary: "33 Raptor engines, grid fins and a hot-stage ring for stage separation.",
      },
      {
        label: "Starship upper stage",
        summary: "Six Raptor engines, heat-shield tiles, flaps and payload bay.",
      },
      {
        label: "Recovery and reuse",
        summary: "Launch tower catch arms and landing burns are being tested for reuse.",
      },
      {
        label: "Propellant and refueling",
        summary: "LOX/methane tanks; orbital propellant transfer is planned for future missions.",
      },
    ],
    specs: [
      { label: "Integrated flight tests", value: "15 by November 2026" },
      { label: "Flight 15 payload", value: "26 Starlink V3 satellites deployed (SpaceX)" },
      { label: "Propellants", value: "Liquid oxygen and liquid methane" },
    ],
    sourceIds: ["spacex-starship", "spacex-starship-flight-15"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Operational payload capacity, reusable turnaround time and life-support specifications are not finalized.",
      "Flight-test results are changing quickly; see SpaceX for the latest mission status.",
    ],
    tags: ["super-heavy", "reusable", "spacex", "in-development"],
  },
  {
    id: "sls",
    slug: "space-launch-system",
    name: "Space Launch System",
    alternateNames: ["SLS"],
    category: "launch-vehicle",
    subtype: "Super-heavy-lift rocket",
    diagramKind: "rocket",
    vehicleClass: "super-heavy",
    manufacturerIds: ["boeing", "northrop-grumman", "aerojet-rocketdyne"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "2022-11-16 (Artemis I, uncrewed)",
    status: "operational",
    statusDetail:
      "Flew Artemis I in 2022 and Artemis II with crew in April 2026; later configurations remain in development.",
    purpose: "Launch Orion spacecraft and heavy payloads toward the Moon.",
    description:
      "The Space Launch System uses a core stage with four RS-25 engines and two five-segment solid rocket boosters. Block 1 launched Orion on Artemis I and Artemis II.",
    operatingEnvironment: "Earth launch to low Earth orbit and translunar injection",
    missionIds: ["artemis-ii"],
    height: "98 m (322 ft) for Block 1 with Orion",
    diameter: "8.4 m core stage; 5.1 m upper stage",
    stages: 2,
    payloadCapacity:
      "About 27 t to translunar injection and about 95 t to low Earth orbit for Block 1",
    propulsionType:
      "Core stage: four RS-25 liquid hydrogen/LOX engines; two five-segment solid rocket boosters; upper stage: RL10 engine",
    reusability: "Expendable",
    engineeringSystems: [
      {
        label: "Core stage",
        summary: "Large liquid hydrogen and liquid oxygen tanks with four RS-25 engines.",
      },
      {
        label: "Solid rocket boosters",
        summary: "Two five-segment boosters provide most of the liftoff thrust.",
      },
      {
        label: "Interim Cryogenic Propulsion Stage",
        summary: "RL10-powered upper stage that performs the translunar injection burn.",
      },
      {
        label: "Avionics and integration",
        summary: "Flight computers, stage adapters and Orion launch abort integration.",
      },
    ],
    specs: [
      { label: "Artemis I launch", value: "16 November 2022" },
      { label: "Artemis II launch", value: "1 April 2026" },
      { label: "Boosters", value: "Two five-segment solid rocket boosters" },
    ],
    sourceIds: ["nasa-sls", "nasa-artemis-ii-launch", "nasa-artemis-ii"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Specifications for Block 1B and Block 2 configurations are not included because they remain in development.",
    ],
    tags: ["nasa", "artemis", "super-heavy", "operational"],
  },
  {
    id: "ariane-6",
    slug: "ariane-6",
    name: "Ariane 6",
    alternateNames: ["Ariane 62", "Ariane 64"],
    category: "launch-vehicle",
    subtype: "Expendable heavy-lift launch vehicle",
    diagramKind: "rocket",
    vehicleClass: "heavy-lift",
    manufacturerIds: ["ariane-group"],
    operatorIds: ["arianespace"],
    firstFlightOrLaunch: "2024-07-09 (Ariane 62 inaugural flight)",
    status: "operational",
    statusDetail:
      "In service since July 2024; the four-booster Ariane 64 variant made its first flight on 12 February 2026.",
    purpose: "Provide independent European access to space for institutional and commercial payloads.",
    description:
      "Ariane 6 is a modular rocket with two or four solid rocket boosters, a Vulcain 2.1 main stage and a reignitable Vinci upper stage. It replaces Ariane 5.",
    operatingEnvironment: "Earth launch to low Earth orbit, Sun-synchronous orbit, geostationary transfer orbit and escape trajectories",
    missionIds: ["ariane-6-inaugural"],
    height: "56 m with short fairing; 62 m with long fairing on Ariane 64",
    diameter: "5.4 m",
    stages: 2,
    payloadCapacity:
      "Ariane 62: 11.1 t to LEO and 5.0 t to GTO; Ariane 64: 22.6 t to LEO and 11.7 t to GTO (ArianeGroup)",
    propulsionType:
      "Main stage: Vulcain 2.1 (LOX/LH2); upper stage: reignitable Vinci (LOX/LH2); boosters: P120C or P160C solid rocket motors",
    reusability: "Expendable",
    engineeringSystems: [
      {
        label: "Main cryogenic stage",
        summary: "Vulcain 2.1 engine and liquid hydrogen/oxygen tanks form the central core.",
      },
      {
        label: "Upper stage",
        summary: "Reignitable Vinci engine allows multiple payload deployments and deorbit burns.",
      },
      {
        label: "Solid rocket boosters",
        summary: "Two or four P120C/P160C boosters add liftoff thrust depending on variant.",
      },
      {
        label: "Fairing and payload accommodation",
        summary: "5.4 m fairing in 14 m or 20 m lengths with payload dispensers.",
      },
    ],
    specs: [
      { label: "First Ariane 64 flight", value: "12 February 2026, 32 Amazon Leo satellites (ESA)" },
      { label: "Fairing", value: "5.4 m diameter; 14 m or 20 m length" },
      { label: "Launch site", value: "Europe's Spaceport, French Guiana" },
    ],
    sourceIds: ["esa-ariane-6", "arianegroup-ariane-6", "esa-ariane-6-four-boosters"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Payload capacity varies with fairing, booster variant and orbit; ESA and ArianeGroup publish slightly different rounded values.",
    ],
    tags: ["europe", "heavy-lift", "ariane", "operational"],
  },
  {
    id: "electron",
    slug: "electron",
    name: "Electron",
    alternateNames: [],
    category: "launch-vehicle",
    subtype: "Small-lift orbital rocket",
    diagramKind: "rocket",
    vehicleClass: "small-lift",
    manufacturerIds: ["rocket-lab"],
    operatorIds: ["rocket-lab"],
    firstFlightOrLaunch: "2017-05-25 (first test flight)",
    status: "operational",
    statusDetail:
      "Active small-satellite launcher with more than 80 launches by 2026 and an optional Kick Stage for precise orbit insertion.",
    purpose: "Launch small satellites and CubeSats to dedicated low Earth orbits.",
    description:
      "Electron is a carbon-composite small rocket powered by additively manufactured Rutherford engines. Its Kick Stage can raise orbits, change inclination or deorbit payloads.",
    operatingEnvironment: "Earth launch to low Earth orbit and Sun-synchronous orbit",
    missionIds: ["electron-first-orbital"],
    height: "18 m (59 ft)",
    diameter: "1.2 m (3.9 ft)",
    stages: 2,
    payloadCapacity:
      "Up to 300 kg to low Earth orbit (Rocket Lab); nominal 200 kg to a 500 km Sun-synchronous orbit",
    propulsionType:
      "LOX/kerosene Rutherford engines: nine on the first stage, one vacuum engine on the second stage; Curie engine on the Kick Stage",
    reusability:
      "Marketed as reusable-capable; no routine first-stage reuse as of 2026",
    engineeringSystems: [
      {
        label: "First stage",
        summary: "Nine Rutherford engines and carbon-composite propellant tanks.",
      },
      {
        label: "Second stage",
        summary: "Vacuum-optimized Rutherford engine for orbital insertion.",
      },
      {
        label: "Kick Stage",
        summary: "Optional small stage with a Curie engine for precise orbit adjustments and deorbit.",
      },
      {
        label: "Fairing and avionics",
        summary: "Payload fairing, flight computers and range safety systems.",
      },
    ],
    specs: [
      { label: "Stages", value: "2 stages plus optional Kick Stage" },
      { label: "Structure", value: "Carbon-fiber composite" },
      { label: "Launch sites", value: "Māhia Peninsula, New Zealand; Wallops Island, Virginia" },
    ],
    sourceIds: ["rocketlab-electron", "rocketlab-electron-guide"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Payload capacity depends on orbit, launch site and whether the Kick Stage is used.",
      "Routine first-stage reuse has not been demonstrated as of the cited sources.",
    ],
    tags: ["small-lift", "rocket-lab", "operational"],
  },
  {
    id: "soyuz",
    slug: "soyuz",
    name: "Soyuz",
    alternateNames: ["Soyuz 2.1a", "Soyuz-FG", "Soyuz-2"],
    category: "launch-vehicle",
    subtype: "Medium-lift crew and cargo launch vehicle",
    diagramKind: "rocket",
    vehicleClass: "orbital",
    manufacturerIds: ["tskb-progress"],
    operatorIds: ["roscosmos"],
    firstFlightOrLaunch: "1966-11-28 (first uncrewed Soyuz rocket flight)",
    status: "operational",
    statusDetail:
      "Still active for crewed Soyuz MS flights to the ISS and cargo launches; the Soyuz-2 family is the current production version.",
    purpose: "Launch crews, cargo and satellites to low Earth orbit and the ISS.",
    description:
      "The Soyuz rocket family has flown since the 1960s and is the longest-serving orbital launch vehicle in use. Crewed variants launch Soyuz spacecraft to the ISS; uncrewed variants launch Progress cargo ships and satellites.",
    operatingEnvironment: "Earth launch to low Earth orbit and International Space Station rendezvous",
    missionIds: ["iss-program"],
    height: "46.2 m (Soyuz 2.1a)",
    diameter: "10.3 m across the strap-on boosters; 2.95 m core diameter",
    stages: 3,
    payloadCapacity: "About 7,020 kg to low Earth orbit (Soyuz 2.1a, ESA)",
    propulsionType:
      "LOX/kerosene: four RD-107A boosters, RD-108A core engine and RD-0110 upper stage engine",
    reusability: "Expendable",
    engineeringSystems: [
      {
        label: "Strap-on boosters",
        summary: "Four RD-107A boosters provide initial thrust and separate in flight.",
      },
      {
        label: "Core stage",
        summary: "Central block with an RD-108A engine continues ascent after booster separation.",
      },
      {
        label: "Upper stage",
        summary: "RD-0110 engine and upper stage perform final orbital insertion.",
      },
      {
        label: "Crewed variant systems",
        summary: "Launch escape system and payload fairing for Soyuz crew spacecraft.",
      },
    ],
    specs: [
      { label: "Boosters", value: "4 × RD-107A" },
      { label: "Core engine", value: "1 × RD-108A" },
      { label: "Upper stage engine", value: "1 × RD-0110" },
    ],
    sourceIds: ["esa-soyuz", "nasa-iss"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Performance and configuration differ across Soyuz variants (Soyuz-FG, Soyuz 2.1a and Soyuz 2.1b); figures given are for Soyuz 2.1a.",
    ],
    tags: ["russia", "crew", "iss", "operational"],
  },
  {
    id: "delta-iv-heavy",
    slug: "delta-iv-heavy",
    name: "Delta IV Heavy",
    alternateNames: [],
    category: "launch-vehicle",
    subtype: "Heavy-lift expendable launch vehicle",
    diagramKind: "rocket",
    vehicleClass: "heavy-lift",
    manufacturerIds: ["ula"],
    operatorIds: ["ula"],
    firstFlightOrLaunch: "2004-12-21 (first test flight)",
    status: "historical",
    statusDetail:
      "Retired after its final flight on 9 April 2024 carrying the NROL-70 payload for the U.S. National Reconnaissance Office.",
    purpose: "Launch heavy national security, science and test payloads to high-energy orbits.",
    description:
      "Delta IV Heavy used three Common Booster Cores with RS-68A engines and an RL10B-2 upper stage. It launched NASA's Orion EFT-1 test flight in December 2014.",
    operatingEnvironment: "Earth launch to low Earth orbit, geostationary orbit and heliocentric trajectories",
    missionIds: ["eft-1"],
    height: "72 m (235 ft)",
    diameter: "5.1 m core diameter",
    stages: 2,
    payloadCapacity: "About 28.8 t to low Earth orbit; about 14.2 t to geostationary transfer orbit",
    propulsionType:
      "Three RS-68A LOX/LH2 common booster cores; RL10B-2 upper stage engine",
    reusability: "Expendable",
    engineeringSystems: [
      {
        label: "Common booster cores",
        summary: "Three cores each powered by an RS-68A engine burn hydrogen and oxygen.",
      },
      {
        label: "Upper stage",
        summary: "RL10B-2 engine and deployable nozzle extension for high-energy orbits.",
      },
      {
        label: "Payload fairing",
        summary: "5 m class fairing protects large payloads during ascent.",
      },
      {
        label: "Avionics",
        summary: "Guidance, navigation and flight control computers.",
      },
    ],
    specs: [
      { label: "First-stage engines", value: "3 × Aerojet Rocketdyne RS-68A" },
      { label: "Notable mission", value: "Orion EFT-1 uncrewed test flight, 5 December 2014" },
      { label: "Final flight", value: "9 April 2024 (NROL-70)" },
    ],
    sourceIds: ["ulalaunch-delta-iv-heavy", "nasa-orion-overview"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Detailed component masses and orbit-specific payload performance are not listed in the cited ULA summary.",
    ],
    tags: ["heavy-lift", "ula", "historical", "expendable"],
  },
  {
    id: "space-shuttle",
    slug: "space-shuttle",
    name: "Space Shuttle",
    alternateNames: ["Space Transportation System (STS)", "Space Shuttle orbiter"],
    category: "launch-vehicle",
    subtype: "Partially reusable crewed launch and landing system",
    diagramKind: "shuttle",
    vehicleClass: "reusable",
    manufacturerIds: ["rockwell-international"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "1981-04-12 (STS-1, Columbia)",
    status: "historical",
    statusDetail:
      "Retired in 2011 after 135 missions; flew from 1981 to 2011 and supported ISS assembly, Hubble deployment and servicing, and science missions.",
    purpose: "Carry crews and cargo to low Earth orbit and land as a reusable winged orbiter.",
    description:
      "The Space Shuttle stack combined a winged orbiter, a large external propellant tank and two solid rocket boosters. Five orbiters flew 135 missions over 30 years.",
    operatingEnvironment: "Earth launch to low Earth orbit and unpowered runway landing",
    missionIds: ["iss-program", "hubble"],
    height: "56.1 m (184 ft) full stack",
    diameter: "8.4 m external tank diameter",
    payloadCapacity: "Up to about 27,500 kg to low Earth orbit (NASA)",
    propulsionType:
      "Orbiter: three RS-25 LOX/LH2 main engines; two four-segment solid rocket boosters; orbital maneuvering system: two AJ10 engines",
    reusability:
      "Partially reusable: orbiter and solid rocket boosters were recovered and reused; external tank was expended",
    engineeringSystems: [
      {
        label: "Orbiter",
        summary: "Crew cabin, payload bay, wings, thermal protection tiles and main engines.",
      },
      {
        label: "External Tank",
        summary: "Expendable liquid hydrogen and liquid oxygen tank feeding the main engines.",
      },
      {
        label: "Solid Rocket Boosters",
        summary: "Two boosters provide liftoff thrust and parachute into the ocean for reuse.",
      },
      {
        label: "Orbital Maneuvering System",
        summary: "Engines and reaction control thrusters for orbit insertion, rendezvous and deorbit.",
      },
    ],
    specs: [
      { label: "Orbiter length", value: "37.2 m" },
      { label: "Wingspan", value: "23.8 m" },
      { label: "Missions", value: "135 (1981–2011)" },
      { label: "Orbiters", value: "Columbia, Challenger, Discovery, Atlantis and Endeavour" },
    ],
    sourceIds: ["nasa-space-shuttle", "nasa-rs25", "nasa-shuttle-external-tank"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Shuttle performance varied with orbit, payload and launch site; values are approximate.",
      "The number of stages is not directly comparable to a conventional rocket stack, so no single stage count is given.",
    ],
    tags: ["reusable", "crewed", "nasa", "historical"],
  },
];
