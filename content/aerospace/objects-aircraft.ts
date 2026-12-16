import { DATA_UPDATED, type AircraftObject } from "./types";

export const AIRCRAFT_OBJECTS: readonly AircraftObject[] = [
  {
    id: "boeing-747-8",
    slug: "boeing-747-8",
    name: "Boeing 747-8",
    alternateNames: ["747-8 Intercontinental", "747-8F Freighter"],
    category: "aircraft",
    subtype: "Wide-body commercial airliner and freighter",
    diagramKind: "aircraft",
    aircraftClass: "commercial",
    manufacturerIds: ["boeing"],
    operatorIds: ["lufthansa"],
    firstFlightOrLaunch: "2010-02-08 (747-8 Freighter first flight)",
    status: "operational",
    statusDetail:
      "In service as a freighter and passenger aircraft since 2011–2012; it is the longest and largest variant of the 747 family.",
    purpose: "Long-haul passenger and heavy cargo air transport.",
    description:
      "The 747-8 is a stretched derivative of the 747-400 with a longer fuselage, new wing and four GEnx-2B turbofan engines. It is offered as the 747-8 Freighter and the 747-8 Intercontinental passenger aircraft.",
    operatingEnvironment: "Subsonic high-altitude commercial airliner operations",
    missionIds: ["boeing-747-8-program"],
    wingspan: "68.4 m (224 ft 5 in)",
    length: "76.3 m (250 ft 2 in)",
    maxSpeed: "Mach 0.855 cruise (Intercontinental); Mach 0.845 cruise (Freighter)",
    serviceCeiling: "43,100 ft (13,100 m)",
    range:
      "About 14,300 km (7,730 nmi) for the Intercontinental; about 8,130 km (4,390 nmi) for the Freighter (approximate, depends on variant and load)",
    engineConfiguration:
      "Four GE Aerospace GEnx-2B67 high-bypass turbofans under the wings",
    engineeringSystems: [
      {
        label: "Wing and flight controls",
        summary: "New longer wing with raked wingtips and fly-by-wire spoilers and ailerons.",
      },
      {
        label: "Propulsion",
        summary: "Four GEnx-2B67 turbofans with high bypass ratio and composite fan blades.",
      },
      {
        label: "Fuselage and payload",
        summary: "Stretched fuselage with main-deck and lower-hold cargo space; freighter has a nose cargo door.",
      },
      {
        label: "Avionics and systems",
        summary: "Glass cockpit, digital flight controls and enhanced airliner systems.",
      },
    ],
    specs: [
      { label: "Typical passenger capacity", value: "467 in a three-class layout (Boeing)" },
      { label: "Freighter cargo volume", value: "857.7 m³ (30,288 ft³) total" },
      { label: "Tail height", value: "19.4 m (63 ft 6 in)" },
    ],
    sourceIds: ["boeing-747-8", "boeing-747-8-acap"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Range, maximum takeoff weight and seating vary by variant and operator configuration; see Boeing ACAP for aircraft-specific data.",
      "Current production and delivery status are not stated in the cited Boeing pages.",
    ],
    tags: ["commercial", "airliner", "freighter", "operational"],
  },
  {
    id: "airbus-a350-900",
    slug: "airbus-a350-900",
    name: "Airbus A350-900",
    alternateNames: ["A350 XWB"],
    category: "aircraft",
    subtype: "Long-range wide-body commercial airliner",
    diagramKind: "aircraft",
    aircraftClass: "commercial",
    manufacturerIds: ["airbus"],
    operatorIds: ["qatar-airways", "lufthansa"],
    firstFlightOrLaunch: "2013-06-14 (first flight); 2015-01-15 (entry into service)",
    status: "operational",
    statusDetail: "In commercial service since January 2015 and still in production.",
    purpose: "Long-haul passenger air transport with high fuel efficiency.",
    description:
      "The A350-900 is the baseline member of the A350 family, built mostly from carbon-fiber composite materials. It is powered by two Rolls-Royce Trent XWB engines and typically carries 332–352 passengers in three classes.",
    operatingEnvironment: "Subsonic long-haul commercial operations; cruise Mach 0.85",
    missionIds: ["airbus-a350-900-eis"],
    wingspan: "64.75 m (212 ft 5 in)",
    length: "66.80 m (219 ft 2 in)",
    maxSpeed: "Mach 0.85 cruise",
    range:
      "15,750 km (8,500 nmi) for the A350-900; up to 18,000 km (9,700 nmi) for the A350-900ULR (Airbus)",
    engineConfiguration: "Two Rolls-Royce Trent XWB-84 turbofans, 84,000 lbf thrust each",
    engineeringSystems: [
      {
        label: "Composite airframe",
        summary: "Carbon-fiber composite fuselage and wings reduce weight and corrosion.",
      },
      {
        label: "Propulsion",
        summary: "Two high-bypass Rolls-Royce Trent XWB-84 engines.",
      },
      {
        label: "Flight deck and avionics",
        summary: "Common type rating with A350-1000 and modern avionics displays.",
      },
      {
        label: "Cabin systems",
        summary: "Pressurization, air conditioning and lower cabin altitude for passenger comfort.",
      },
    ],
    specs: [
      { label: "Typical seating", value: "332–352 passengers in three classes; maximum 440" },
      { label: "Maximum takeoff weight", value: "Up to 283,000 kg (Airbus)" },
      { label: "Fuselage width", value: "5.96 m (19 ft 7 in)" },
    ],
    sourceIds: ["airbus-a350-900", "airbus-a350-facts", "airbus-a350-family"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Service ceiling is not listed in the cited Airbus summary.",
      "Range and weight vary by weight variant and seating layout.",
    ],
    tags: ["commercial", "airliner", "airbus", "operational"],
  },
  {
    id: "sr-71",
    slug: "lockheed-sr-71-blackbird",
    name: "Lockheed SR-71 Blackbird",
    alternateNames: ["SR-71A", "Blackbird"],
    category: "aircraft",
    subtype: "Supersonic reconnaissance aircraft",
    diagramKind: "aircraft",
    aircraftClass: "military",
    manufacturerIds: ["lockheed-martin"],
    operatorIds: ["usaf", "nasa"],
    firstFlightOrLaunch: "1964-12-22",
    status: "historical",
    statusDetail:
      "Retired by the U.S. Air Force in 1990; NASA flew SR-71 aircraft for high-speed research from 1991 to 1999.",
    purpose: "High-altitude strategic reconnaissance; later high-speed aeronautical research.",
    description:
      "The SR-71 was designed to cruise above Mach 3 at very high altitude. Its titanium airframe and J58 engines with movable inlet spikes managed the heat and thrust demands of sustained supersonic flight.",
    operatingEnvironment: "Stratosphere above Mach 3 and 80,000 ft",
    missionIds: ["sr-71-program"],
    wingspan: "16.94 m (55 ft 7 in)",
    length: "32.74 m (107 ft 5 in)",
    maxSpeed: "Mach 3.2+ (over 2,200 mph; designed cruise speed)",
    serviceCeiling: "Over 85,000 ft (25,900 m)",
    range: "More than 2,900 statute miles (about 4,700 km)",
    engineConfiguration:
      "Two Pratt & Whitney J58 afterburning turbojets, each about 32,500 lbf thrust; movable inlet spikes contributed thrust at high Mach",
    engineeringSystems: [
      {
        label: "Propulsion",
        summary: "Two J58 turbojets with afterburners and movable conical inlet spikes.",
      },
      {
        label: "Airframe and thermal management",
        summary: "Titanium structure and fuel used as a heat sink for sustained Mach 3 heating.",
      },
      {
        label: "Navigation and sensors",
        summary: "Inertial navigation and reconnaissance sensor suite in the nose and fuselage bays.",
      },
      {
        label: "Crew systems",
        summary: "Two crew in tandem cockpits with pressure suits and life support.",
      },
    ],
    specs: [
      { label: "Crew", value: "2 (pilot and reconnaissance systems officer)" },
      { label: "First flight", value: "22 December 1964" },
      { label: "Airframe", value: "Predominantly titanium structure" },
    ],
    sourceIds: ["nasa-sr71", "nmuseum-sr71"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Unrefuelled range and mission-specific performance are not listed in the cited factsheets.",
    ],
    tags: ["military", "supersonic", "reconnaissance", "historical"],
  },
  {
    id: "concorde",
    slug: "concorde",
    name: "Concorde",
    alternateNames: ["Aérospatiale/BAC Concorde"],
    category: "aircraft",
    subtype: "Supersonic passenger airliner",
    diagramKind: "aircraft",
    aircraftClass: "supersonic",
    manufacturerIds: ["aerospatiale", "bac"],
    operatorIds: ["british-airways", "air-france"],
    firstFlightOrLaunch: "1969-03-02 (first flight); 1976-01-21 (first commercial service)",
    status: "historical",
    statusDetail:
      "Retired in 2003 after 27 years of supersonic passenger service with British Airways and Air France.",
    purpose: "Fast transatlantic supersonic passenger travel.",
    description:
      "Concorde was a Franco-British supersonic airliner with an ogival delta wing and four afterburning Olympus 593 engines. It cruised at about Mach 2 and carried 100 passengers in British Airways configuration.",
    operatingEnvironment: "Supersonic cruise up to Mach 2 and about 60,000 ft",
    missionIds: ["concorde-service"],
    wingspan: "25.5 m (83 ft 8 in)",
    length: "62.1 m (203 ft 9 in)",
    maxSpeed: "Mach 2 (about 2,160 km/h / 1,350 mph cruise)",
    serviceCeiling: "Up to 60,000 ft (18,300 m)",
    range: "6,667 km (4,143 miles) (British Airways figures)",
    engineConfiguration:
      "Four Rolls-Royce/SNECMA Olympus 593 turbojets with afterburners, each about 38,000 lbf thrust with reheat",
    engineeringSystems: [
      {
        label: "Airframe",
        summary: "Slender ogival delta wing and long fuselage optimized for Mach 2 cruise.",
      },
      {
        label: "Propulsion",
        summary: "Four Olympus 593 afterburning turbojets with variable inlet and nozzle systems.",
      },
      {
        label: "Thermal management",
        summary: "Fuel is used as a heat sink to absorb heat from sustained supersonic flight.",
      },
      {
        label: "Cockpit and nose",
        summary: "Droop nose lowers for takeoff, landing and taxi visibility.",
      },
    ],
    specs: [
      { label: "Capacity", value: "100 passengers in British Airways configuration" },
      { label: "Height", value: "11.3 m (37 ft 1 in)" },
      { label: "Operators", value: "British Airways and Air France" },
    ],
    sourceIds: ["ba-concorde"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Detailed subsystem specifications are not listed in the cited British Airways facts.",
      "Air France retired its Concorde fleet earlier in 2003; the fleet-wide retirement date shown is the British Airways withdrawal.",
    ],
    tags: ["supersonic", "commercial", "historical"],
  },
  {
    id: "x-15",
    slug: "north-american-x-15",
    name: "North American X-15",
    alternateNames: ["X-15"],
    category: "aircraft",
    subtype: "Hypersonic rocket-powered research aircraft",
    diagramKind: "aircraft",
    aircraftClass: "research",
    manufacturerIds: ["north-american-aviation"],
    operatorIds: ["nasa", "usaf"],
    firstFlightOrLaunch: "1959-06-08 (first unpowered glide flight)",
    status: "historical",
    statusDetail:
      "Program ended on 24 October 1968 after 199 flights; it set unofficial speed and altitude records for winged aircraft.",
    purpose: "Research piloted hypersonic flight, reentry and high-temperature structures.",
    description:
      "The X-15 was a rocket-powered research aircraft air-launched from a B-52. It explored speeds above Mach 6 and altitudes above 350,000 ft, providing data used in Mercury, Gemini, Apollo and Shuttle development.",
    operatingEnvironment: "Upper atmosphere and near-space; air-launched over Edwards Air Force Base",
    missionIds: ["x-15-program"],
    wingspan: "6.81 m (22 ft 4 in)",
    length: "15.47 m (50 ft 9 in)",
    maxSpeed: "4,520 mph (Mach 6.7) — unofficial record set 3 October 1967",
    serviceCeiling: "354,200 ft (108 km) — unofficial record set 22 August 1963",
    engineConfiguration:
      "Single Thiokol XLR99 throttleable liquid-fuel rocket engine (about 57,000 lbf thrust); early flights used XLR11 engines",
    engineeringSystems: [
      {
        label: "Propulsion",
        summary: "XLR99 rocket engine burning anhydrous ammonia and liquid oxygen.",
      },
      {
        label: "Structure",
        summary: "Inconel X nickel-alloy skin over titanium and steel internal structure to resist heating.",
      },
      {
        label: "Reaction control",
        summary: "Hydrogen peroxide thrusters control attitude outside the sensible atmosphere.",
      },
      {
        label: "Flight controls and instruments",
        summary: "Stability augmentation system and research instrumentation.",
      },
    ],
    specs: [
      { label: "Flights", value: "199 (1959–1968)" },
      { label: "First powered flight", value: "17 September 1959" },
      { label: "Air launch", value: "Released from a B-52 mothership at about 45,000 ft" },
    ],
    sourceIds: ["nasa-x15", "nasa-x15-chronology", "nasa-x15-facts"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Range is not an applicable performance measure for this rocket-powered research aircraft, so no range is listed.",
    ],
    tags: ["research", "hypersonic", "rocket-plane", "historical"],
  },
  {
    id: "x-59",
    slug: "lockheed-martin-x-59",
    name: "Lockheed Martin X-59",
    alternateNames: ["X-59 QueSST", "X-59"],
    category: "aircraft",
    subtype: "Quiet supersonic experimental aircraft",
    diagramKind: "aircraft",
    aircraftClass: "experimental",
    manufacturerIds: ["lockheed-martin"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "2025-10-28",
    status: "operational",
    statusDetail:
      "In flight testing since October 2025. It first flew supersonically on 5 June 2026 and reached Mach 1.53 by October 2026; community acoustic validation flights are planned.",
    purpose:
      "Demonstrate quiet supersonic flight and gather community response data for low-boom supersonic overland travel.",
    description:
      "The X-59 is a single-seat research aircraft with a very long nose designed to shape shock waves into a quieter sonic thump. It is the centerpiece of NASA's Quesst mission.",
    operatingEnvironment: "Supersonic flight test over Edwards Air Force Base and planned community test sites",
    missionIds: ["quesst"],
    wingspan: "9.0 m (29.5 ft)",
    length: "30.4 m (99.7 ft)",
    maxSpeed:
      "Mach 1.53 reached in flight testing (October 2026); design target Mach 1.4",
    serviceCeiling:
      "Above 56,000 ft reached in testing; design cruise about 55,000 ft",
    engineConfiguration: "Single GE Aerospace F414-GE-100 turbofan",
    engineeringSystems: [
      {
        label: "Airframe shaping",
        summary: "Long slender nose and canard configuration shape shock waves to reduce sonic boom.",
      },
      {
        label: "eXternal Vision System",
        summary: "Digital display and cameras replace the forward cockpit window.",
      },
      {
        label: "Propulsion",
        summary: "Single F414-GE-100 turbofan with an inlet and exhaust designed for quiet supersonic flight.",
      },
      {
        label: "Flight test systems",
        summary: "Instrumentation and acoustic measurement equipment for Quesst testing.",
      },
    ],
    specs: [
      { label: "First supersonic flight", value: "5 June 2026, Mach 1.1" },
      { label: "Test flights by October 2026", value: "More than 40 since first flight (NASA)" },
      { label: "Crew", value: "1 pilot" },
    ],
    sourceIds: ["nasa-quesst", "nasa-x59-first-flight", "nasa-x59-supersonic", "nasa-x59-anniversary"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Range is not listed in the cited NASA updates.",
      "Speed and altitude figures are test points reached so far, not final operating limits.",
      "Community noise-test results are not yet published in the cited updates.",
    ],
    tags: ["experimental", "supersonic", "quesst", "x-plane"],
  },
  {
    id: "er-2",
    slug: "nasa-er-2",
    name: "NASA ER-2",
    alternateNames: ["Earth Resources-2", "ER-2"],
    category: "aircraft",
    subtype: "High-altitude Earth science research aircraft",
    diagramKind: "aircraft",
    aircraftClass: "research",
    manufacturerIds: ["lockheed-martin"],
    operatorIds: ["nasa"],
    firstFlightOrLaunch: "1981 (N806NA entered NASA Airborne Science service)",
    status: "operational",
    statusDetail:
      "NASA operates two ER-2 aircraft from Armstrong Flight Research Center for Earth science, atmospheric and sensor research.",
    purpose:
      "Carry sensors into the stratosphere to collect remote sensing and in-situ data above most of the atmosphere.",
    description:
      "The ER-2 is a civil version of the U-2 high-altitude aircraft. Flying up to 70,000 ft, it lets instruments sample the upper atmosphere and simulate satellite observations.",
    operatingEnvironment: "Stratosphere up to 70,000 ft (21.3 km), above about 95% of the atmosphere",
    missionIds: ["er-2-airborne-science"],
    wingspan: "31.5 m (103 ft 4 in)",
    length: "18.9 m (62 ft 1 in)",
    maxSpeed: "410 knots (about 760 km/h / 472 mph)",
    serviceCeiling: "70,000 ft (21.3 km) maximum; 65,000 ft nominal",
    range:
      "5,000 nmi (about 9,260 km) per NASA AFRC; a legacy NOAA page lists 3,000 nmi",
    engineConfiguration: "Single Pratt & Whitney J75-P-13B turbojet",
    engineeringSystems: [
      {
        label: "Airframe",
        summary: "Long high-aspect-ratio wing and lightweight structure derived from the U-2.",
      },
      {
        label: "Cockpit",
        summary: "Pressurized single-pilot cockpit with a pressure suit for high-altitude flight.",
      },
      {
        label: "Payload bays",
        summary: "Nose, Q-bay and wing pods carry sensors and instrumentation.",
      },
      {
        label: "Power and cooling",
        summary: "Electrical generators and cooling systems supply research instruments.",
      },
    ],
    specs: [
      { label: "Useful payload", value: "2,900 lb (NASA AFRC)" },
      { label: "Gross takeoff weight", value: "40,000 lb (NASA AFRC)" },
      { label: "Flight duration", value: "Up to 8 hours (payload and weather dependent)" },
      { label: "Crew", value: "1 pilot" },
    ],
    sourceIds: ["nasa-er2", "noaa-er2"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "The engine designation and range differ between current NASA and legacy NOAA pages; range shown uses the current NASA figure.",
      "Aircraft are individually configured, so payload and duration vary by mission.",
    ],
    tags: ["research", "high-altitude", "nasa", "operational"],
  },
  {
    id: "wright-flyer",
    slug: "1903-wright-flyer",
    name: "1903 Wright Flyer",
    alternateNames: ["Wright Flyer", "Kitty Hawk Flyer"],
    category: "aircraft",
    subtype: "First powered, controlled heavier-than-air aircraft",
    diagramKind: "aircraft",
    aircraftClass: "historical",
    manufacturerIds: ["wright-brothers"],
    operatorIds: ["wright-brothers"],
    firstFlightOrLaunch: "1903-12-17",
    status: "historical",
    statusDetail:
      "Made four powered flights on 17 December 1903 near Kitty Hawk, North Carolina; preserved at the Smithsonian National Air and Space Museum.",
    purpose: "Demonstrate sustained, controlled, powered heavier-than-air flight.",
    description:
      "The Wright Flyer was a fabric-covered biplane with two pusher propellers and a 12-horsepower engine. Its first flight lasted 12 seconds and covered 120 ft.",
    operatingEnvironment: "Low-altitude coastal flight at Kitty Hawk, North Carolina",
    missionIds: ["wright-flyer-first-flight"],
    wingspan: "12.3 m (40 ft 4 in)",
    length: "6.4 m (21 ft 1 in)",
    maxSpeed: "About 30 mph (48 km/h) in still air",
    serviceCeiling: "Not applicable; early flights stayed a few feet above the sand",
    range: "Longest flight: 852 ft (260 m) in 59 seconds on 17 December 1903",
    engineConfiguration:
      "One four-cylinder, 12-horsepower gasoline engine driving two counter-rotating pusher propellers",
    engineeringSystems: [
      {
        label: "Wing warping",
        summary: "Cables twisted the wings to control roll instead of ailerons.",
      },
      {
        label: "Canard elevator",
        summary: "Forward biplane elevator controlled pitch.",
      },
      {
        label: "Propulsion",
        summary: "12 hp engine drove two pusher propellers through a chain drive.",
      },
      {
        label: "Structure",
        summary: "Spruce wood, muslin fabric and wire bracing built the airframe.",
      },
    ],
    specs: [
      { label: "First flight", value: "12 seconds, 120 ft (37 m)" },
      { label: "Longest flight that day", value: "59 seconds, 852 ft (260 m), by Wilbur Wright" },
      { label: "Flights on 17 December 1903", value: "4" },
    ],
    sourceIds: ["si-wright-flyer"],
    verification: "verified",
    lastUpdated: DATA_UPDATED,
    dataGaps: [
      "Detailed engine and structural specifications are limited in the cited Smithsonian object record.",
    ],
    tags: ["historical", "aviation-first", "wright-brothers"],
  },
];
