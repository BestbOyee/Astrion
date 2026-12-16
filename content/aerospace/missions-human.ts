import { DATA_UPDATED, type AerospaceMission } from "./types";

export const HUMAN_MISSIONS: readonly AerospaceMission[] = [
  {
    id: "apollo-11",
    slug: "apollo-11",
    name: "Apollo 11",
    category: "human-spaceflight",
    organizationIds: ["nasa"],
    launchDate: "1969-07-16",
    duration: "8 days, 3 hours, 18 minutes",
    destination: "Moon — Mare Tranquillitatis",
    objectives: [
      "Land two astronauts on the Moon and return them safely to Earth",
      "Collect lunar samples and deploy surface experiments",
      "Demonstrate crewed lunar landing and surface operations",
    ],
    objectIds: ["saturn-v", "apollo-csm"],
    instruments: [
      "Lunar laser ranging retroreflector",
      "Passive seismic experiment package",
      "Solar wind composition experiment",
    ],
    milestones: [
      {
        date: "1969-07-16",
        title: "Launch from Kennedy Space Center",
        detail: "Saturn V SA-506 lifted off with the Apollo 11 crew and spacecraft.",
      },
      {
        date: "1969-07-20",
        title: "Lunar landing",
        detail: "The lunar module Eagle landed in the Sea of Tranquillity.",
      },
      {
        date: "1969-07-24",
        title: "Pacific splashdown",
        detail: "Command module Columbia returned the crew safely to Earth.",
      },
    ],
    status: "completed",
    statusDetail: "Mission completed successfully in July 1969.",
    results:
      "First crewed landing on the Moon. Two astronauts walked on the lunar surface and about 21.5 kg of lunar material was returned for study.",
    datasets: [
      {
        name: "NSSDCA Master Catalog — Apollo 11",
        url: "https://nssdc.gsfc.nasa.gov/nmc/",
        note: "NASA space science mission and data catalog.",
      },
    ],
    sourceIds: ["nasa-apollo-11"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    tags: ["apollo", "moon", "crewed"],
  },
  {
    id: "artemis-ii",
    slug: "artemis-ii",
    name: "Artemis II",
    category: "human-spaceflight",
    organizationIds: ["nasa", "csa"],
    launchDate: "2026-04-01",
    duration: "9 days, 1 hour, 32 minutes",
    destination: "Lunar flyby and free-return trajectory",
    objectives: [
      "Fly four astronauts around the Moon and return them to Earth",
      "Test Orion life support, propulsion, thermal and navigation systems with crew aboard",
      "Evaluate crew operations and habitability for future Artemis missions",
    ],
    objectIds: ["sls", "orion"],
    instruments: [
      "Orion spacecraft instrumentation and crew observations",
      "Crew-operated cameras",
    ],
    milestones: [
      {
        date: "2026-04-01",
        title: "Launch from Kennedy Space Center",
        detail: "SLS launched Orion with NASA astronauts Reid Wiseman, Victor Glover and Christina Koch and CSA astronaut Jeremy Hansen.",
      },
      {
        date: "2026-04-02",
        title: "Translunar injection",
        detail: "Orion left Earth orbit on a trajectory around the Moon.",
      },
      {
        date: "2026-04-10",
        title: "Pacific splashdown",
        detail: "Orion splashed down off the coast of San Diego after a 694,481-mile journey.",
      },
    ],
    status: "completed",
    statusDetail:
      "Completed successfully in April 2026 as the first crewed Artemis and Orion mission.",
    results:
      "First crewed lunar flyby in more than 50 years. The crew reached 252,756 miles from Earth and evaluated Orion's life support, propulsion, power, thermal, communication and navigation systems; NASA reported the heat shield performed as expected.",
    sourceIds: [
      "nasa-artemis-ii",
      "nasa-artemis-ii-launch",
      "nasa-artemis-ii-return",
      "nasa-artemis-ii-assessment",
    ],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Detailed scientific results and full engineering assessments are still being published.",
    ],
    tags: ["artemis", "moon", "crewed", "orion", "sls"],
  },
  {
    id: "iss-program",
    slug: "international-space-station-program",
    name: "International Space Station Program",
    category: "human-spaceflight",
    organizationIds: ["nasa", "roscosmos", "esa", "jaxa", "csa"],
    launchDate: "1998-11-20 (Zarya module); continuously crewed since 2000-11-02",
    duration: "Ongoing; NASA plans operations through 2030",
    destination: "Low Earth orbit",
    objectives: [
      "Maintain a continuous human presence in low Earth orbit",
      "Conduct microgravity science, technology demonstrations and Earth observation",
      "Test systems and operations needed for future deep-space exploration",
    ],
    objectIds: [
      "iss",
      "dragon",
      "starliner",
      "cygnus",
      "falcon-9",
      "soyuz",
      "space-shuttle",
    ],
    instruments: [
      "Internal and external research facilities",
      "Earth-observation cameras and external payloads",
      "Human research and life-support experiments",
    ],
    milestones: [
      {
        date: "1998-11-20",
        title: "Zarya launched",
        detail: "The first ISS module, Zarya, was placed in orbit.",
      },
      {
        date: "2000-11-02",
        title: "Expedition 1 begins",
        detail: "The first long-duration crew arrived, beginning continuous human occupation.",
      },
      {
        date: "2011-07-21",
        title: "Shuttle program ends",
        detail: "STS-135 landed, completing Space Shuttle assembly and servicing support.",
      },
      {
        date: "2020-05-31",
        title: "Commercial Crew begins",
        detail: "SpaceX Demo-2 arrived with NASA astronauts, starting commercial crew flights.",
      },
    ],
    status: "active",
    statusDetail:
      "Operational and continuously crewed; NASA plans to operate the station through 2030.",
    results:
      "The ISS has hosted continuous crews since November 2000 and thousands of science and technology investigations from international partners.",
    datasets: [
      {
        name: "NASA Earthdata Search",
        url: "https://search.earthdata.nasa.gov/",
        note: "NASA Earth observation data catalog; includes ISS-related Earth science data.",
      },
    ],
    sourceIds: ["nasa-iss", "esa-iss"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Current crew manifest and ongoing experiment counts change frequently and are not stored here.",
    ],
    tags: ["iss", "crewed", "iss-program", "microgravity"],
  },
  {
    id: "starliner-cft",
    slug: "boeing-starliner-crew-flight-test",
    name: "Boeing Starliner Crew Flight Test",
    category: "human-spaceflight",
    organizationIds: ["nasa", "boeing"],
    launchDate: "2024-06-05",
    duration: "About 3 months from launch to uncrewed landing",
    destination: "International Space Station",
    objectives: [
      "Carry NASA astronauts to the ISS on Starliner's first crewed flight test",
      "Dock with the ISS and verify spacecraft systems with crew aboard",
      "Return the crew and spacecraft safely to Earth",
    ],
    objectIds: ["starliner"],
    instruments: [
      "Starliner flight-test instrumentation",
      "Crew-operated displays and cameras",
    ],
    milestones: [
      {
        date: "2024-06-05",
        title: "Launch",
        detail: "Starliner launched with NASA astronauts Butch Wilmore and Suni Williams.",
      },
      {
        date: "2024-06-06",
        title: "ISS docking",
        detail: "Starliner docked to the International Space Station.",
      },
      {
        date: "2024-09-07",
        title: "Uncrewed landing",
        detail: "Starliner returned to Earth without crew after NASA decided the crew should stay aboard the ISS.",
      },
    ],
    status: "completed",
    statusDetail:
      "Flight test completed, but crewed certification has not yet been achieved; NASA and Boeing planned an uncrewed Starliner-1 flight to the ISS before resuming crewed missions.",
    results:
      "The crew reached the ISS and returned later on a SpaceX Dragon. Starliner landed uncrewed after thruster and helium leak issues; NASA and Boeing continue corrective actions and certification work.",
    sourceIds: ["nasa-starliner-update", "boeing-starliner"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Detailed anomaly root-cause reports and the updated Starliner-1 schedule are not included in the cited summary.",
    ],
    tags: ["starliner", "crewed", "iss", "flight-test"],
  },
  {
    id: "eft-1",
    slug: "orion-eft-1",
    name: "Orion Exploration Flight Test-1",
    alternateNames: ["EFT-1"],
    category: "space-technology",
    organizationIds: ["nasa"],
    launchDate: "2014-12-05",
    duration: "4 hours, 24 minutes",
    destination: "Two-orbit Earth orbit",
    objectives: [
      "Fly Orion uncrewed in Earth orbit",
      "Test heat shield, parachutes, avionics and recovery systems",
      "Evaluate high-speed reentry from a high-apogee orbit",
    ],
    objectIds: ["delta-iv-heavy", "orion"],
    instruments: ["Orion engineering sensors, cameras and telemetry"],
    milestones: [
      {
        date: "2014-12-05",
        title: "Launch on Delta IV Heavy",
        detail: "Orion launched from Cape Canaveral on its first spaceflight.",
      },
      {
        date: "2014-12-05",
        title: "High-speed reentry and recovery",
        detail: "Orion completed two orbits and splashed down in the Pacific Ocean.",
      },
    ],
    status: "completed",
    statusDetail: "Uncrewed test flight completed successfully in December 2014.",
    results:
      "Orion reached a high-apogee orbit and reentered at near-lunar return speed. Heat shield, parachute and recovery systems were exercised for later Artemis flights.",
    sourceIds: ["nasa-orion-overview", "nasa-orion-reference"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    tags: ["orion", "uncrewed", "flight-test", "delta-iv-heavy"],
  },
  {
    id: "skylab",
    slug: "skylab",
    name: "Skylab",
    category: "human-spaceflight",
    organizationIds: ["nasa"],
    launchDate: "1973-05-14",
    duration: "1973–1974 crewed operations; reentered 1979",
    destination: "Low Earth orbit",
    objectives: [
      "Establish the first U.S. space station",
      "Study long-duration crewed spaceflight and microgravity science",
      "Conduct solar astronomy and Earth observation",
    ],
    objectIds: ["saturn-v", "skylab"],
    instruments: [
      "Apollo Telescope Mount solar instruments",
      "Earth resources experiment package",
      "Materials science and life science experiments",
    ],
    milestones: [
      {
        date: "1973-05-14",
        title: "Skylab launched",
        detail: "A modified Saturn V placed the orbital workshop in low Earth orbit.",
      },
      {
        date: "1973-05-25",
        title: "First crew arrives",
        detail: "Skylab 2 launched and repaired launch damage during its 28-day mission.",
      },
      {
        date: "1979-07-11",
        title: "Reentry",
        detail: "Skylab reentered Earth's atmosphere over the Indian Ocean and Australia.",
      },
    ],
    status: "completed",
    statusDetail: "Program ended after three crewed missions between 1973 and 1974.",
    results:
      "Three crews lived aboard Skylab for 28, 59 and 84 days, proving that people could work in space for months and returning extensive solar and Earth science data.",
    sourceIds: ["nasa-skylab", "nasa-saturn-v"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    tags: ["skylab", "crewed", "historical", "workshop"],
  },
  {
    id: "tiangong-program",
    slug: "tiangong-space-station-program",
    name: "Tiangong Space Station Program",
    category: "human-spaceflight",
    organizationIds: ["cmsa"],
    launchDate: "2021-04-29 (Tianhe core module)",
    duration: "Operational; crewed missions typically about six months",
    destination: "Low Earth orbit",
    objectives: [
      "Build and operate a permanently crewed Chinese space station",
      "Conduct microgravity science and technology experiments",
      "Support long-duration crew operations and international cooperation",
    ],
    objectIds: ["tiangong"],
    instruments: [
      "Microgravity science racks",
      "Earth observation and space science payloads",
    ],
    milestones: [
      {
        date: "2021-04-29",
        title: "Tianhe core module launched",
        detail: "The first module of the Tiangong space station reached orbit.",
      },
      {
        date: "2022-07-24",
        title: "Wentian laboratory launched",
        detail: "The first laboratory module joined the station.",
      },
      {
        date: "2022-10-31",
        title: "Mengtian laboratory launched",
        detail: "The second laboratory module completed the three-module T configuration.",
      },
    ],
    status: "active",
    statusDetail: "Operational with rotating crews and cargo resupply flights.",
    results:
      "Tiangong has hosted continuous crews since June 2022 and supports a growing program of microgravity and space science experiments.",
    sourceIds: ["eoportal-tiangong"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Crew manifests and experiment counts change frequently and are not stored here.",
    ],
    tags: ["tiangong", "china", "crewed", "station"],
  },
  {
    id: "mir-station",
    slug: "mir-space-station-mission",
    name: "Mir Space Station",
    category: "human-spaceflight",
    organizationIds: ["roscosmos"],
    launchDate: "1986-02-20 (core module)",
    duration: "15 years in orbit (1986–2001)",
    destination: "Low Earth orbit",
    objectives: [
      "Operate a long-duration crewed orbital station",
      "Conduct microgravity, Earth observation and life-science research",
      "Host international crews, including the Shuttle-Mir program",
    ],
    objectIds: ["mir"],
    instruments: [
      "Earth observation and materials experiments",
      "Human physiology research facilities",
    ],
    milestones: [
      {
        date: "1986-02-20",
        title: "Core module launched",
        detail: "The Mir core module reached orbit.",
      },
      {
        date: "1995-03-14",
        title: "First long-duration U.S. stay begins",
        detail: "U.S. astronaut Norman Thagard arrived aboard Soyuz TM-21; Shuttle-Mir dockings began with STS-71 in June 1995."
      },
      {
        date: "2001-03-23",
        title: "Deorbit",
        detail: "Mir reentered over the South Pacific after controlled deorbit burns.",
      },
    ],
    status: "completed",
    statusDetail: "Station deorbited on 23 March 2001.",
    results:
      "Mir hosted long-duration crews for 15 years and gave Soviet, Russian and international crews experience in modular station operations and Shuttle-Mir cooperation.",
    sourceIds: ["nasa-shuttle-mir"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Pressurized volume and final mass are not listed in the cited NASA overview.",
    ],
    tags: ["mir", "russia", "crewed", "historical"],
  },
];
