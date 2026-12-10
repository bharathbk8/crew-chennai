import type { Profile, Sport, Level } from "../types";
import { groups } from "./groups";
import { areas } from "./areas";
import { coaches } from "./coaches";

// SAMPLE DATA. Fictional people. Coordinators are written by hand; the wider
// membership is generated deterministically so the app feels populated.

const core: Profile[] = [
  {
    handle: "priya-raghavan",
    name: "Priya Raghavan",
    area: "besant-nagar",
    sports: ["run"],
    level: "advanced",
    bio: "Architect by day, Sunday long-run pacer by dawn. Ran my first marathon at 34, nine more since. I pace the 5:30 group.",
    memberSince: "2023-01-14",
    groups: ["besant-nagar-beach-striders", "sheroes-run-club"],
    pbs: [
      { event: "Marathon", time: "3:41:20" },
      { event: "Half marathon", time: "1:42:05" },
    ],
    weeklyKm: { run: 55 },
    lookingFor: ["Pacing buddies for January", "Someone to share a room in Mumbai"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "karthik-s",
    name: "Karthik Srinivasan",
    area: "adyar",
    sports: ["run", "swim"],
    level: "intermediate",
    bio: "Bank analyst. Swims at Elliot's on Saturdays, runs the rest of the week. Sweeper for the Beach Striders long run.",
    memberSince: "2023-03-02",
    groups: ["besant-nagar-beach-striders", "elliots-open-water-swimmers"],
    pbs: [
      { event: "10K", time: "48:10" },
      { event: "2 km open water", time: "41:00" },
    ],
    weeklyKm: { run: 35, swim: 5 },
    lookingFor: ["Sea swim buddy for weekday mornings"],
    verified: true,
  },
  {
    handle: "arjun-venkat",
    name: "Arjun Venkat",
    area: "adyar",
    sports: ["run"],
    level: "advanced",
    bio: "Former state-level 1500 m runner, now a PE teacher. I write the interval sessions for Adyar River Runners and Nandanam Track Club.",
    memberSince: "2022-11-20",
    groups: ["adyar-river-runners", "nandanam-track-club"],
    pbs: [
      { event: "10K", time: "34:52" },
      { event: "Half marathon", time: "1:17:40" },
    ],
    weeklyKm: { run: 80 },
    lookingFor: ["Runners who want structured coaching"],
    verified: true,
  },
  {
    handle: "deepa-krishnan",
    name: "Deepa Krishnan",
    area: "velachery",
    sports: ["swim", "run"],
    level: "intermediate",
    bio: "Learned to swim at 31. Now I coach the beginner lane at Velachery Masters so nobody else has to feel scared of the deep end.",
    memberSince: "2023-05-18",
    groups: ["velachery-masters-swim", "adyar-river-runners"],
    pbs: [{ event: "1500 m pool", time: "29:40" }],
    weeklyKm: { swim: 7, run: 20 },
    lookingFor: ["Adults who want to learn to swim"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "mohammed-irfan",
    name: "Mohammed Irfan",
    area: "marina",
    sports: ["run"],
    level: "intermediate",
    bio: "Final-year engineering student. Started running to quit smoking, never looked back. Organiser of the Thursday sundal run.",
    memberSince: "2024-02-10",
    groups: ["marina-dawn-milers"],
    pbs: [{ event: "Half marathon", time: "1:51:30" }],
    weeklyKm: { run: 30 },
    lookingFor: ["Travel buddy for Bengaluru races"],
    verified: true,
  },
  {
    handle: "lakshmi-n",
    name: "Lakshmi Narayanan",
    area: "mylapore",
    sports: ["run"],
    level: "intermediate",
    bio: "Retired school principal. 61, and the Marina is my morning newspaper. Happy to help any new runner settle in.",
    memberSince: "2023-07-01",
    groups: ["marina-dawn-milers", "mylapore-tank-walk-runners"],
    pbs: [{ event: "10K", time: "1:02:10" }],
    weeklyKm: { run: 25 },
    lookingFor: ["Walk-run company"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "sundar-rajan",
    name: "Sundar Rajan",
    area: "anna-nagar",
    sports: ["run", "cycle"],
    level: "intermediate",
    bio: "Runs the Couch to 5K batches at Tower Park. 400+ graduates and counting. Also leads the Sunday breakfast ride.",
    memberSince: "2022-12-05",
    groups: ["anna-nagar-tower-park-runners", "anna-nagar-spin-club"],
    pbs: [{ event: "Half marathon", time: "2:01:00" }],
    weeklyKm: { run: 25, ride: 60 },
    lookingFor: ["Volunteer buddies for new C25K batch"],
    verified: true,
  },
  {
    handle: "fathima-b",
    name: "Fathima Begum",
    area: "anna-nagar",
    sports: ["run"],
    level: "intermediate",
    bio: "Mother of two, software tester, co-lead of the SheRoes Anna Nagar chapter. Ran my first 21K last year.",
    memberSince: "2023-09-12",
    groups: ["sheroes-run-club", "anna-nagar-tower-park-runners"],
    pbs: [{ event: "Half marathon", time: "2:14:45" }],
    weeklyKm: { run: 28 },
    lookingFor: ["Women training for their first half"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "rajeswari-m",
    name: "Rajeswari Murugan",
    area: "chetpet",
    sports: ["run"],
    level: "beginner",
    bio: "Physiotherapist. I started the Eco Park group for my patients coming back from injury. Slow is a pace.",
    memberSince: "2023-04-22",
    groups: ["chetpet-eco-park-joggers", "mylapore-tank-walk-runners"],
    pbs: [{ event: "5K", time: "32:15" }],
    weeklyKm: { run: 15 },
    lookingFor: ["People returning from injury"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "vignesh-p",
    name: "Vignesh Prabhu",
    area: "sholinganallur",
    sports: ["run", "cycle"],
    level: "intermediate",
    bio: "Product manager on OMR. Bike-commuter, evening runner, reluctant early riser.",
    memberSince: "2023-06-30",
    groups: ["omr-it-corridor-runners", "omr-commuter-cyclists"],
    pbs: [{ event: "10K", time: "51:20" }],
    weeklyKm: { run: 30, ride: 90 },
    lookingFor: ["Commute buddies from Thiruvanmiyur"],
    verified: true,
  },
  {
    handle: "ananya-iyer",
    name: "Ananya Iyer",
    area: "perungudi",
    sports: ["tri", "run", "swim", "cycle"],
    level: "intermediate",
    bio: "Did my first sprint tri in 2024 with no idea what a transition was. Now I mentor the First Tri program.",
    memberSince: "2023-08-08",
    groups: ["first-tri-chennai", "omr-it-corridor-runners"],
    pbs: [
      { event: "Sprint triathlon", time: "1:28:30" },
      { event: "Olympic triathlon", time: "3:02:10" },
    ],
    weeklyKm: { run: 25, ride: 100, swim: 5 },
    lookingFor: ["Room share for Goa 70.3"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "harish-kumar",
    name: "Harish Kumar",
    area: "velachery",
    sports: ["run"],
    level: "intermediate",
    bio: "Accountant, lake looper, train-back enthusiast.",
    memberSince: "2024-01-03",
    groups: ["velachery-lake-loopers"],
    pbs: [{ event: "Half marathon", time: "1:58:00" }],
    weeklyKm: { run: 32 },
    lookingFor: ["Sunday long-run partner at 6:15 /km"],
    verified: false,
  },
  {
    handle: "meera-subramanian",
    name: "Meera Subramanian",
    area: "besant-nagar",
    sports: ["run"],
    level: "advanced",
    bio: "Founder of SheRoes. Doctor, 11-time marathoner, runs the safety side of things for the club.",
    memberSince: "2022-10-15",
    groups: ["sheroes-run-club", "besant-nagar-beach-striders"],
    pbs: [{ event: "Marathon", time: "3:58:40" }],
    weeklyKm: { run: 50 },
    lookingFor: ["Women runners in South Chennai"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "divya-chandran",
    name: "Divya Chandran",
    area: "neelankarai",
    sports: ["cycle"],
    level: "advanced",
    bio: "Rode Chennai to Kanyakumari solo in 2023. Now I teach other women to ride with confidence on ECR.",
    memberSince: "2023-02-11",
    groups: ["she-rides-chennai", "ecr-weekend-riders"],
    pbs: [{ event: "100 km ride", time: "3:22:00" }],
    weeklyKm: { ride: 220 },
    lookingFor: ["Women riders for the Pondy ride"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "rahul-menon",
    name: "Rahul Menon",
    area: "neelankarai",
    sports: ["cycle", "tri"],
    level: "advanced",
    bio: "A-group ride leader on ECR. Two-time 70.3 finisher. Usually the one with the spare tube you need.",
    memberSince: "2022-09-01",
    groups: ["ecr-weekend-riders", "ecr-tri-squad"],
    pbs: [
      { event: "Ironman 70.3", time: "5:31:00" },
      { event: "100 km ride", time: "2:48:00" },
    ],
    weeklyKm: { ride: 250, run: 25, swim: 6 },
    lookingFor: ["Bike transport to Goa"],
    verified: true,
  },
  {
    handle: "senthil-kumar",
    name: "Senthil Kumar",
    area: "thiruvanmiyur",
    sports: ["cycle"],
    level: "intermediate",
    bio: "C-group sweep on Sundays. Owns a small cycle repair shop and fixes everyone's gears at the tea stop.",
    memberSince: "2023-01-20",
    groups: ["ecr-weekend-riders"],
    pbs: [{ event: "100 km ride", time: "4:05:00" }],
    weeklyKm: { ride: 150 },
    lookingFor: ["New riders who need a hand"],
    verified: true,
  },
  {
    handle: "joseph-d",
    name: "Joseph D'Souza",
    area: "guindy",
    sports: ["cycle"],
    level: "advanced",
    bio: "Super Randonneur four years running. I'll talk your ear off about saddle sores and dynamo lights.",
    memberSince: "2022-08-14",
    groups: ["coromandel-randonneurs"],
    pbs: [{ event: "600 km brevet", time: "36:10:00" }],
    weeklyKm: { ride: 320 },
    lookingFor: ["Riders for a 300 km to Puducherry"],
    verified: true,
  },
  {
    handle: "ganesh-r",
    name: "Ganesh Ramasamy",
    area: "porur",
    sports: ["cycle", "run"],
    level: "advanced",
    bio: "Trail runner, gravel rider, mosquito magnet. Leads the Tambaram hill sessions and Porur gravel days.",
    memberSince: "2023-03-28",
    groups: ["porur-lake-riders", "tambaram-hill-and-trail"],
    pbs: [{ event: "50K trail", time: "6:40:00" }],
    weeklyKm: { run: 45, ride: 80 },
    lookingFor: ["Trail race travel buddies"],
    verified: true,
  },
  {
    handle: "abdul-rahman",
    name: "Abdul Rahman",
    area: "tiruvottiyur",
    sports: ["cycle", "run"],
    level: "intermediate",
    bio: "Port logistics. Started North Madras Pedallers because all the rides were in the south.",
    memberSince: "2023-11-11",
    groups: ["north-madras-pedallers", "ambattur-estate-runners"],
    pbs: [{ event: "10K", time: "55:30" }],
    weeklyKm: { ride: 120, run: 15 },
    lookingFor: ["More riders from the north"],
    verified: true,
  },
  {
    handle: "nisha-thomas",
    name: "Nisha Thomas",
    area: "besant-nagar",
    sports: ["swim", "tri"],
    level: "advanced",
    bio: "Former national-level swimmer. I run the safety briefings for the sea swims. Please wear the tow float.",
    memberSince: "2022-10-02",
    groups: ["elliots-open-water-swimmers", "kovalam-sea-swimmers"],
    pbs: [{ event: "5 km open water", time: "1:12:00" }],
    weeklyKm: { swim: 15 },
    lookingFor: ["Kayak volunteers"],
    verified: true,
    womenOnlyAccess: true,
  },
  {
    handle: "balaji-k",
    name: "Balaji Kannan",
    area: "muttukadu",
    sports: ["tri", "run", "cycle", "swim"],
    level: "advanced",
    bio: "ECR Tri Squad coordinator. 70.3 finisher, full-distance dreamer.",
    memberSince: "2022-12-18",
    groups: ["ecr-tri-squad", "ecr-weekend-riders"],
    pbs: [{ event: "Ironman 70.3", time: "5:48:00" }],
    weeklyKm: { run: 35, ride: 180, swim: 7 },
    lookingFor: ["Training partners for a full Ironman in 2027"],
    verified: true,
  },
];

// Deterministic pseudo-random generator so the data is stable between builds.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const firstNames = [
  "Aarthi", "Aditya", "Ashwin", "Bhavana", "Chitra", "Dinesh", "Gayathri", "Gokul", "Hari", "Indu",
  "Janani", "Kavya", "Keerthana", "Kiran", "Madhan", "Manoj", "Nandini", "Naveen", "Pooja", "Pradeep",
  "Ramya", "Ranjith", "Revathi", "Sanjay", "Saranya", "Shalini", "Shiva", "Sneha", "Sriram", "Swathi",
  "Tamil", "Uma", "Varun", "Vasanth", "Yamini", "Zainab", "Rohan", "Anjali", "Prakash", "Sowmya",
  "Imran", "Christina", "Ravi", "Leela", "Ajith", "Nivetha", "Suresh", "Akila", "Dev", "Harini",
];
const lastNames = [
  "Ramesh", "Iyer", "Natarajan", "Pillai", "Sekar", "Balaji", "Mani", "Shankar", "Gopal", "Raman",
  "Kumar", "Joseph", "Ali", "Varghese", "Selvam", "Chandrasekar", "Rao", "Reddy", "Nair", "Sundaram",
];
const bios = [
  "New to running, trying to stay consistent before work.",
  "Weekend warrior. Weekdays are for meetings, weekends are for miles.",
  "Came for the fitness, stayed for the filter coffee after.",
  "Training for my first half marathon. Slow and steady.",
  "Ex-cricketer finding a new sport at 40.",
  "Just moved to Chennai from Coimbatore, looking for people to train with.",
  "Doctor on rotating shifts, I join whichever session fits.",
  "Bought a road bike during lockdown, finally riding it with people.",
  "Swimmer turned triathlete. The run is my weakest leg.",
  "Student. Cheapest hobby I could find, turned out to be the best.",
  "Mum of a toddler, reclaiming my mornings one run at a time.",
  "Software engineer on OMR, evening sessions only please.",
  "Love long rides and longer breakfasts.",
  "Chasing a sub-2 half. Will pace you if you pace me.",
  "Retired, 58, and faster than I was at 40.",
];
const lookingForPool = [
  "Morning running buddy",
  "Someone at my pace for long runs",
  "Carpool to ECR rides",
  "Room share for race weekends",
  "Swim buddy",
  "Help choosing a first road bike",
  "Training partner for a first half marathon",
  "Evening sessions near OMR",
];

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

// Generated members only join open groups; women-only membership is verified by hand.
const openGroups = groups.filter((g) => !g.womenOnly);

function generate(): Profile[] {
  const r = rng(42);
  const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)];
  const out: Profile[] = [];
  const used = new Set(core.map((p) => p.handle));
  for (let i = 0; i < 70; i++) {
    const first = firstNames[i % firstNames.length];
    const last = pick(lastNames);
    let handle = slugify(`${first}-${last}`);
    if (used.has(handle)) handle = `${handle}-${i}`;
    used.add(handle);
    const g1 = pick(openGroups);
    const g2 = r() > 0.6 ? pick(openGroups) : null;
    const memberGroups = [...new Set([g1.slug, ...(g2 ? [g2.slug] : [])])];
    const sports = [...new Set(memberGroups.flatMap((slug) => groups.find((g) => g.slug === slug)!.sports))].filter(
      (s) => s !== "tri" || r() > 0.3,
    ) as Sport[];
    const level: Level = r() < 0.45 ? "beginner" : r() < 0.8 ? "intermediate" : "advanced";
    const month = String(1 + Math.floor(r() * 12)).padStart(2, "0");
    const year = r() < 0.5 ? 2025 : 2026;
    const runKm = sports.includes("run") ? 10 + Math.floor(r() * 40) : undefined;
    const rideKm = sports.includes("cycle") ? 40 + Math.floor(r() * 160) : undefined;
    const swimKm = sports.includes("swim") ? 2 + Math.floor(r() * 8) : undefined;
    const pbs = [];
    if (runKm) {
      const tenK = 45 + Math.floor(r() * 30);
      pbs.push({ event: "10K", time: `${tenK}:${String(Math.floor(r() * 60)).padStart(2, "0")}` });
    }
    if (rideKm && r() > 0.4) pbs.push({ event: "100 km ride", time: `${3 + Math.floor(r() * 2)}:${String(Math.floor(r() * 60)).padStart(2, "0")}:00` });
    const area = r() < 0.6 ? g1.area : pick(areas).slug;
    out.push({
      handle,
      name: `${first} ${last}`,
      area,
      sports: sports.length ? sports : ["run"],
      level,
      bio: pick(bios),
      memberSince: `${year}-${month}-${String(1 + Math.floor(r() * 27)).padStart(2, "0")}`,
      groups: memberGroups,
      pbs,
      weeklyKm: { run: runKm, ride: rideKm, swim: swimKm },
      lookingFor: [pick(lookingForPool)],
      verified: r() > 0.35,
    });
  }
  return out;
}

const roleSports: Record<string, Sport[]> = { running: ["run"], swim: ["swim"], triathlon: ["tri", "swim", "cycle", "run"], cycling: ["cycle"], physio: ["run", "cycle"], nutrition: ["run"], strength: ["run"] };
const coachProfiles: Profile[] = coaches.map((c, i) => ({
  handle: c.handle,
  name: c.name,
  area: c.areas[0],
  sports: roleSports[c.role],
  level: "advanced",
  bio: c.bio,
  memberSince: `2025-0${(i % 9) + 1}-15`,
  groups: [],
  pbs: [],
  lookingFor: [c.freeIntro ? "Offering a free intro chat" : "Taking new athletes"],
  verified: true,
}));

export const profiles: Profile[] = [...core, ...generate(), ...coachProfiles];
export const profileByHandle = Object.fromEntries(profiles.map((p) => [p.handle, p]));
