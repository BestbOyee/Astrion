import { DATA_UPDATED, type StationObject } from "./types";

export const STATION_OBJECTS: readonly StationObject[] = [
  {
    id: "iss",
    slug: "international-space-station",
    name: "International Space Station",
    alternateNames: ["ISS"],
    category: "station",
    subtype: "Crewed orbital laboratory",
    diagramKind: "space-station",
    stationClass: "crewed-station",
    manufacturerIds: ["boeing", "northrop-grumman", "airbus", "energia"],
    operatorIds: ["nasa", "roscosmos", "esa", "jaxa", "csa"],
    firstFlightOrLaunch: "1998-11-20 (Zarya control module launched)",
    status: "operational",
    statusDetail:
      "Continuously crewed since 2 November 2000; NASA plans to operate the station through 2030.",
    purpose: "Provide a long-duration microgravity laboratory and testbed for human spaceflight.",
    description:
      "The ISS is a modular station assembled in low Earth orbit by the United States, Russia, Europe, Japan and Canada. It hosts continuous crews, science experiments and visiting crew and cargo spacecraft.",
    operatingEnvironment: "Low Earth orbit, about 400–420 km altitude, 51.6° inclination",
    missionIds: ["iss-program"],
    orbit: "Low Earth orbit, about 400–420 km altitude; 51.6° inclination",
    crewCapacity: "Typically 7 long-duration crew members; visiting crews increase totals temporarily",
    pressurizedVolume: "About 388 m³ (13,700 ft³) (NASA)",
    mass: "About 420,000 kg (NASA)",
    engineeringSystems: [
      {
        label: "Integrated Truss and solar arrays",
        summary: "Large truss carries solar arrays, radiators, batteries and external payloads.",
      },
      {
        label: "Pressurized modules",
        summary: "U.S., Russian, European and Japanese laboratories and habitation modules.",
      },
      {
        label: "Thermal control and life support",
        summary: "Radiators, ammonia loops, oxygen generation and carbon dioxide removal keep the crew alive.",
      },
      {
        label: "Robotics and visiting vehicles",
        summary: "Canadarm2, docking ports and berthing ports support crew and cargo vehicles.",
      },
      {
        label: "Communications",
        summary: "Tracking and data relay satellites and ground links handle voice, video and science data.",
      },
    ],
    specs: [
      { label: "Continuously crewed since", value: "2 November 2000" },
      { label: "Pressurized volume", value: "About 388 m³ (NASA)" },
      { label: "Mass", value: "About 420,000 kg (NASA)" },
      { label: "Partner agencies", value: "NASA, Roscosmos, ESA, JAXA and CSA" },
    ],
    sourceIds: ["nasa-iss", "esa-iss"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Exact mass and volume change as modules and visiting vehicles are added.",
    ],
    tags: ["crew", "iss", "laboratory", "operational"],
  },
  {
    id: "tiangong",
    slug: "tiangong-space-station",
    name: "Tiangong space station",
    alternateNames: ["China Space Station", "CSS"],
    category: "station",
    subtype: "Crewed orbital station",
    diagramKind: "space-station",
    stationClass: "crewed-station",
    manufacturerIds: ["cast"],
    operatorIds: ["cmsa"],
    firstFlightOrLaunch: "2021-04-29 (Tianhe core module launched)",
    status: "operational",
    statusDetail:
      "Operational in low Earth orbit with a three-module T configuration assembled in 2022; continuously crewed since June 2022.",
    purpose:
      "Support long-duration Chinese crewed spaceflight, microgravity research and technology demonstrations.",
    description:
      "Tiangong is China's permanently crewed space station, made of the Tianhe core module and the Wentian and Mengtian laboratory modules. Shenzhou crews and Tianzhou cargo ships visit the station.",
    operatingEnvironment: "Low Earth orbit, about 380–390 km altitude, 41.5° inclination",
    missionIds: ["tiangong-program"],
    orbit: "Low Earth orbit, about 380–390 km; 41.5° inclination",
    crewCapacity: "3 (6 during crew handovers)",
    pressurizedVolume:
      "About 110 m³ of living space (public figures vary; some sources quote about 122 m³ habitable volume)",
    mass:
      "About 66 t in the three-module configuration; approximately 100 t with docked crew and cargo vehicles",
    engineeringSystems: [
      {
        label: "Tianhe core module",
        summary: "Provides life support, control, power distribution and docking ports.",
      },
      {
        label: "Wentian and Mengtian laboratories",
        summary: "Two science modules attached on opposite sides of the core module.",
      },
      {
        label: "Solar arrays and power",
        summary: "Large flexible solar wings on the modules generate electrical power.",
      },
      {
        label: "Thermal control and EVA",
        summary: "External thermal loops, radiators and an airlock for spacewalks.",
      },
      {
        label: "Robotics and visiting vehicles",
        summary: "Robotic arm and ports for Shenzhou crew and Tianzhou cargo craft.",
      },
    ],
    specs: [
      { label: "Modules", value: "Tianhe (core), Wentian (lab), Mengtian (lab)" },
      { label: "T-configuration completed", value: "November 2022" },
      {
        label: "Launch vehicles",
        value: "Long March 5B for modules; Long March 2F for crew; Long March 7 for cargo",
      },
    ],
    sourceIds: ["eoportal-tiangong"],
    verification: "partial",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Official current mass and pressurized volume figures vary across public sources; figures are approximate.",
      "The Xuntian space telescope module was planned as a co-orbiting facility and is not included here.",
    ],
    tags: ["crew", "china", "laboratory", "operational"],
  },
  {
    id: "mir",
    slug: "mir-space-station",
    name: "Mir",
    alternateNames: ["Mir space station"],
    category: "station",
    subtype: "Historical crewed orbital station",
    diagramKind: "space-station",
    stationClass: "historical-station",
    manufacturerIds: ["energia"],
    operatorIds: ["roscosmos"],
    firstFlightOrLaunch: "1986-02-20 (core module launched)",
    status: "historical",
    statusDetail:
      "Deorbited on 23 March 2001 after 15 years in orbit; assembled from multiple modules and visited by Soviet, Russian and international crews.",
    purpose: "Long-duration crewed research station and precursor to ISS cooperation.",
    description:
      "Mir was a modular Soviet and later Russian space station. It hosted long-duration crews and the Shuttle-Mir program, in which U.S. astronauts lived and worked aboard the station.",
    operatingEnvironment: "Low Earth orbit, about 350–400 km altitude; 51.6° inclination",
    missionIds: ["mir-station"],
    orbit: "Low Earth orbit, about 350–400 km; 51.6° inclination",
    crewCapacity:
      "Typically 3 long-duration crew; visiting crews raised totals temporarily",
    engineeringSystems: [
      {
        label: "Core module",
        summary: "Original habitation and control module with docking ports.",
      },
      {
        label: "Science and docking modules",
        summary: "Kvant, Kristall, Spektr, Priroda and docking module added laboratory and docking capability.",
      },
      {
        label: "Power and thermal control",
        summary: "Solar arrays and thermal control loops supported station systems.",
      },
      {
        label: "Visiting spacecraft",
        summary: "Progress cargo ships and Soyuz crews, later joined by Space Shuttle missions.",
      },
    ],
    specs: [
      { label: "Core module launch", value: "20 February 1986" },
      { label: "Deorbit date", value: "23 March 2001" },
      {
        label: "Notable cooperation",
        value: "Shuttle-Mir program and long-duration U.S. astronaut stays",
      },
    ],
    sourceIds: ["nasa-shuttle-mir"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Pressurized volume and final mass are not listed in the cited NASA overview.",
      "Operator listed is Roscosmos, successor to the Soviet space program that began Mir.",
    ],
    tags: ["crew", "russia", "historical", "shuttle-mir"],
  },
  {
    id: "skylab",
    slug: "skylab",
    name: "Skylab",
    alternateNames: [],
    category: "station",
    subtype: "Historical crewed orbital workshop",
    diagramKind: "space-station",
    stationClass: "historical-station",
    manufacturerIds: ["mcdonnell-douglas"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "1973-05-14",
    status: "historical",
    statusDetail:
      "Operated in low Earth orbit from 1973 to 1974 with three crewed visits; reentered Earth's atmosphere on 11 July 1979.",
    purpose:
      "First U.S. space station; microgravity, solar astronomy and Earth observation research.",
    description:
      "Skylab was built from a converted Saturn V third stage and launched on a modified Saturn V. Three crews visited the station in 1973 and 1974 for long-duration missions.",
    operatingEnvironment: "Low Earth orbit, about 435 km altitude; 50° inclination",
    missionIds: ["skylab"],
    orbit: "Low Earth orbit, about 435 km; 50° inclination",
    crewCapacity: "3",
    mass: "About 77,000 kg (NASA)",
    engineeringSystems: [
      {
        label: "Orbital Workshop",
        summary: "Converted S-IVB stage fitted out as crew quarters and work area.",
      },
      {
        label: "Apollo Telescope Mount",
        summary: "Solar observatory attached to the workshop with its own solar arrays.",
      },
      {
        label: "Docking and airlock",
        summary: "Multiple docking adapter and airlock supported Apollo crew visits and spacewalks.",
      },
      {
        label: "Power and thermal control",
        summary: "Solar arrays and a sunshade installed by the first crew after launch damage.",
      },
    ],
    specs: [
      { label: "Crewed missions", value: "Skylab 2, 3 and 4 (1973–1974)" },
      { label: "Launch vehicle", value: "Modified Saturn V" },
      { label: "Reentry", value: "11 July 1979" },
    ],
    sourceIds: ["nasa-skylab", "nasa-saturn-v"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Pressurized volume and detailed power specifications are not listed in the cited NASA overview.",
    ],
    tags: ["crew", "nasa", "historical", "workshop"],
  },
  {
    id: "gateway",
    slug: "gateway",
    name: "Gateway",
    alternateNames: ["Lunar Gateway"],
    category: "station",
    subtype: "Planned lunar-orbit space station (paused)",
    diagramKind: "space-station",
    stationClass: "planned-station",
    manufacturerIds: ["northrop-grumman", "maxar"],
    operatorIds: ["nasa", "esa", "jaxa", "csa"],
    firstFlightOrLaunch:
      "No launch date assigned; first elements were planned for no earlier than 2027 before the March 2026 pause",
    status: "planned",
    statusDetail:
      "NASA announced on 24 March 2026 that it intends to pause Gateway in its current form and shift focus to lunar surface infrastructure. Applicable hardware is being repurposed, and no launch date is assigned.",
    purpose:
      "Planned small station in lunar orbit to support Artemis missions, science and deep-space technology testing.",
    description:
      "Gateway was planned as a NASA-led international outpost in a near-rectilinear halo orbit around the Moon. Its first elements were the Power and Propulsion Element and the Habitation and Logistics Outpost; in 2026 NASA paused the program in its current form.",
    operatingEnvironment: "Planned near-rectilinear halo orbit (NRHO) around the Moon",
    missionIds: ["gateway-program"],
    orbit: "Near-rectilinear halo orbit (NRHO) around the Moon (planned, paused in 2026)",
    engineeringSystems: [
      {
        label: "Power and Propulsion Element",
        summary: "Solar electric propulsion, communications and power bus for the station.",
      },
      {
        label: "Habitation and Logistics Outpost",
        summary: "Pressurized module for crew habitation, research and logistics.",
      },
      {
        label: "Docking and visiting vehicles",
        summary: "Planned ports for Orion, lunar landers and resupply spacecraft.",
      },
      {
        label: "International modules",
        summary: "Partner contributions were planned for habitation, refueling and science.",
      },
    ],
    specs: [
      {
        label: "Initial elements",
        value: "Power and Propulsion Element (PPE) and Habitation and Logistics Outpost (HALO)",
      },
      { label: "Status change", value: "Paused in current form on 24 March 2026 (NASA)" },
      { label: "International partners listed by NASA", value: "CSA, ESA, JAXA and MBRSC" },
    ],
    sourceIds: ["nasa-gateway", "nasa-gateway-pause"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Crew capacity, pressurized volume, mass and launch date are not finalized after the March 2026 pause.",
    ],
    tags: ["planned", "moon", "artemis", "paused"],
  },
];
