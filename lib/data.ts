import "server-only";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./config";
import type { Checkin, Group, Profile, Race, RaceEntry, Route, Session } from "./types";
import { generateCheckins } from "./seed/checkins";
import { groups as seedGroups } from "./seed/groups";
import { profiles as seedProfiles } from "./seed/profiles";
import { races as seedRaces, raceEntries as seedEntries } from "./seed/races";
import { routes as seedRoutes } from "./seed/routes";
import { isoDate, nowInChennai } from "./format";

// Reads come from Supabase when keys are set, otherwise from the built-in
// sample data. Both return the same shapes, so pages don't care which.

const db = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } }) : null;

/* eslint-disable @typescript-eslint/no-explicit-any */
const toGroup = (r: any): Group => ({
  slug: r.slug,
  name: r.name,
  tagline: r.tagline,
  description: r.description,
  sports: r.sports,
  area: r.area,
  meetingPoints: r.meeting_points,
  schedule: r.schedule,
  beginnerFriendly: r.beginner_friendly,
  womenOnly: r.women_only,
  founded: r.founded,
  members: r.member_count,
  coordinators: r.coordinators ?? [],
  paceGroups: r.pace_groups ?? undefined,
  whatToBring: r.what_to_bring ?? [],
  rules: r.rules ?? [],
  free: r.free,
  feeNote: r.fee_note ?? undefined,
  verified: r.verified,
  color: r.color,
  highlights: r.highlights ?? [],
});
const toProfile = (r: any): Profile => ({
  handle: r.handle,
  name: r.name,
  area: r.area,
  sports: r.sports ?? [],
  level: r.level,
  bio: r.bio ?? "",
  memberSince: (r.created_at ?? "").slice(0, 10),
  groups: r.group_slugs ?? [],
  pbs: r.pbs ?? [],
  weeklyKm: r.weekly_km ?? undefined,
  lookingFor: r.looking_for ?? [],
  verified: r.verified,
  womenOnlyAccess: r.women_only_access,
});
const toRace = (r: any): Race => ({
  slug: r.slug,
  name: r.name,
  sport: r.sport,
  date: r.date,
  city: r.city,
  location: r.location,
  distances: r.distances,
  travelFromChennai: r.travel_note,
  registrationNote: r.registration_note,
  description: r.description,
  lat: r.lat,
  lng: r.lng,
  color: r.color,
});
const toEntry = (r: any): RaceEntry => ({
  race: r.race_slug,
  handle: r.handle,
  distance: r.distance,
  goal: r.goal ?? undefined,
  needs: r.needs ?? [],
  offering: r.offering ?? [],
  note: r.note ?? "",
  postedAt: (r.created_at ?? "").slice(0, 10),
});
const toRoute = (r: any): Route => ({
  slug: r.slug,
  name: r.name,
  sport: r.sport,
  area: r.area,
  distanceKm: r.distance_km,
  elevationM: r.elevation_m,
  surface: r.surface,
  bestTime: r.best_time,
  safety: r.safety,
  description: r.description,
  start: r.start,
  water: r.water,
});

async function q<T>(table: string, map: (r: any) => T, fallback: T[], build?: (b: any) => any): Promise<T[]> {
  if (!db) return fallback;
  let query: any = db.from(table).select("*");
  if (build) query = build(query);
  const { data, error } = await query;
  if (error) {
    console.error(`[data] ${table}:`, error.message, "— falling back to sample data");
    return fallback;
  }
  return (data ?? []).map(map);
}

export const getGroups = () => q("groups", toGroup, seedGroups, (b) => b.eq("status", "approved").order("member_count", { ascending: false }));
export async function getGroup(slug: string) {
  return (await getGroups()).find((g) => g.slug === slug) ?? null;
}
export const getProfiles = () => q("profiles_public", toProfile, seedProfiles);
export async function getProfile(handle: string) {
  return (await getProfiles()).find((p) => p.handle === handle) ?? null;
}
export const getRaces = () => q("races", toRace, [...seedRaces].sort((a, b) => a.date.localeCompare(b.date)), (b) => b.order("date"));
export async function getRace(slug: string) {
  return (await getRaces()).find((r) => r.slug === slug) ?? null;
}
export const getRaceEntries = () => q("race_entries_public", toEntry, seedEntries, (b) => b.order("created_at", { ascending: false }));
export const getRoutes = () => q("routes", toRoute, seedRoutes);

// Stable pseudo-random "going" count so sample sessions look alive.
function seededGoing(key: string, base: number) {
  let h = 0;
  for (const c of key) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return Math.max(3, Math.round(base * (0.04 + (h % 100) / 1000)));
}

export const getCheckins = () =>
  q("checkins_public", (r: any): Checkin => ({ handle: r.handle, group: r.group_slug, date: r.session_date }), generateCheckins());

// Expands each group's weekly schedule into dated sessions for the next N days
// (or, with a negative `fromOffset`, past days, e.g. -7 for last week).
export async function getSessions(days = 7, groupList?: Group[], fromOffset = 0): Promise<Session[]> {
  const gs = groupList ?? (await getGroups());
  const now = nowInChennai();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate() + fromOffset, now.getHours(), now.getMinutes());
  const out: Session[] = [];
  // Live mode: real RSVP counts. Preview mode: stable sample counts.
  const counts = new Map<string, number>();
  if (db) {
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
    const { data } = await db.from("rsvp_counts").select("*").gte("session_date", isoDate(today)).lt("session_date", isoDate(end));
    for (const r of data ?? []) counts.set(`${r.group_slug}~${r.slot_index}~${r.session_date}`, r.n);
  }
  for (let i = 0; i < days; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const iso = isoDate(d);
    for (const g of gs) {
      g.schedule.forEach((slot, idx) => {
        if (slot.day !== d.getDay()) return;
        if (i === 0 && fromOffset === 0) {
          const [h, m] = slot.time.split(":").map(Number);
          if (h * 60 + m < today.getHours() * 60 + today.getMinutes()) return; // already started
        }
        const id = `${g.slug}~${idx}~${iso}`;
        out.push({ id, group: g, slot, date: iso, going: db ? (counts.get(id) ?? 0) : seededGoing(id, g.members) });
      });
    }
  }
  return out.sort((a, b) => (a.date + a.slot.time).localeCompare(b.date + b.slot.time));
}

// Shops and pools are a curated list kept in code (lib/seed/places.ts).
import { places as seedPlaces } from "./seed/places";
export const getPlaces = async () => seedPlaces;

import { coaches as seedCoaches } from "./seed/coaches";
import { buddyPosts as seedBuddies } from "./seed/buddies";
import type { BuddyPost, Coach } from "./types";
export const getCoaches = () =>
  q("coaches_public", (r: any): Coach => ({
    handle: r.handle, name: r.name, role: r.role, headline: r.headline, specialties: r.specialties ?? [], areas: r.areas ?? [],
    mode: r.mode ?? [], priceBand: r.price_band, freeIntro: r.free_intro, languages: r.languages ?? [], credentials: r.credentials ?? [],
    bio: r.bio ?? "", yearsExperience: r.years_experience ?? 0,
  }), seedCoaches);
export const getBuddyPosts = () =>
  q("buddy_posts_public", (r: any): BuddyPost => ({
    id: String(r.id), handle: r.handle, sport: r.sport, area: r.area, days: r.days ?? [], time: r.time, pace: r.pace ?? "",
    distance: r.distance ?? "", note: r.note ?? "", wantsWoman: r.wants_woman,
  }), seedBuddies);
