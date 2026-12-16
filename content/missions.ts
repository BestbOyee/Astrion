export const ORBIT_REGIMES = ["LEO", "MEO", "GEO"] as const;
export type OrbitRegime = (typeof ORBIT_REGIMES)[number];

export const ORBIT_REGIME_LABELS: Record<OrbitRegime, string> = {
  LEO: "Low Earth orbit",
  MEO: "Medium Earth orbit",
  GEO: "Geostationary orbit",
};

export const MISSION_PURPOSES = [
  "Human spaceflight",
  "Astronomy",
  "Earth observation",
  "Weather",
  "Navigation",
] as const;
export type MissionPurpose = (typeof MISSION_PURPOSES)[number];

export interface SourceLink {
  label: string;
  /** Official or primary source page for the mission facts. */
  url: string;
}

export interface MissionProfile {
  id: string;
  name: string;
  operator: string;
  launchLabel: string;
  status: string;
  regime: OrbitRegime;
  purpose: MissionPurpose;
  /** Representative altitude used only for the circular model, km. */
  altitudeKm: number;
  /** Published inclination, rounded to the shown precision when needed, degrees. */
  inclinationDeg: number;
  summary: string;
  orbitNote: string;
  modelNote: string;
  sources: readonly SourceLink[];
}

/**
 * A small, curated set of real missions with well-documented orbits. Values
 * are static snapshots from the cited pages, not live tracking data. The
 * circular orbit model is used as an approximation for every profile.
 */
