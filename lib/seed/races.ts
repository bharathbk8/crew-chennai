import type { Race, RaceEntry, RaceNeed, Sport } from "../types";
import { profiles } from "./profiles";

// Races with officialUrl + verifiedOn are real, checked events. All others are
// SAMPLE placeholders in the style of the real calendar: replace before launch.

export const races: Race[] = [
  {
    slug: "freshworks-chennai-marathon-2027",
    name: "Freshworks Chennai Marathon",
    sport: "run",
    date: "2027-01-03",
    city: "Chennai",
    location: "Chennai city course (see official site for start points)",
    distances: ["42.2 km", "32 km", "21.1 km", "10 km"],
    travelFromChennai: "Home race. Early-morning road closures, plan your drop-off.",
    registrationNote: "15th edition. Registration for 2027 is closed.",
    description: "The city's biggest race, organised with Chennai Runners. Humid and flat; the later miles warm up fast after sunrise.",
    lat: 13.0878,
    lng: 80.2785,
    color: "#ef6c35",
    officialUrl: "https://thechennaimarathon.com",
    verifiedOn: "2026-12-10",
    registrationOpen: false,
  },
  {
    slug: "ecr-sunrise-half-2027",
    name: "ECR Sunrise Half",
    sport: "run",
    date: "2027-02-07",
    city: "Chennai",
    location: "Muttukadu to Kovalam and back",
    distances: ["21.1 km", "10 km"],
    travelFromChennai: "45 minutes from Adyar. Shuttle buses from Thiruvanmiyur.",
    registrationNote: "Opens in December.",
    description: "Out-and-back on the coast road with the sunrise over the sea. Flat but often windy on the way back.",
    lat: 12.8179,
    lng: 80.2423,
    color: "#f08a4b",
  },
  {
    slug: "pallikaranai-wetlands-10k-2027",
    name: "Pallikaranai Wetlands 10K",
    sport: "run",
    date: "2026-12-20",
    city: "Chennai",
    location: "Pallikaranai Marsh, Radial Road",
    distances: ["10 km", "5 km"],
    travelFromChennai: "Home race. Park at the viewpoint or take the MRTS to Perungudi.",
    registrationNote: "Fundraiser for wetland conservation.",
    description: "A community run on the edge of the marsh, with birdwatching guides at the finish.",
    lat: 12.9479,
    lng: 80.2246,
    color: "#ff9f5a",
  },
  {
    slug: "bengaluru-city-10k-2027",
    name: "Bengaluru City 10K",
    sport: "run",
    date: "2027-05-16",
    city: "Bengaluru",
    location: "Central Bengaluru",
    distances: ["10 km"],
    travelFromChennai: "5 hours by Shatabdi or 6 hours by road.",
    registrationNote: "Popular; sells out early.",
    description: "Cooler weather and a big crowd. A favourite PB attempt for Chennai runners.",
    lat: 12.9716,
    lng: 77.5946,
    color: "#d9502f",
  },
  {
    slug: "mumbai-full-2027",
    name: "Mumbai Full Marathon",
    sport: "run",
    date: "2027-01-17",
    city: "Mumbai",
    location: "CSMT to Marine Drive",
    distances: ["42.2 km", "21.1 km"],
    travelFromChennai: "2 hour flight. Book rooms in Colaba or Churchgate early.",
    registrationNote: "Qualifying time needed for the full.",
    description: "India's biggest marathon, with the Sea Link climb in the first half.",
    lat: 18.9398,
    lng: 72.8355,
    color: "#e9733f",
  },
  {
    slug: "nilgiris-trail-50-2027",
    name: "Nilgiris Trail 50",
    sport: "run",
    date: "2027-03-14",
    city: "Ooty",
    location: "Ooty to Avalanche lake loop",
    distances: ["50 km", "25 km", "12 km"],
    travelFromChennai: "Overnight train to Mettupalayam, then the toy train or a cab.",
    registrationNote: "Mandatory kit list.",
    description: "Tea estates, shola forest and real hills. Cold at the start, warm by noon.",
    lat: 11.4102,
    lng: 76.695,
    color: "#bf360c",
  },
  {
    slug: "pondy-century-ride-2027",
    name: "Pondy Century Ride",
    sport: "cycle",
    date: "2027-01-24",
    city: "Puducherry",
    location: "Neelankarai to Puducherry Promenade",
    distances: ["160 km", "100 km"],
    travelFromChennai: "Ride there, bus back. Some clubs arrange a bike truck for the return.",
    registrationNote: "Self-supported. Free.",
    description: "The classic Chennai rider's rite of passage: down ECR to the French Quarter for breakfast.",
    lat: 11.9338,
    lng: 79.8298,
    color: "#1f77b4",
  },
  {
    slug: "brm-300-chennai-2027",
    name: "BRM 300 Chennai",
    sport: "cycle",
    date: "2027-02-20",
    city: "Chennai",
    location: "Guindy start, out to Tindivanam and back",
    distances: ["300 km"],
    travelFromChennai: "Home start. 20-hour cut-off.",
    registrationNote: "Audax rules apply.",
    description: "A 300 km brevet with a night section. Lights, reflectives and a good attitude required.",
    lat: 13.0187,
    lng: 80.2058,
    color: "#1565c0",
  },
  {
    slug: "yelagiri-hill-climb-2027",
    name: "Yelagiri Hill Climb",
    sport: "cycle",
    date: "2027-04-04",
    city: "Yelagiri",
    location: "14 hairpins from Ponneri foothill",
    distances: ["14 km climb"],
    travelFromChennai: "4 hours by road. Car-pool and bike rack needed.",
    registrationNote: "Limited to 300 riders.",
    description: "14 hairpin bends and about 700 m of climbing. Brutal, beautiful, very popular.",
    lat: 12.5847,
    lng: 78.6413,
    color: "#42a5f5",
  },
  {
    slug: "bay-of-bengal-ocean-swim-2027",
    name: "Bay of Bengal Ocean Swim",
    sport: "swim",
    date: "2027-02-28",
    city: "Chennai",
    location: "Kovalam beach",
    distances: ["5 km", "2 km", "1 km"],
    travelFromChennai: "Home race. 1 hour from the city centre.",
    registrationNote: "Pool qualifying swim needed for the 5 km.",
    description: "Chennai's open-water race. Mass start from the beach, rescue boats every 250 m.",
    lat: 12.7898,
    lng: 80.2547,
    color: "#00897b",
  },
  {
    slug: "chennai-sprint-tri-2027",
    name: "Coromandel Sprint Triathlon",
    sport: "tri",
    date: "2027-03-21",
    city: "Chennai",
    location: "Muttukadu boat house",
    distances: ["Sprint 750 m / 20 km / 5 km", "Olympic 1.5 km / 40 km / 10 km"],
    travelFromChennai: "Home race. Transition opens 5 AM.",
    registrationNote: "First Tri Chennai graduates race here.",
    description: "Backwater swim, flat ECR bike, out-and-back run. A great first triathlon.",
    lat: 12.8179,
    lng: 80.2423,
    color: "#9c27b0",
  },
  {
    slug: "goa-70-3-2027",
    name: "Goa 70.3",
    sport: "tri",
    date: "2027-10-17",
    city: "Goa",
    location: "Miramar Beach, Panaji",
    distances: ["1.9 km / 90 km / 21.1 km"],
    travelFromChennai: "Fly with a bike box, or ship your bike with a group truck.",
    registrationNote: "Opens early in the year; fills fast.",
    description: "India's half-distance triathlon. Hot, hilly on the bike, and hugely popular with Chennai athletes.",
    lat: 15.4909,
    lng: 73.8278,
    color: "#7b1fa2",
  },
];

