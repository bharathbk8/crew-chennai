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
type DemoState = { joined: string[]; rsvps: string[]; races: string[]; messages: { to: string; text: string; at: string }[]; reports: number };
export function demoState(): DemoState {
  if (typeof window === "undefined") return { joined: [], rsvps: [], races: [], messages: [], reports: 0 };
  try {
    return { joined: [], rsvps: [], races: [], messages: [], reports: 0, ...JSON.parse(localStorage.getItem(LS) ?? "{}") };
  } catch {
    return { joined: [], rsvps: [], races: [], messages: [], reports: 0 };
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