export const MISSION_PROFILES: readonly MissionProfile[] = [
  {
    id: "iss",
    name: "International Space Station (ISS)",
    operator: "NASA with CSA, ESA, JAXA, and Roscosmos",
    launchLabel: "First module launched 1998",
    status: "Continuously crewed since November 2000",
    regime: "LEO",
    purpose: "Human spaceflight",
    altitudeKm: 420,
    inclinationDeg: 51.6,
    summary:
      "A permanently crewed research station in low Earth orbit. It supports microgravity science, technology demonstrations, and Earth observation.",
    orbitNote:
      "NASA gives an altitude range of 370-460 km and an inclination of 51.6°. This profile uses 420 km as a representative altitude inside that range.",
    modelNote:
      "The real altitude drops because of atmospheric drag and rises after reboost burns. The model treats the orbit as a fixed circle and omits drag, reboosts, and the station's slightly non-circular path.",
    sources: [
      {
        label: "NASA - International Space Station reference",
        url: "https://www.nasa.gov/reference/international-space-station/",
      },
      {
        label: "NASA - International Space Station frequently asked questions",
        url: "https://www.nasa.gov/international-space-station-frequently-asked-questions",
      },
    ],
  },
  {
    id: "hubble",
    name: "Hubble Space Telescope",
    operator: "NASA and ESA",
    launchLabel: "Launched 1990",
    status: "Operational",
    regime: "LEO",
    purpose: "Astronomy",
    altitudeKm: 483,
    inclinationDeg: 28.5,
    summary:
      "A space telescope in low Earth orbit that observes visible, ultraviolet, and near-infrared light above Earth's atmosphere. Its images and spectra have measured the expansion of the universe and studied stars, galaxies, and planets.",
    orbitNote:
      "NASA's Hubble overview gives an altitude of about 483 km, an inclination of 28.5°, a period of about 95 minutes, and a speed of about 17,000 mph (27,000 km/h).",
    modelNote:
      "Hubble's altitude has changed during its mission through drag and servicing. The circular model gives a period close to the published 95 minutes, but it omits drag, J2, and the orbit's history.",
    sources: [
      {
        label: "NASA - About Hubble",
        url: "https://science.nasa.gov/mission/hubble/overview/about-hubble/",
      },
    ],
  },
  {
    id: "landsat-9",
    name: "Landsat 9",
    operator: "NASA and USGS",
    launchLabel: "Launched 2021",
    status: "Operational",
    regime: "LEO",
    purpose: "Earth observation",
    altitudeKm: 705,
    inclinationDeg: 98.2,
    summary:
      "A joint NASA and USGS land-imaging satellite. Its Operational Land Imager 2 and Thermal Infrared Sensor 2 measure land cover, water, and surface temperature and continue the Landsat record.",
    orbitNote:
      "NASA Science lists a 705 km near-polar, sun-synchronous orbit with a 98.2° inclination, a 99-minute period, and about 14.5 orbits per day.",
    modelNote:
      "Landsat 9 is sun-synchronous: Earth's oblateness (J2) slowly turns the orbital plane so the satellite crosses the equator at about 10:12 local time. This two-body model omits J2, so its ground track does not hold that local solar time.",
    sources: [
      {
        label: "NASA Science - Landsat 9",
        url: "https://science.nasa.gov/mission/landsat-9/",
      },
    ],
  },
  {
    id: "sentinel-2a",
    name: "Sentinel-2A",
    operator: "ESA for the European Union's Copernicus programme",
    launchLabel: "Launched 2015",
    status: "In an extension campaign since March 2025",
    regime: "LEO",
    purpose: "Earth observation",
    altitudeKm: 786,
    inclinationDeg: 98.6,
    summary:
      "A Copernicus land and coastal monitoring satellite with a 13-band optical imager and a 290 km swath. Sentinel-2C replaced it in nominal operations in January 2025, and Sentinel-2A now flies an extension campaign.",
    orbitNote:
      "Copernicus SentiWiki lists a 786 km mean sun-synchronous altitude, a 98.62° inclination, and a 100.6-minute period for the Sentinel-2 orbit. This profile rounds inclination to 98.6°.",
    modelNote:
      "The sun-synchronous plane precesses because of Earth's oblateness (J2), keeping a 10:30 local solar time at the descending node. The model omits J2, so its ground track does not repeat the 10-day local-time cycle.",
    sources: [
      {
        label: "Copernicus SentiWiki - Sentinel-2 mission",
        url: "https://sentiwiki.copernicus.eu/web/s2-mission",
      },
    ],
  },
  {
    id: "noaa-20",
    name: "NOAA-20",
    operator: "NOAA and NASA",
    launchLabel: "Launched 2017",
    status: "Operational",
    regime: "LEO",
    purpose: "Weather",
    altitudeKm: 833,
    inclinationDeg: 98.8,
    summary:
      "The first Joint Polar Satellite System satellite. It carries five instruments for weather and environmental observations that support forecasts and monitoring of storms, fires, and polar conditions.",
    orbitNote:
      "NOAA's JPSS status page lists an 833 km altitude, a 98.79° inclination, and a 101.44-minute period. This profile rounds inclination to 98.8°.",
    modelNote:
      "The real orbit is sun-synchronous, turned slowly by Earth's oblateness (J2) so it crosses the equator at a nearly fixed local time. The model omits J2, drag, and station-keeping and treats the orbit as an unchanging circle.",
    sources: [
      {
        label: "NOAA - JPSS instrument and subsystem performance status",
        url: "https://www.ospo.noaa.gov/operations/jpss/status.html",
      },
    ],
  },
  {
    id: "gps",
    name: "GPS constellation",
    operator: "U.S. Space Force",
    launchLabel: "First launch 1978",
    status: "Operational constellation",
    regime: "MEO",
    purpose: "Navigation",
    altitudeKm: 20200,
    inclinationDeg: 55,
    summary:
      "The U.S. Global Positioning System provides positioning, navigation, and timing signals worldwide. GPS.gov reports 31 operational satellites in six equally spaced planes around a 24-slot baseline.",
    orbitNote:
      "GPS.gov gives a medium Earth orbit altitude of about 20,200 km and two orbits per day. The 55° inclination is the nominal value in the U.S. GPS performance standard. This profile models the constellation as one circular orbit.",
    modelNote:
      "Real GPS satellites have small eccentricities and drift slowly under Earth's oblateness (J2), and the constellation is actively maintained. One circular orbit shows the approximate period and speed, not the positions of all satellites.",
    sources: [
      {
        label: "GPS.gov - Space Segment",
        url: "https://www.gps.gov/space-segment",
      },
      {
        label: "FAA - GPS Space Segment",
        url: "https://www.faa.gov/about/office_org/headquarters_offices/ato/service_units/techops/navservices/gnss/gps/spacesegments",
      },
    ],
  },
  {
    id: "galileo",
    name: "Galileo constellation",
    operator: "European Union; ESA develops and EUSPA operates",
    launchLabel: "Launches from 2011",
    status: "Operational constellation",
    regime: "MEO",
    purpose: "Navigation",
    altitudeKm: 23222,
    inclinationDeg: 56,
    summary:
      "Europe's global navigation satellite system under civilian control. It provides positioning, navigation, timing, and search-and-rescue services, with initial services available since December 2016.",
    orbitNote:
      "ESA gives a medium Earth orbit altitude of 23,222 km, an inclination of 56°, three orbital planes, and an orbital period of about 14 hours.",
    modelNote:
      "Galileo satellites fly near-circular orbits in a three-plane constellation and are actively maintained. J2 makes the planes precess, and the ground track repeats about every 10 days. One circular orbit shows approximate period and speed, not the full constellation.",
    sources: [
      {
        label: "ESA - What is Galileo?",
        url: "https://www.esa.int/articles/about-us/directorates/resilience-navigation-and-connectivity/navigation/galileo/what-is-galileo",
      },
    ],
  },
  {
    id: "goes-19",
    name: "GOES-19",
    operator: "NOAA and NASA",
    launchLabel: "Launched 2024",
    status: "Operational GOES East since April 2025",
    regime: "GEO",
    purpose: "Weather",
    altitudeKm: 35786,
    inclinationDeg: 0,
    summary:
      "NOAA's operational GOES East weather satellite. It watches hurricanes, severe storms, wildfires, and lightning across the Western Hemisphere and carries space-weather instruments, including a compact coronagraph.",
    orbitNote:
      "NOAA gives its position as 35,786 km (22,236 miles) above the equator at 75.2° W. This profile models an ideal equatorial geostationary orbit with a 0.0° inclination. The 75.2° W station longitude is not an input to the circular model.",
    modelNote:
      "Real geostationary satellites have a small inclination and drift, so operators fire thrusters to hold station. The model omits station-keeping, solar radiation pressure, and J2. With its mean Earth radius of 6,371 km, the model's exact geostationary altitude is about 35,793 km, 7 km above NOAA's figure.",
    sources: [
      {
        label: "NOAA - GOES-19 becomes operational",
        url: "https://www.noaa.gov/news-release/noaas-goes-19-satellite-now-operational-providing-critical-new-data-to-forecasters",
      },
    ],
  },
] as const;