export const raceBySlug = Object.fromEntries(races.map((r) => [r.slug, r]));

const handWritten: RaceEntry[] = [
  {
    race: "freshworks-chennai-marathon-2027",
    handle: "priya-raghavan",
    distance: "42.2 km",
    goal: "Pacing 3:59",
    needs: ["training partner"],
    offering: ["pacer"],
    note: "Pacing the sub-4 bus. Join me for the last three long runs so you know my rhythm.",
    postedAt: "2026-11-18",
  },
  {
    race: "mumbai-full-2027",
    handle: "priya-raghavan",
    distance: "42.2 km",
    goal: "Sub 3:40",
    needs: ["room share"],
    offering: ["travel"],
    note: "Booked a twin room in Churchgate for Fri–Sun. Looking for a woman runner to share.",
    postedAt: "2026-11-25",
  },
  {
    race: "goa-70-3-2027",
    handle: "rahul-menon",
    distance: "70.3",
    goal: "Sub 5:20",
    needs: ["bike transport"],
    offering: ["training partner"],
    note: "Hoping to share a bike truck with 4–6 others from ECR. Happy to coordinate.",
    postedAt: "2026-11-30",
  },
  {
    race: "goa-70-3-2027",
    handle: "ananya-iyer",
    distance: "70.3",
    goal: "Finish smiling",
    needs: ["room share", "bike transport"],
    offering: ["training partner"],
    note: "First 70.3! Looking for a room share near Miramar and space on a bike truck.",
    postedAt: "2026-12-02",
  },
  {
    race: "pondy-century-ride-2027",
    handle: "divya-chandran",
    distance: "160 km",
    needs: ["training partner"],
    offering: ["pacer"],
    note: "Leading a women's group at 24–26 km/h with regroups every 40 km.",
    postedAt: "2026-12-01",
  },
  {
    race: "brm-300-chennai-2027",
    handle: "joseph-d",
    distance: "300 km",
    needs: [],
    offering: ["training partner", "pacer"],
    note: "Happy to ride with first-timers. We'll practice the night section together in January.",
    postedAt: "2026-11-21",
  },
  {
    race: "nilgiris-trail-50-2027",
    handle: "ganesh-r",
    distance: "50 km",
    goal: "Sub 7",
    needs: ["travel", "room share"],
    offering: ["carpool"],
    note: "Driving up the Friday night, 3 seats free. Splitting fuel and a homestay.",
    postedAt: "2026-12-05",
  },
  {
    race: "bay-of-bengal-ocean-swim-2027",
    handle: "nisha-thomas",
    distance: "5 km",
    needs: [],
    offering: ["training partner"],
    note: "Running weekly 3–4 km practice swims at Kovalam in Feb. Kayak support arranged.",
    postedAt: "2026-12-03",
  },
];

