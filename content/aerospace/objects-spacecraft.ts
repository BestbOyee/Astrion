import { DATA_UPDATED, type SpacecraftObject } from "./types";

export const SPACECRAFT_OBJECTS: readonly SpacecraftObject[] = [
  {
    id: "apollo-csm",
    slug: "apollo-command-and-service-module",
    name: "Apollo Command and Service Module",
    alternateNames: ["Apollo CSM", "Columbia (Apollo 11 CSM)"],
    category: "spacecraft",
    subtype: "Crewed lunar spacecraft",
    diagramKind: "capsule",
    spacecraftClass: "crewed",
    manufacturerIds: ["north-american-aviation"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch:
      "1966-02-26 (first uncrewed CSM flight); 1968-10-11 (first crewed flight, Apollo 7)",
    status: "historical",
    statusDetail:
      "Retired after the Apollo program; flew crewed lunar missions from 1968 to 1972.",
    purpose: "Carry three astronauts to lunar orbit and return them safely to Earth.",
    description:
      "The Apollo Command and Service Module paired a conical pressurized crew cabin with a cylindrical service module carrying propulsion, power and consumables. It flew on Saturn V and Saturn IB rockets for Earth-orbit and lunar missions.",
    operatingEnvironment: "Low Earth orbit, translunar space and lunar orbit",
    missionIds: ["apollo-11"],
    crewCapacity: "3",
    dimensions:
      "About 11 m long including the service propulsion nozzle; about 3.9 m maximum diameter",
    powerGeneration: "Three hydrogen-oxygen fuel cells in the service module",
    communication: "Unified S-band, VHF and deep-space radio links",
    propulsion:
      "Service Propulsion System main engine plus reaction control thrusters in the service module",
    missionDuration: "Up to about 14 days in Apollo lunar mission profiles",
    engineeringSystems: [
      {
        label: "Command module",
        summary: "Pressurized conical cabin for three crew, reentry heat shield and recovery systems.",
      },
      {
        label: "Service module",
        summary: "Main propulsion, fuel cells, propellant tanks, radiators and consumables.",
      },
      {
        label: "Launch escape system",
        summary: "Tower-mounted solid rocket motor for abort during launch.",
      },
      {
        label: "Guidance and control",
        summary: "Apollo Guidance Computer, inertial platform and reaction control thrusters.",
      },
    ],
    specs: [
      { label: "Service propulsion thrust", value: "About 91 kN (20,500 lbf)" },
      { label: "Command module mass", value: "About 5,560 kg for Apollo 11 Columbia" },
      { label: "Launch vehicle", value: "Saturn V for lunar missions; Saturn IB for Earth-orbit tests" },
    ],
    sourceIds: ["nasa-apollo-11", "nasa-apollo-csm"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass and detailed fuel-cell power output are not listed in the cited NASA summaries.",
    ],
    tags: ["apollo", "crewed", "lunar", "historical"],
  },
  {
    id: "orion",
    slug: "orion-spacecraft",
    name: "Orion spacecraft",
    alternateNames: ["Orion MPCV", "Orion crew capsule"],
    category: "spacecraft",
    subtype: "Crewed deep-space spacecraft",
    diagramKind: "capsule",
    spacecraftClass: "crewed",
    manufacturerIds: ["lockheed-martin", "airbus"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch:
      "2014-12-05 (uncrewed EFT-1); 2026-04-01 (first crewed flight, Artemis II)",
    status: "operational",
    statusDetail:
      "Flew its first crewed mission, Artemis II, around the Moon in April 2026. NASA plans Artemis III for 2027.",
    purpose:
      "Carry crews to the Moon and deep space and return them safely to Earth.",
    description:
      "Orion combines a Lockheed Martin-built crew module with an ESA-provided European Service Module. The spacecraft launched on the Space Launch System for Artemis I and Artemis II.",
    operatingEnvironment: "Earth orbit, cislunar space and lunar vicinity",
    missionIds: ["artemis-ii", "eft-1"],
    crewCapacity: "4",
    dimensions:
      "Crew and service modules 7.9 m high; full stack with launch abort system 20.4 m; about 5 m diameter",
    powerGeneration: "Four solar array wings on the European Service Module",
    communication: "Deep-space radio and navigation systems",
    propulsion:
      "European Service Module main engine and thrusters; 8,618 kg usable propellant",
    missionDuration: "Up to 21 days with four crew without docking",
    engineeringSystems: [
      {
        label: "Crew module",
        summary: "Pressurized cabin, heat shield, recovery system and docking provisions for later missions.",
      },
      {
        label: "European Service Module",
        summary: "Propulsion, solar power, thermal control and consumables built by ESA and Airbus.",
      },
      {
        label: "Launch Abort System",
        summary: "Tower-mounted abort motors that pull the crew module away during a launch emergency.",
      },
      {
        label: "Avionics and life support",
        summary: "Flight computers, navigation, communications and life-support systems.",
      },
    ],
    specs: [
      { label: "Gross liftoff mass", value: "35,380 kg" },
      { label: "Habitable volume", value: "330 ft³ (about 9.3 m³)" },
      { label: "Trans-lunar injection mass", value: "26,536 kg" },
    ],
    sourceIds: [
      "nasa-orion-overview",
      "nasa-orion-numbers",
      "nasa-orion-reference",
      "nasa-artemis-ii",
    ],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Separate dry masses for the crew and service modules are not listed in the cited NASA summaries.",
      "Mass and performance vary by mission configuration.",
    ],
    tags: ["crewed", "artemis", "lunar", "operational"],
  },
  {
    id: "dragon",
    slug: "spacex-dragon",
    name: "SpaceX Dragon",
    alternateNames: ["Dragon 2", "Crew Dragon", "Cargo Dragon"],
    category: "spacecraft",
    subtype: "Crew and cargo capsule",
    diagramKind: "capsule",
    spacecraftClass: "crewed",
    manufacturerIds: ["spacex"],
    operatorIds: ["spacex"],
    firstFlightOrLaunch:
      "2019-03-02 (uncrewed Demo-1); 2020-05-30 (first crewed flight, Demo-2)",
    status: "operational",
    statusDetail:
      "Flies crew rotation and cargo resupply missions to the International Space Station for NASA and commercial customers.",
    purpose: "Carry astronauts and cargo to and from low Earth orbit.",
    description:
      "Crew Dragon is a reusable capsule with an expendable trunk that carries solar arrays, radiators and unpressurized cargo. It launches on Falcon 9 and returns under parachutes for ocean recovery.",
    operatingEnvironment: "Low Earth orbit, including International Space Station flights",
    missionIds: ["iss-program"],
    crewCapacity: "Up to 7; NASA ISS missions carry up to 4",
    dimensions: "About 8.1 m high with trunk and nose cone; about 4 m diameter",
    powerGeneration: "Solar arrays on the trunk",
    communication: "Radio and telemetry links with the ISS and ground stations",
    propulsion:
      "SuperDraco launch escape thrusters in the capsule and Draco orbital maneuvering thrusters",
    missionDuration: "Up to about 210 days docked to the ISS on crew missions",
    engineeringSystems: [
      {
        label: "Pressurized capsule",
        summary: "Reusable crew cabin with windows, seats, displays and life-support systems.",
      },
      {
        label: "Trunk",
        summary: "Unpressurized section carrying solar arrays, radiators and cargo; jettisoned before reentry.",
      },
      {
        label: "Launch escape system",
        summary: "Capsule-integrated SuperDraco thrusters that can pull the crew away from Falcon 9.",
      },
      {
        label: "Avionics and recovery",
        summary: "Automated docking, flight computers and parachute ocean recovery.",
      },
    ],
    specs: [
      { label: "Debut crewed flight", value: "Demo-2, 30 May 2020" },
      { label: "Launch vehicle", value: "Falcon 9" },
      { label: "Recovery", value: "Parachute splashdown and ship recovery" },
    ],
    sourceIds: ["spacex-dragon", "spacex-falcon-9"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass and detailed power output are not listed in the cited SpaceX page.",
    ],
    tags: ["crewed", "cargo", "iss", "reusable"],
  },
  {
    id: "starliner",
    slug: "boeing-cst-100-starliner",
    name: "Boeing CST-100 Starliner",
    alternateNames: ["CST-100 Starliner", "Starliner"],
    category: "spacecraft",
    subtype: "Crewed capsule",
    diagramKind: "capsule",
    spacecraftClass: "crewed",
    manufacturerIds: ["boeing"],
    operatorIds: ["boeing"],
    firstFlightOrLaunch:
      "2019-12-20 (uncrewed Orbital Flight Test); 2024-06-05 (first crewed flight test)",
    status: "in-development",
    statusDetail:
      "Not yet certified for operational crew flights. NASA and Boeing plan an uncrewed Starliner-1 flight to the ISS before resuming crewed missions, per their September 2026 update.",
    purpose: "Transport crews and cargo to low Earth orbit destinations, including the ISS.",
    description:
      "Starliner is a reusable capsule with a service module that launches on an Atlas V and later Vulcan rockets. Its 2024 Crew Flight Test reached the ISS, but NASA returned the spacecraft uncrewed while corrective work continued.",
    operatingEnvironment: "Low Earth orbit",
    missionIds: ["starliner-cft", "iss-program"],
    crewCapacity: "Up to 7; NASA ISS missions up to 4",
    dimensions: "Crew module plus service module 5 m high; 4.6 m diameter",
    powerGeneration: "Solar cells on the service module",
    communication: "Radio and telemetry links with ground stations and the ISS",
    propulsion:
      "Service module: 20 OMAC thrusters (1,500 lbf each) and 28 RCS thrusters (85 lbf each); crew module: 12 RCS thrusters (100 lbf each)",
    engineeringSystems: [
      {
        label: "Crew module",
        summary: "Reusable weldless cabin with seats, displays, life support and parachute recovery.",
      },
      {
        label: "Service module",
        summary: "Propulsion, power, thermal control and consumables; expended before reentry.",
      },
      {
        label: "Abort system",
        summary: "Capsule-mounted abort thrusters that push the crew module away from the rocket.",
      },
      {
        label: "Avionics and docking",
        summary: "Flight computers, autonomous docking sensors and communications.",
      },
    ],
    specs: [
      {
        label: "Listed weight",
        value: "6,663 kg",
        note: "Boeing does not state whether this figure is dry or launch mass.",
      },
      { label: "Reuse", value: "Designed to be reusable up to 10 times (Boeing)" },
      { label: "Launch vehicles", value: "Atlas V; Vulcan planned for later missions" },
    ],
    sourceIds: ["boeing-starliner", "nasa-starliner-update"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass, power output and maximum mission duration are not listed in the cited Boeing and NASA pages.",
      "Crewed certification is still in progress as of December 2026.",
    ],
    tags: ["crewed", "iss", "in-development"],
  },
  {
    id: "voyager-1",
    slug: "voyager-1",
    name: "Voyager 1",
    alternateNames: [],
    category: "spacecraft",
    subtype: "Deep-space probe",
    diagramKind: "probe",
    spacecraftClass: "deep-space-probe",
    manufacturerIds: ["nasa"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "1977-09-05",
    status: "operational",
    statusDetail:
      "Still communicating from interstellar space in 2026 with a reduced instrument set.",
    purpose:
      "Explore Jupiter, Saturn and the outer heliosphere, then study interstellar space.",
    description:
      "Voyager 1 flew past Jupiter and Saturn before heading out of the Solar System. It crossed the heliopause into interstellar space in 2012 and continues to return data through the Deep Space Network.",
    operatingEnvironment: "Outer Solar System, heliosphere and interstellar space",
    missionIds: ["voyager-program"],
    dimensions: "3.7 m high-gain antenna; about 13 m magnetometer boom",
    powerGeneration:
      "Three radioisotope thermoelectric generators (RTGs); electrical output decreases over time",
    communication:
      "3.7 m high-gain antenna with X-band and S-band links through the Deep Space Network",
    propulsion: "Hydrazine monopropellant thrusters for attitude control and trajectory corrections",
    missionDuration: "Prime mission 1977–1980; extended mission ongoing for more than 49 years",
    engineeringSystems: [
      {
        label: "Science instruments",
        summary: "Cameras, spectrometers, magnetometers and plasma instruments; several have been turned off.",
      },
      {
        label: "Power",
        summary: "Three RTGs convert heat from plutonium-238 into electricity.",
      },
      {
        label: "Attitude control",
        summary: "Star trackers, gyroscopes and hydrazine thrusters keep the antenna pointed at Earth.",
      },
      {
        label: "Communications",
        summary: "High-gain antenna and deep-space radio system for very long links.",
      },
    ],
    specs: [
      { label: "Launch mass", value: "About 722 kg" },
      { label: "Launch vehicle", value: "Titan IIIE-Centaur" },
      { label: "Interstellar space entry", value: "25 August 2012" },
    ],
    sourceIds: ["nasa-voyager"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass and the current instrument power budget are not listed in the cited NASA overview.",
    ],
    tags: ["deep-space", "interstellar", "probe", "operational"],
  },
  {
    id: "voyager-2",
    slug: "voyager-2",
    name: "Voyager 2",
    alternateNames: [],
    category: "spacecraft",
    subtype: "Deep-space probe",
    diagramKind: "probe",
    spacecraftClass: "deep-space-probe",
    manufacturerIds: ["nasa"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "1977-08-20",
    status: "operational",
    statusDetail:
      "Still communicating from interstellar space in 2026 with a reduced instrument set.",
    purpose:
      "Explore the outer giant planets and the heliosphere, then study interstellar space.",
    description:
      "Voyager 2 is the only spacecraft to have flown past Uranus and Neptune. It crossed the heliopause into interstellar space in 2018 and continues to return data through the Deep Space Network.",
    operatingEnvironment: "Outer Solar System, heliosphere and interstellar space",
    missionIds: ["voyager-program"],
    dimensions: "3.7 m high-gain antenna; about 13 m magnetometer boom",
    powerGeneration:
      "Three radioisotope thermoelectric generators (RTGs); electrical output decreases over time",
    communication:
      "3.7 m high-gain antenna with X-band and S-band links through the Deep Space Network",
    propulsion: "Hydrazine monopropellant thrusters for attitude control and trajectory corrections",
    missionDuration: "Prime mission 1977–1989; extended mission ongoing for more than 48 years",
    engineeringSystems: [
      {
        label: "Science instruments",
        summary: "Cameras, spectrometers, magnetometers and plasma instruments; several have been turned off.",
      },
      {
        label: "Power",
        summary: "Three RTGs convert heat from plutonium-238 into electricity.",
      },
      {
        label: "Attitude control",
        summary: "Star trackers, gyroscopes and hydrazine thrusters keep the antenna pointed at Earth.",
      },
      {
        label: "Communications",
        summary: "High-gain antenna and deep-space radio system for very long links.",
      },
    ],
    specs: [
      { label: "Launch mass", value: "About 722 kg" },
      { label: "Launch vehicle", value: "Titan IIIE-Centaur" },
      { label: "Interstellar space entry", value: "5 November 2018" },
      { label: "Planetary flybys", value: "Jupiter, Saturn, Uranus and Neptune" },
    ],
    sourceIds: ["nasa-voyager"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass and the current instrument power budget are not listed in the cited NASA overview.",
    ],
    tags: ["deep-space", "interstellar", "probe", "operational"],
  },
  {
    id: "new-horizons",
    slug: "new-horizons",
    name: "New Horizons",
    alternateNames: [],
    category: "spacecraft",
    subtype: "Outer Solar System and Kuiper Belt probe",
    diagramKind: "probe",
    spacecraftClass: "deep-space-probe",
    manufacturerIds: ["johns-hopkins-apl"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "2006-01-19",
    status: "operational",
    statusDetail:
      "Active on an extended Kuiper Belt mission after the 2015 Pluto flyby and 2019 Arrokoth flyby.",
    purpose: "Make the first close reconnaissance of Pluto and the Kuiper Belt.",
    description:
      "New Horizons flew past Pluto in July 2015 and asteroid Arrokoth on 1 January 2019. The spacecraft remains active in the outer Solar System on an extended mission.",
    operatingEnvironment: "Outer Solar System and Kuiper Belt",
    missionIds: ["new-horizons"],
    dimensions:
      "Main structure about 2.2 m across; 2.1 m high-gain antenna",
    powerGeneration: "One radioisotope thermoelectric generator (RTG)",
    communication: "2.1 m high-gain antenna with X-band downlink through the Deep Space Network",
    propulsion: "Monopropellant hydrazine thrusters for attitude control and course corrections",
    missionDuration: "Prime mission 2006–2015; extended mission ongoing",
    engineeringSystems: [
      {
        label: "Power",
        summary: "A single RTG supplies electrical power as sunlight becomes too faint for solar arrays.",
      },
      {
        label: "Science payload",
        summary: "Imaging, infrared and ultraviolet spectrometers, a radio science experiment and particle instruments.",
      },
      {
        label: "Communications",
        summary: "High-gain antenna and traveling-wave tube amplifiers for X-band links to Earth.",
      },
      {
        label: "Attitude control",
        summary: "Star trackers, inertial measurement units and hydrazine thrusters.",
      },
    ],
    specs: [
      { label: "Launch mass", value: "About 478 kg" },
      { label: "Launch vehicle", value: "Atlas V 551 with STAR 48B upper stage" },
      { label: "Pluto flyby", value: "14 July 2015" },
      { label: "Arrokoth flyby", value: "1 January 2019" },
    ],
    sourceIds: ["nasa-new-horizons"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass and current RTG output are not listed in the cited NASA overview.",
    ],
    tags: ["deep-space", "pluto", "kuiper-belt", "probe", "operational"],
  },
  {
    id: "jwst",
    slug: "james-webb-space-telescope",
    name: "James Webb Space Telescope",
    alternateNames: ["JWST", "Webb"],
    category: "spacecraft",
    subtype: "Infrared space observatory",
    diagramKind: "space-telescope",
    spacecraftClass: "space-telescope",
    manufacturerIds: ["northrop-grumman", "ball-aerospace"],
    operatorIds: ["nasa", "esa", "csa"],
    firstFlightOrLaunch: "2021-12-25",
    status: "operational",
    statusDetail:
      "Operating at the Sun-Earth L2 point and returning science observations; first science images were released in July 2022.",
    purpose:
      "Observe the early universe, galaxy formation, star birth and exoplanet atmospheres in infrared light.",
    description:
      "Webb uses a 6.5 m segmented primary mirror and a large five-layer sunshield to observe infrared light from deep space. It is a partnership of NASA, ESA and CSA.",
    operatingEnvironment: "Sun-Earth L2 halo orbit, about 1.5 million km from Earth",
    missionIds: ["jwst"],
    dimensions:
      "6.5 m primary mirror; sunshield about 21.2 m by 14.2 m",
    powerGeneration: "Solar array on the Sun-facing side of the spacecraft bus",
    communication:
      "Ka-band science downlink and X-band engineering links through the Deep Space Network",
    propulsion: "Onboard propulsion for orbit insertion corrections and station-keeping",
    missionDuration: "Prime mission of at least 5 years; designed for up to 10 years",
    engineeringSystems: [
      {
        label: "Optical Telescope Element",
        summary: "18 gold-coated beryllium mirror segments forming a 6.5 m primary mirror.",
      },
      {
        label: "Science instruments",
        summary: "NIRCam, NIRSpec, MIRI and FGS/NIRISS detect infrared light and exoplanet signals.",
      },
      {
        label: "Sunshield",
        summary: "Five thin layers keep the telescope and instruments in deep cold.",
      },
      {
        label: "Spacecraft bus",
        summary: "Power, propulsion, communications, avionics and thermal control.",
      },
    ],
    specs: [
      { label: "Launch mass", value: "About 6,500 kg" },
      { label: "Primary mirror diameter", value: "6.5 m" },
      { label: "Launch vehicle", value: "Ariane 5 ECA" },
      { label: "Launch site", value: "Europe's Spaceport, French Guiana" },
    ],
    sourceIds: ["nasa-webb", "webb-nircam"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass and exact power output are not listed in the cited NASA overview.",
    ],
    tags: ["astrophysics", "space-telescope", "infrared", "operational"],
  },
  {
    id: "hubble",
    slug: "hubble-space-telescope",
    name: "Hubble Space Telescope",
    alternateNames: ["HST", "Hubble"],
    category: "spacecraft",
    subtype: "Ultraviolet, visible and near-infrared observatory",
    diagramKind: "space-telescope",
    spacecraftClass: "space-telescope",
    manufacturerIds: ["lockheed-martin"],
    operatorIds: ["nasa", "esa"],
    firstFlightOrLaunch: "1990-04-24",
    status: "operational",
    statusDetail:
      "Still operating after more than 35 years; deployed by Space Shuttle Discovery and serviced by five Shuttle missions between 1993 and 2009.",
    purpose:
      "Observe the universe in visible, ultraviolet and near-infrared light from low Earth orbit.",
    description:
      "Hubble is a large space telescope with a 2.4 m primary mirror. Its instruments have studied planets, stars, galaxies and cosmology while astronauts repaired and upgraded it in orbit.",
    operatingEnvironment: "Low Earth orbit, about 540 km altitude; 28.5° inclination",
    missionIds: ["hubble"],
    dimensions: "13.2 m long; 4.2 m maximum diameter; 2.4 m primary mirror",
    powerGeneration: "Two deployable solar arrays",
    communication: "Tracking and Data Relay Satellite System (TDRSS) and ground links",
    propulsion:
      "No main propulsion; reaction wheels and magnetic torquers control pointing; Shuttle captured it for servicing",
    missionDuration: "Designed for 15 years with servicing; still active in 2026",
    engineeringSystems: [
      {
        label: "Optical Telescope Assembly",
        summary: "2.4 m primary mirror and instruments including Wide Field Camera 3, UVIS and infrared channels.",
      },
      {
        label: "Pointing control",
        summary: "Reaction wheels, fine guidance sensors and magnetic torquers keep the telescope steady.",
      },
      {
        label: "Power",
        summary: "Solar arrays charge batteries for observations in Earth's shadow.",
      },
      {
        label: "Communications and data handling",
        summary: "Science data are relayed through TDRSS and processed by the Space Telescope Science Institute.",
      },
    ],
    specs: [
      { label: "Launch mass", value: "About 11,110 kg" },
      { label: "Launch vehicle", value: "Space Shuttle Discovery (STS-31)" },
      { label: "Primary mirror diameter", value: "2.4 m" },
      { label: "Servicing missions", value: "5 (1993–2009)" },
    ],
    sourceIds: ["nasa-hubble", "nasa-space-shuttle"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Power output and detailed reaction wheel specifications are not listed in the cited NASA overview.",
    ],
    tags: ["astrophysics", "space-telescope", "servicing", "operational"],
  },
  {
    id: "cygnus",
    slug: "cygnus-spacecraft",
    name: "Cygnus spacecraft",
    alternateNames: ["Northrop Grumman Cygnus", "Enhanced Cygnus"],
    category: "spacecraft",
    subtype: "Uncrewed cargo spacecraft",
    diagramKind: "probe",
    spacecraftClass: "cargo",
    manufacturerIds: ["northrop-grumman"],
    operatorIds: ["northrop-grumman"],
    firstFlightOrLaunch: "2013-09-18 (Cygnus Orb-D1 demonstration flight)",
    status: "operational",
    statusDetail:
      "Flies uncrewed resupply missions to the International Space Station under NASA's Commercial Resupply Services contracts.",
    purpose:
      "Deliver pressurized cargo, experiments and supplies to the ISS and dispose of station waste on reentry.",
    description:
      "Cygnus consists of a pressurized cargo module and a service module with two circular solar arrays. It is captured by the station's robotic arm and berthed to a station port.",
    operatingEnvironment: "Low Earth orbit; International Space Station rendezvous",
    missionIds: ["iss-program"],
    crewCapacity: "Uncrewed",
    dimensions: "About 6.4 m long and 3.1 m diameter for the Enhanced Cygnus pressurized module",
    powerGeneration: "Two deployable circular solar arrays",
    communication: "Radio links with the ISS and ground stations; rendezvous sensors",
    propulsion: "Service module propulsion system with main engine and thrusters",
    engineeringSystems: [
      {
        label: "Pressurized cargo module",
        summary: "Carries crew supplies, experiments and hardware in a pressurized volume.",
      },
      {
        label: "Service module",
        summary: "Provides power, propulsion, avionics and attitude control.",
      },
      {
        label: "Solar arrays",
        summary: "Two circular deployable arrays generate electrical power.",
      },
      {
        label: "Rendezvous and berthing",
        summary: "Approaches the ISS, is captured by Canadarm2 and is berthed to a station port.",
      },
    ],
    specs: [
      { label: "Launch vehicles", value: "Antares or Falcon 9, depending on mission" },
      { label: "Berthing", value: "Captured by the ISS robotic arm and berthed to an ISS port" },
      { label: "Disposal", value: "Destructive reentry after unberthing with station waste" },
    ],
    sourceIds: ["northrop-cygnus", "nasa-iss"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass, power output and maximum attached duration are not listed in the cited summaries.",
    ],
    tags: ["cargo", "iss", "uncrewed", "operational"],
  },
  {
    id: "deep-space-1",
    slug: "deep-space-1",
    name: "Deep Space 1",
    alternateNames: ["DS1"],
    category: "spacecraft",
    subtype: "Technology demonstration spacecraft",
    diagramKind: "probe",
    spacecraftClass: "technology-demo",
    manufacturerIds: ["spectrum-astro"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "1998-10-24",
    status: "historical",
    statusDetail:
      "Mission ended in December 2001 after successful technology demonstrations and flybys of asteroid Braille and comet Borrelly.",
    purpose:
      "Flight-test new space technologies, including ion propulsion and autonomous navigation.",
    description:
      "Deep Space 1 tested a dozen new technologies, most notably an ion engine as the primary propulsion system for a deep-space mission. It also flew past asteroid Braille and comet Borrelly.",
    operatingEnvironment: "Heliocentric space with asteroid and comet flybys",
    missionIds: ["deep-space-1"],
    powerGeneration: "Two solar arrays",
    communication: "High-gain antenna with X-band links and an experimental Ka-band system",
    propulsion:
      "NSTAR electrostatic xenon ion thruster as primary propulsion, plus hydrazine thrusters",
    missionDuration: "Prime mission 1998–1999; extended mission through December 2001",
    engineeringSystems: [
      {
        label: "Ion propulsion",
        summary: "NSTAR ion engine accelerated xenon ions to provide efficient, long-duration thrust.",
      },
      {
        label: "Power",
        summary: "Solar concentrator arrays supplied electricity for the ion engine and spacecraft bus.",
      },
      {
        label: "Autonomous navigation",
        summary: "Autonav software used images of asteroids and the Sun to guide the spacecraft.",
      },
      {
        label: "Science payload",
        summary: "Miniature camera and spectrometer, plasma instruments and radio science.",
      },
    ],
    specs: [
      { label: "Launch vehicle", value: "Delta II 7326" },
      { label: "Flybys", value: "Asteroid 9969 Braille (1999); comet 19P/Borrelly (2001)" },
      { label: "Primary ion engine", value: "NSTAR xenon ion thruster" },
    ],
    sourceIds: ["nasa-ds1"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass, exact solar array span and power output are not listed in the cited NASA overview.",
    ],
    tags: ["technology-demo", "ion-propulsion", "historical", "deep-space"],
  },
  {
    id: "landsat-9",
    slug: "landsat-9",
    name: "Landsat 9",
    alternateNames: [],
    category: "spacecraft",
    subtype: "Earth-observation satellite",
    diagramKind: "orbiter",
    spacecraftClass: "scientific",
    manufacturerIds: ["northrop-grumman"],
    operatorIds: ["nasa", "usgs"],
    firstFlightOrLaunch: "2021-09-27",
    status: "operational",
    statusDetail:
      "Operating in Sun-synchronous orbit and providing data continuity with Landsat 8.",
    purpose:
      "Collect moderate-resolution multispectral imagery of Earth for land, water and resource monitoring.",
    description:
      "Landsat 9 is an Earth-observation satellite built for NASA and USGS. It carries the OLI-2 and TIRS-2 instruments and works with Landsat 8 to image the whole planet every eight days.",
    operatingEnvironment: "Sun-synchronous low Earth orbit, about 705 km altitude",
    missionIds: ["landsat-9"],
    crewCapacity: "Uncrewed",
    powerGeneration: "Single solar array with battery storage",
    communication: "X-band data downlink to ground stations; command and telemetry links",
    missionDuration: "Designed for a 5-year mission; extended operations ongoing",
    engineeringSystems: [
      {
        label: "OLI-2",
        summary: "Operational Land Imager 2 collects visible, near-infrared and shortwave-infrared imagery.",
      },
      {
        label: "TIRS-2",
        summary: "Thermal Infrared Sensor 2 measures land surface temperature.",
      },
      {
        label: "Power and thermal",
        summary: "Solar array, batteries and thermal control keep instruments stable.",
      },
      {
        label: "Communications and storage",
        summary: "Solid-state recorder and X-band downlink deliver image data to USGS.",
      },
    ],
    specs: [
      { label: "Launch vehicle", value: "Atlas V 401" },
      { label: "Instruments", value: "OLI-2 and TIRS-2" },
      { label: "Orbit", value: "Sun-synchronous, about 705 km" },
    ],
    sourceIds: ["usgs-landsat-9", "nasa-landsat-9"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Dry mass, dimensions, power output and propulsion details are not listed in the cited USGS and NASA summaries.",
    ],
    tags: ["earth-observation", "landsat", "satellite", "operational"],
  },
];