export interface PublicDataset {
  id: string;
  name: string;
  provider: string;
  description: string;
  entryPoint: string;
  accessNote: string;
  url: string;
  linkLabel: string;
}

/**
 * Curated links to public datasets and archives. ASTRION does not fetch or
 * mirror these resources; the cards are static pointers with usage notes.
 */
export const PUBLIC_DATASETS: readonly PublicDataset[] = [
  {
    id: "earthdata-search",
    name: "NASA Earthdata Search",
    provider: "NASA Earthdata",
    description:
      "Search and discover Earth observation data from NASA and partner archives by place, time, platform, instrument, and science topic.",
    entryPoint:
      "Try a place and a short date range, such as sea ice or land surface temperature within one month.",
    accessNote:
      "Free browser search. A free NASA Earthdata Login is needed for many downloads and some features.",
    url: "https://search.earthdata.nasa.gov/",
    linkLabel: "Open Earthdata Search",
  },
  {
    id: "worldview",
    name: "NASA Worldview",
    provider: "NASA Earthdata",
    description:
      "Browse full-resolution, global, daily satellite imagery layers, compare dates, animate imagery, and inspect natural hazard events.",
    entryPoint:
      "Compare two dates for smoke, sea ice, or storm clouds, then open an event from the Events tab.",
    accessNote:
      "Free browser tool. Some download and sharing features may need a free Earthdata Login.",
    url: "https://worldview.earthdata.nasa.gov/",
    linkLabel: "Open Worldview",
  },
  {
    id: "horizons",
    name: "JPL Horizons",
    provider: "NASA Jet Propulsion Laboratory, Solar System Dynamics",
    description:
      "Compute ephemerides and observer tables for planets, natural satellites, asteroids, comets, and selected spacecraft.",
    entryPoint:
      "Set an observer location and a date to find when a target is visible, or compare the positions of two selected objects.",
    accessNote:
      "Free browser tool and API. No account is needed for standard queries.",
    url: "https://ssd.jpl.nasa.gov/horizons/",
    linkLabel: "Open JPL Horizons",
  },
  {
    id: "exoplanet-archive",
    name: "NASA Exoplanet Archive",
    provider: "NASA and Caltech IPAC",
    description:
      "Search confirmed exoplanets, host stars, and their measured properties with interactive tables, charts, and comparisons.",
    entryPoint:
      "Filter confirmed planets by discovery method or radius, then compare orbital periods and sizes.",
    accessNote:
      "Free browser access to archive tables. No account is needed for standard searches.",
    url: "https://exoplanetarchive.ipac.caltech.edu/",
    linkLabel: "Open the Exoplanet Archive",
  },
  {
    id: "cneos-close-approaches",
    name: "CNEOS Close Approaches",
    provider: "NASA Jet Propulsion Laboratory, Center for Near Earth Object Studies",
    description:
      "View past and future close approaches of asteroids and comets to Earth, with dates, distances, velocities, and a query API.",
    entryPoint:
      "Look up the next close approaches within a chosen distance, or request close approaches for one year.",
    accessNote:
      "Free tables and API. No account is needed.",
    url: "https://cneos.jpl.nasa.gov/ca/",
    linkLabel: "Open close-approach tables",
  },
  {
    id: "nssdca-master-catalog",
    name: "NSSDCA Master Catalog",
    provider: "NASA Space Science Data Coordinated Archive",
    description:
      "Browse records of past, present, and planned spacecraft, missions, instruments, experiments, publications, and people.",
    entryPoint:
      "Look up a mission such as Hubble or Voyager to see its launch, orbit, and instrument record.",
    accessNote:
      "Free browser records. No account is needed.",
    url: "https://nssdc.gsfc.nasa.gov/nmc/",
    linkLabel: "Open the Master Catalog",
  },
] as const;
