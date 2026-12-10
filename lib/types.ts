export type Sport = "run" | "cycle" | "swim" | "tri";
export type Level = "beginner" | "intermediate" | "advanced";
export type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export type Area = {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  zone: "Central" | "South" | "North" | "West" | "ECR & OMR";
};

export type MeetingPoint = {
  name: string;
  area: string; // area slug
  lat: number;
  lng: number;
  landmark: string; // public, easy-to-find spot
};

export type ScheduleSlot = {
  day: Day;
  time: string; // "05:30"
  title: string;
  sport: Sport;
  distance?: string; // "10 km", "60 km", "2 km"
  pace?: string; // "6:00–6:30 /km", "25–28 km/h"
  level: Level;
  meetingPoint: number; // index into group.meetingPoints
  womenOnly?: boolean;
  notes?: string;
};

export type Group = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  sports: Sport[];
  area: string; // primary area slug
  meetingPoints: MeetingPoint[];
  schedule: ScheduleSlot[];
  beginnerFriendly: boolean;
  womenOnly: boolean;
  founded: number;
  members: number;
  coordinators: string[]; // profile handles
  paceGroups?: string[];
  whatToBring: string[];
  rules: string[];
  free: boolean;
  feeNote?: string;
  verified: boolean;
  color: string;
  highlights: string[];
  firstTime?: string[]; // "First time? What to expect"
};

export type Profile = {
  handle: string;
  name: string;
  area: string;
  sports: Sport[];
  level: Level;
  bio: string;
  pronouns?: string;
  memberSince: string; // ISO date
  groups: string[]; // group slugs
  pbs: { event: string; time: string }[];
  weeklyKm?: { run?: number; ride?: number; swim?: number };
  lookingFor: string[];
  verified: boolean;
  womenOnlyAccess?: boolean;
};

export type RaceNeed = "training partner" | "travel" | "room share" | "bike transport" | "pacer" | "carpool";

export type Race = {
  slug: string;
  name: string;
  sport: Sport;
  date: string; // ISO date
  city: string;
  location: string;
  distances: string[];
  travelFromChennai: string;
  registrationNote: string;
  description: string;
  lat: number;
  lng: number;
  color: string;
  officialUrl?: string; // set only for verified real events
  verifiedOn?: string;
  registrationOpen?: boolean;
};

export type RaceEntry = {
  race: string; // race slug
  handle: string;
  distance: string;
  goal?: string;
  needs: RaceNeed[];
  offering: RaceNeed[];
  note: string;
  postedAt: string;
};

export type Route = {
  slug: string;
  name: string;
  sport: Sport;
  area: string;
  distanceKm: number;
  elevationM: number;
  surface: string;
  bestTime: string;
  safety: string;
  description: string;
  start: { lat: number; lng: number; landmark: string };
  water: string;
};

export type Session = {
  id: string;
  group: Group;
  slot: ScheduleSlot;
  date: string; // ISO date (local)
  going: number;
};

export type PlaceCategory = "bike" | "running" | "sports" | "pool" | "cafe";
export type Place = {
  slug: string;
  name: string;
  category: PlaceCategory;
  area: string;
  address: string;
  lat: number;
  lng: number; // approximate pin
  notes: string;
  source: { label: string; url: string };
  stale?: boolean; // source is old; re-check
};

export type Checkin = { handle: string; group: string; date: string };

export type CoachRole = "running" | "swim" | "triathlon" | "cycling" | "physio" | "nutrition" | "strength";
export type Coach = {
  handle: string; // also a profile, so people can Say hi
  name: string;
  role: CoachRole;
  headline: string;
  specialties: string[];
  areas: string[]; // area slugs
  mode: ("in person" | "online")[];
  priceBand: "free" | "₹" | "₹₹" | "₹₹₹";
  freeIntro: boolean;
  languages: string[];
  credentials: string[];
  bio: string;
  yearsExperience: number;
};

export type BuddyPost = {
  id: string;
  handle: string;
  sport: Sport;
  area: string;
  days: Day[];
  time: string; // "04:45"
  pace: string;
  distance: string;
  note: string;
  wantsWoman?: boolean;
};
