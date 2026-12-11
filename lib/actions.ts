"use client";
// Client-side writes. Rows are tied to the signed-in person by database
// defaults (profile_id = me()) and row-level security, never by the client.
// With Supabase configured these go to the database and are
// protected by row-level security (you must be signed in). Without Supabase the
// app runs in demo mode and keeps your actions in this browser only.
import { supabase } from "./supabase-browser";
import type { RaceNeed } from "./types";

type Result = { ok: true; demo?: boolean } | { ok: false; error: string; needsLogin?: boolean };

const LS = "crew-demo-v1";
export type ProfileDraft = { handle: string; name: string; area: string; sports: string[]; level: string; bio: string; lookingFor: string[]; pbs: { event: string; time: string }[] };
type DemoState = { profile?: ProfileDraft; joined: string[]; rsvps: string[]; races: string[]; checkins: string[]; buddyPosts: number; messages: { to: string; text: string; at: string }[]; reports: number };
const empty: DemoState = { joined: [], rsvps: [], races: [], checkins: [], buddyPosts: 0, messages: [], reports: 0 };
export function demoState(): DemoState {
  if (typeof window === "undefined") return empty;
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(LS) ?? "{}") };
  } catch {
    return empty;
  }
}
function saveDemo(s: DemoState) {
  localStorage.setItem(LS, JSON.stringify(s));
  window.dispatchEvent(new Event("crew-demo-change"));
}
function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

async function userId(): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user?.id ?? null;
}
const needLogin: Result = { ok: false, error: "Sign in to do this", needsLogin: true };

export async function toggleJoin(groupSlug: string, join: boolean): Promise<Result> {
  const sb = supabase();
  if (!sb) {
    const s = demoState();
    saveDemo({ ...s, joined: join ? [...new Set([...s.joined, groupSlug])] : s.joined.filter((g) => g !== groupSlug) });
    return { ok: true, demo: true };
  }
  const uid = await userId();
  if (!uid) return needLogin;
  const res = join
    ? await sb.from("group_members").insert({ group_slug: groupSlug })
    : await sb.from("group_members").delete().match({ group_slug: groupSlug });
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}

export async function toggleRsvp(sessionId: string, going: boolean): Promise<Result> {
  const sb = supabase();
  if (!sb) {
    const s = demoState();
    saveDemo({ ...s, rsvps: going ? [...new Set([...s.rsvps, sessionId])] : s.rsvps.filter((x) => x !== sessionId) });
    return { ok: true, demo: true };
  }
  const uid = await userId();
  if (!uid) return needLogin;
  const [group_slug, slot_index, session_date] = sessionId.split("~");
  const row = { group_slug, slot_index: Number(slot_index), session_date };
  const res = going ? await sb.from("rsvps").insert(row) : await sb.from("rsvps").delete().match(row);
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}

export async function addRaceEntry(entry: { race: string; distance: string; goal?: string; needs: RaceNeed[]; offering: RaceNeed[]; note: string }): Promise<Result> {
  const sb = supabase();
  if (!sb) {
    const s = demoState();
    saveDemo({ ...s, races: [...new Set([...s.races, entry.race])] });
    return { ok: true, demo: true };
  }
  const uid = await userId();
  if (!uid) return needLogin;
  const res = await sb.from("race_entries").upsert({
    race_slug: entry.race,
    distance: entry.distance,
    goal: entry.goal || null,
    needs: entry.needs,
    offering: entry.offering,
    note: entry.note,
  }, { onConflict: "race_slug,profile_id" });
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}

export async function sayHi(toHandle: string, text: string): Promise<Result> {
  const sb = supabase();
  if (!sb) {
    const s = demoState();
    saveDemo({ ...s, messages: [...s.messages, { to: toHandle, text, at: new Date().toISOString() }] });
    return { ok: true, demo: true };
  }
  const uid = await userId();
  if (!uid) return needLogin;
  const res = await sb.rpc("say_hi", { to_handle: toHandle, body: text });
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}

export async function report(target: { kind: "profile" | "group" | "message"; id: string }, reason: string, details: string): Promise<Result> {
  const sb = supabase();
  if (!sb) {
    const s = demoState();
    saveDemo({ ...s, reports: s.reports + 1 });
    return { ok: true, demo: true };
  }
  const uid = await userId();
  if (!uid) return needLogin;
  const res = await sb.from("reports").insert({ target_kind: target.kind, target_id: target.id, reason, details });
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}

export async function proposeGroup(g: Record<string, unknown>): Promise<Result> {
  const sb = supabase();
  if (!sb) return { ok: true, demo: true };
  const uid = await userId();
  if (!uid) return needLogin;
  const res = await sb.from("groups").insert({ ...g, status: "pending" });
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}

// "I went": check in to a session that already happened (last 7 days).
export async function toggleCheckin(sessionId: string, went: boolean): Promise<Result> {
  const sb = supabase();
  if (!sb) {
    const s = demoState();
    saveDemo({ ...s, checkins: went ? [...new Set([...s.checkins, sessionId])] : s.checkins.filter((x) => x !== sessionId) });
    return { ok: true, demo: true };
  }
  const uid = await userId();
  if (!uid) return needLogin;
  const [group_slug, slot_index, session_date] = sessionId.split("~");
  const row = { group_slug, slot_index: Number(slot_index), session_date };
  const res = went ? await sb.from("checkins").insert(row) : await sb.from("checkins").delete().match(row);
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}

export async function postBuddy(post: { sport: string; area: string; days: number[]; time: string; pace: string; distance: string; note: string; wants_woman: boolean }): Promise<Result> {
  const sb = supabase();
  if (!sb) {
    const s = demoState();
    saveDemo({ ...s, buddyPosts: s.buddyPosts + 1 });
    return { ok: true, demo: true };
  }
  const uid = await userId();
  if (!uid) return needLogin;
  const res = await sb.from("buddy_posts").insert(post);
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}

/** Save the signed-in person's own profile (or this browser's demo profile). */
export async function saveProfile(d: ProfileDraft, profileId?: string): Promise<Result> {
  const sb = supabase();
  if (!sb) {
    saveDemo({ ...demoState(), profile: d });
    return { ok: true, demo: true };
  }
  if (!profileId) return { ok: false, error: "Sign in first", needsLogin: true };
  const { error } = await sb.from("profiles").update({
    handle: d.handle, name: d.name, area: d.area || null, sports: d.sports, level: d.level,
    bio: d.bio, looking_for: d.lookingFor, pbs: d.pbs,
  }).eq("id", profileId);
  if (error) return { ok: false, error: error.code === "23505" ? "That username is taken. Try another." : error.message };
  return { ok: true };
}