const needsPool: RaceNeed[] = ["training partner", "travel", "room share", "bike transport", "pacer", "carpool"];
const notes: Record<Sport, string[]> = {
  run: [
    "Looking for someone at my pace for the last few long runs.",
    "First time at this distance, would love company on race morning.",
    "Taking the train up, happy to travel together.",
    "Need a room share for two nights, non-smoker.",
    "Can drive two people from Adyar to the start.",
    "Want someone to hold me to a negative split.",
  ],
  cycle: [
    "Need space for my bike on a truck back to Chennai.",
    "Car with a bike rack, 1 seat and 1 bike slot free.",
    "Looking for a steady 25 km/h group.",
    "Happy to share a room the night before.",
  ],
  swim: ["Want a practice swim buddy at Elliot's.", "First open-water race, nervous! Looking for a buddy."],
  tri: [
    "Looking to split a bike transport truck.",
    "Room share near transition please.",
    "Need a brick partner for weekends.",
    "Can carry one extra bike in my van.",
  ],
};
const distancesBySport: Record<string, string[]> = {};
for (const r of races) distancesBySport[r.slug] = r.distances;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function generate(): RaceEntry[] {
  const r = rng(7);
  const out: RaceEntry[] = [];
  for (const race of races) {
    const eligible = profiles.filter(
      (p) => p.sports.includes(race.sport) || (race.sport === "tri" && p.sports.length >= 3),
    );
    const count = race.city === "Chennai" ? 10 + Math.floor(r() * 10) : 5 + Math.floor(r() * 7);
    const taken = new Set(handWritten.filter((h) => h.race === race.slug).map((h) => h.handle));
    for (let i = 0; i < count && eligible.length; i++) {
      const p = eligible[Math.floor(r() * eligible.length)];
      if (taken.has(p.handle)) continue;
      taken.add(p.handle);
      const needs = needsPool.filter(() => r() < 0.25).filter((n) => race.city !== "Chennai" || (n !== "travel" && n !== "room share"));
      const offering = needsPool.filter((n) => !needs.includes(n) && r() < 0.12);
      const day = String(1 + Math.floor(r() * 8)).padStart(2, "0");
      out.push({
        race: race.slug,
        handle: p.handle,
        distance: race.distances[Math.floor(r() * race.distances.length)],
        needs: needs.length ? needs : ["training partner"],
        offering,
        note: notes[race.sport][Math.floor(r() * notes[race.sport].length)],
        postedAt: `2026-12-${day}`,
      });
    }
  }
  return out;
}

export const raceEntries: RaceEntry[] = [...handWritten, ...generate()];
