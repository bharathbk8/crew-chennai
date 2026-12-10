"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase-browser";
import { demoState } from "@/lib/actions";

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const sb = supabase();
    if (!sb) {
      setLoading(false);
      return;
    }
    sb.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });
    const { data } = sb.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return { user, loading, demo: !supabase() };
}

let cache = "";
function subscribe(cb: () => void) {
  window.addEventListener("crew-demo-change", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("crew-demo-change", cb);
    window.removeEventListener("storage", cb);
  };
}
function snapshot() {
  const next = JSON.stringify(demoState());
  if (next !== cache) cache = next;
  return cache;
}
export function useDemoState() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  return raw ? (JSON.parse(raw) as ReturnType<typeof demoState>) : demoState();
}

// What the signed-in person has already joined / RSVP'd / posted.
// Demo mode reads this browser's storage; live mode asks Supabase once per page load.
type Mine = { joined: string[]; rsvps: string[]; races: string[]; checkins: string[] };
const none: Mine = { joined: [], rsvps: [], races: [], checkins: [] };
let minePromise: Promise<Mine> | null = null;
function loadMine(): Promise<Mine> {
  const sb = supabase();
  if (!sb) return Promise.resolve(none);
  minePromise ??= (async () => {
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return none;
    const { data: me } = await sb.from("profiles").select("id").eq("user_id", u.user.id).single();
    if (!me) return none;
    const [g, r, e, c] = await Promise.all([
      sb.from("group_members").select("group_slug").eq("profile_id", me.id),
      sb.from("rsvps").select("group_slug,slot_index,session_date").eq("profile_id", me.id),
      sb.from("race_entries").select("race_slug").eq("profile_id", me.id),
      sb.from("checkins").select("group_slug,slot_index,session_date").eq("profile_id", me.id),
    ]);
    return {
      joined: (g.data ?? []).map((x) => x.group_slug),
      rsvps: (r.data ?? []).map((x) => `${x.group_slug}~${x.slot_index}~${x.session_date}`),
      races: (e.data ?? []).map((x) => x.race_slug),
      checkins: (c.data ?? []).map((x) => `${x.group_slug}~${x.slot_index}~${x.session_date}`),
    };
  })();
  return minePromise;
}

export function useMine(): Mine {
  const demo = useDemoState();
  const [live, setLive] = useState<Mine | null>(null);
  useEffect(() => {
    if (supabase()) loadMine().then(setLive);
  }, []);
  return supabase() ? (live ?? none) : demo;
}
