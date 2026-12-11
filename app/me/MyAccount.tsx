"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase-browser";
import { useDemoState, useMine, useUser } from "@/components/actions/useAuth";
import { ProfileForm } from "@/components/account/ProfileForm";
import type { ProfileDraft } from "@/lib/actions";

type Row = { id: string; handle: string; name: string; area: string | null; sports: string[]; level: string; bio: string | null; looking_for: string[]; pbs: { event: string; time: string }[] | null };
type Msg = { id: number; body: string; created_at: string; from_profile: string; to_profile: string; read_at: string | null };
const TABS = [
  { id: "profile", label: "Edit profile" },
  { id: "activity", label: "My activity" },
  { id: "messages", label: "Messages" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const blankDemo: ProfileDraft = { handle: "you", name: "", area: "", sports: ["run"], level: "beginner", bio: "", lookingFor: [], pbs: [] };

export function MyAccount() {
  const { user, loading, demo } = useUser();
  const demoState = useDemoState();
  const mine = useMine();
  const [tab, setTab] = useState<Tab>("profile");
  const [row, setRow] = useState<Row | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (TABS.some((t) => t.id === h)) setTab(h as Tab);
  }, []);
  const pick = (t: Tab) => { setTab(t); history.replaceState(null, "", `#${t}`); };

  useEffect(() => {
    const sb = supabase();
    if (!sb || !user) return;
    (async () => {
      const { data: p } = await sb.from("profiles").select("id,handle,name,area,sports,level,bio,looking_for,pbs").eq("user_id", user.id).single();
      if (!p) return;
      setRow(p as Row);
      const { data: m } = await sb.from("messages").select("*").order("created_at", { ascending: false }).limit(100);
      setMsgs((m ?? []) as Msg[]);
      const ids = [...new Set((m ?? []).flatMap((x: Msg) => [x.from_profile, x.to_profile]))];
      if (ids.length) {
        const { data: n } = await sb.rpc("names_for", { ids });
        setNames(Object.fromEntries((n ?? []).map((r: { id: string; name: string }) => [r.id, r.name])));
      }
    })();
  }, [user]);

  const demoProfileJson = JSON.stringify(demoState.profile ?? null);
  const initial: ProfileDraft | null = useMemo(() => {
    if (demo) return demoState.profile ?? blankDemo;
    if (!row) return null;
    return { handle: row.handle, name: row.name, area: row.area ?? "", sports: row.sports, level: row.level, bio: row.bio ?? "", lookingFor: row.looking_for ?? [], pbs: row.pbs ?? [] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo, row, demoProfileJson]);

  if (loading) return <p className="text-muted">Loading…</p>;
  if (!demo && !user)
    return (
      <div className="card max-w-md p-6">
        <p>Sign in to edit your profile and read your messages.</p>
        <Link href="/login?next=/me" className="btn-primary mt-3">Sign in</Link>
      </div>
    );
  if (!initial) return <p className="text-muted">Setting up your profile…</p>;

  const unread = msgs.filter((m) => row && m.to_profile === row.id && !m.read_at).length;

  return (
    <div className="flex flex-col gap-6">
      {demo && (
        <p className="rounded-xl bg-sand-100 p-3 text-sm">
          <b>Demo mode:</b> changes are saved in this browser only, until accounts go live.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="tablist" aria-label="My account" className="flex w-fit gap-1 rounded-full border border-black/10 bg-white p-1">
        {TABS.map((t) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} onClick={() => pick(t.id)}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold ${tab === t.id ? "bg-ink text-white" : "hover:bg-sand-100"}`}>
            {t.label}{t.id === "messages" && unread > 0 && <span className="ml-1.5 rounded-full bg-brand-dark px-1.5 text-xs text-white">{unread}</span>}
          </button>
        ))}
      </div>
      {!demo && <button className="btn-ghost" onClick={() => supabase()?.auth.signOut()}>Sign out</button>}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "profile" && <ProfileForm initial={initial} profileId={row?.id} publicHref={demo ? undefined : `/people/${initial.handle}`} />}

        {tab === "activity" && (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [mine.joined.length, "groups joined", "/groups"],
              [mine.rsvps.length, "sessions you're going to", "/sessions"],
              [mine.checkins.length, "sessions you showed up to", "/sessions"],
              [mine.races.length, "races you're going to", "/races"],
            ].map(([n, l, href]) => (
              <li key={l as string}>
                <Link href={href as string} className="card flex flex-col p-4 hover:shadow-md">
                  <span className="text-2xl font-extrabold">{n}</span>
                  <span className="text-sm text-muted">{l}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {tab === "messages" && (
          <section className="card max-w-2xl p-5">
            {demo ? (
              demoState.messages.length === 0 ? <p className="text-sm text-muted">No messages yet. Say hi to someone on the People or Races pages.</p> :
              demoState.messages.slice().reverse().map((m) => (
                <div key={m.at} className="border-t border-black/5 py-3 text-sm first:border-0">
                  To <Link className="font-semibold text-brand-dark" href={`/people/${m.to}`}>{m.to}</Link>: {m.text}
                </div>
              ))
            ) : msgs.length === 0 ? (
              <p className="text-sm text-muted">No messages yet. Say hi to someone on the People or Races pages.</p>
            ) : (
              msgs.map((m) => {
                const incoming = m.to_profile === row?.id;
                return (
                  <div key={m.id} className="border-t border-black/5 py-3 text-sm first:border-0">
                    <div className="text-xs text-muted">
                      {incoming ? `From ${names[m.from_profile] ?? "someone"}` : `To ${names[m.to_profile] ?? "someone"}`} · {new Date(m.created_at).toLocaleString("en-IN")}
                    </div>
                    <div>{m.body}</div>
                  </div>
                );
              })
            )}
          </section>
        )}
      </div>
    </div>
  );
}
