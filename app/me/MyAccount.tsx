"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase-browser";
import { useDemoState, useUser } from "@/components/actions/useAuth";
import { toast } from "@/components/actions/Toast";
import { areas } from "@/lib/seed/areas";
import { sportEmoji, sportLabel } from "@/lib/format";
import type { Sport } from "@/lib/types";

type Me = { id: string; handle: string; name: string; area: string | null; sports: string[]; level: string; bio: string; looking_for: string[] };
type Msg = { id: number; body: string; created_at: string; from_profile: string; to_profile: string; read_at: string | null };

export function MyAccount() {
  const { user, loading, demo } = useUser();
  const demoState = useDemoState();
  const [me, setMe] = useState<Me | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const sb = supabase();
    if (!sb || !user) return;
    (async () => {
      const { data: p } = await sb.from("profiles").select("id,handle,name,area,sports,level,bio,looking_for").eq("user_id", user.id).single();
      if (!p) return;
      setMe(p as Me);
      const { data: m } = await sb.from("messages").select("*").order("created_at", { ascending: false }).limit(100);
      setMsgs((m ?? []) as Msg[]);
      // Resolve names of the people in the conversation via the public view is not possible by id,
      // so we ask the database for the handles we can see (our own messages only).
      const ids = [...new Set((m ?? []).flatMap((x: Msg) => [x.from_profile, x.to_profile]))];
      if (ids.length) {
        const { data: n } = await sb.rpc("names_for", { ids });
        setNames(Object.fromEntries((n ?? []).map((r: { id: string; name: string }) => [r.id, r.name])));
      }
    })();
  }, [user]);

  if (loading) return <p className="text-muted">Loading…</p>;

  if (demo)
    return (
      <div className="card p-6">
        <h2 className="text-lg font-bold">Demo mode</h2>
        <p className="mt-1 text-sm text-muted">Your actions are saved in this browser only, until Supabase is connected.</p>
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-4">
          <li className="card p-3"><b className="text-xl">{demoState.joined.length}</b><br />groups joined</li>
          <li className="card p-3"><b className="text-xl">{demoState.rsvps.length}</b><br />sessions RSVP'd</li>
          <li className="card p-3"><b className="text-xl">{demoState.races.length}</b><br />race posts</li>
          <li className="card p-3"><b className="text-xl">{demoState.messages.length}</b><br />hellos sent</li>
        </ul>
        {demoState.messages.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 font-semibold">Messages you sent</h3>
            {demoState.messages.slice().reverse().map((m) => (
              <div key={m.at} className="border-t border-black/5 py-2 text-sm">
                To <Link className="font-semibold text-brand-dark" href={`/people/${m.to}`}>{m.to}</Link>: {m.text}
              </div>
            ))}
          </div>
        )}
      </div>
    );

  if (!user)
    return (
      <div className="card p-6">
        <p>Sign in to see your profile and messages.</p>
        <Link href="/login?next=/me" className="btn-primary mt-3">Sign in</Link>
      </div>
    );
  if (!me) return <p className="text-muted">Setting up your profile…</p>;

  const save = async () => {
    const sb = supabase()!;
    const { error } = await sb.from("profiles").update({ name: me.name, area: me.area, sports: me.sports, level: me.level, bio: me.bio, looking_for: me.looking_for }).eq("id", me.id);
    toast(error ? `Couldn't save: ${error.message}` : "Profile saved");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="card flex flex-col gap-3 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Your profile</h2>
          <Link href={`/people/${me.handle}`} className="text-sm text-brand-dark">View public profile →</Link>
        </div>
        <label className="text-sm">Name<input className="input mt-1" value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} /></label>
        <label className="text-sm">Area
          <select className="input mt-1" value={me.area ?? ""} onChange={(e) => setMe({ ...me, area: e.target.value })}>
            <option value="">Choose…</option>
            {areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
          </select>
        </label>
        <div className="text-sm">Sports
          <div className="mt-1 flex flex-wrap gap-1.5">
            {(["run", "cycle", "swim", "tri"] as Sport[]).map((s) => (
              <button key={s} type="button" onClick={() => setMe({ ...me, sports: me.sports.includes(s) ? me.sports.filter((x) => x !== s) : [...me.sports, s] })} className={`chip border min-h-10 px-3.5 py-1.5 text-sm ${me.sports.includes(s) ? "bg-ink text-white" : "border-black/10"}`}>
                {sportEmoji[s]} {sportLabel[s]}
              </button>
            ))}
          </div>
        </div>
        <label className="text-sm">Level
          <select className="input mt-1" value={me.level} onChange={(e) => setMe({ ...me, level: e.target.value })}>
            <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
          </select>
        </label>
        <label className="text-sm">About you<textarea className="input mt-1 min-h-24" maxLength={300} value={me.bio} onChange={(e) => setMe({ ...me, bio: e.target.value })} /></label>
        <label className="text-sm">Looking for (comma separated)
          <input className="input mt-1" value={me.looking_for.join(", ")} onChange={(e) => setMe({ ...me, looking_for: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} />
        </label>
        <button className="btn-primary self-end" onClick={save}>Save</button>
      </section>
      <section className="card p-6">
        <h2 className="mb-3 text-lg font-bold">Messages</h2>
        {msgs.length === 0 && <p className="text-sm text-muted">No messages yet. Find someone on the People or Race buddies page and say hi!</p>}
        {msgs.map((m) => {
          const incoming = m.to_profile === me.id;
          return (
            <div key={m.id} className="border-t border-black/5 py-2 text-sm">
              <div className="text-xs text-muted">
                {incoming ? `From ${names[m.from_profile] ?? "someone"}` : `To ${names[m.to_profile] ?? "someone"}`} · {new Date(m.created_at).toLocaleString("en-IN")}
              </div>
              <div>{m.body}</div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
