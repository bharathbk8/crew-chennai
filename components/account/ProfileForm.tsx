"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { areas } from "@/lib/seed/areas";
import { levelLabel, sportEmoji, sportLabel } from "@/lib/format";
import { saveProfile, type ProfileDraft } from "@/lib/actions";
import { Avatar } from "@/components/ui";
import type { Sport } from "@/lib/types";

const SPORTS: Sport[] = ["run", "cycle", "swim", "tri"];
const LEVELS = ["beginner", "intermediate", "advanced"] as const;
const EVENTS = ["5K", "10K", "Half marathon", "Marathon", "50K trail", "100 km ride", "200 km brevet", "600 km brevet", "Sprint triathlon", "Olympic triathlon", "Ironman 70.3", "Ironman", "1.5 km open water"];

function validate(d: ProfileDraft) {
  const e: Partial<Record<keyof ProfileDraft, string>> = {};
  if (d.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[a-z0-9-]{3,40}$/.test(d.handle)) e.handle = "3 to 40 characters: lowercase letters, numbers and dashes only.";
  if (d.sports.length === 0) e.sports = "Pick at least one sport.";
  return e;
}

export function ProfileForm({ initial, profileId, publicHref }: { initial: ProfileDraft; profileId?: string; publicHref?: string }) {
  const [d, setD] = useState<ProfileDraft>(initial);
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({});
  const [status, setStatus] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [base, setBase] = useState<ProfileDraft>(initial);
  const dirty = JSON.stringify(d) !== JSON.stringify(base);
  useEffect(() => { setD(initial); setBase(initial); }, [initial]);

  const set = <K extends keyof ProfileDraft>(k: K, v: ProfileDraft[K]) => { setD({ ...d, [k]: v }); setStatus(null); };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const clean = { ...d, name: d.name.trim(), bio: d.bio.trim(), lookingFor: d.lookingFor.map((x) => x.trim()).filter(Boolean), pbs: d.pbs.filter((p) => p.event && p.time.trim()) };
    const e = validate(clean);
    setErrors(e);
    if (Object.keys(e).length) { setStatus({ tone: "err", text: "Please fix the highlighted fields." }); return; }
    setSaving(true);
    const r = await saveProfile(clean, profileId);
    setSaving(false);
    if (r.ok) { setD(clean); setBase(clean); }
    setStatus(r.ok ? { tone: "ok", text: r.demo ? "Saved in this browser (demo mode)." : "Profile saved." } : { tone: "err", text: r.error });
  };

  const err = (k: keyof ProfileDraft) => errors[k] && <p id={`${k}-err`} className="mt-1 text-sm font-medium text-red-700">{errors[k]}</p>;
  const label = "block text-sm font-semibold";
  const hint = "mt-0.5 block text-sm font-normal text-muted";

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-6">
        <fieldset className="card flex flex-col gap-4 p-5">
          <legend className="sr-only">Basics</legend>
          <h2 className="text-lg font-bold">Basics</h2>
          <div>
            <label htmlFor="pf-name" className={label}>Name</label>
            <input id="pf-name" className="input mt-1" autoComplete="name" value={d.name} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} onChange={(e) => set("name", e.target.value)} />
            {err("name")}
          </div>
          <div>
            <label htmlFor="pf-handle" className={label}>Username<span className={hint}>Your profile link: /people/{d.handle || "…"}</span></label>
            <input id="pf-handle" className="input mt-1" autoCapitalize="none" spellCheck={false} value={d.handle} aria-invalid={!!errors.handle} aria-describedby={errors.handle ? "handle-err" : undefined} onChange={(e) => set("handle", e.target.value.toLowerCase().replace(/\s+/g, "-"))} />
            {err("handle")}
          </div>
          <div>
            <label htmlFor="pf-area" className={label}>Area<span className={hint}>Used to suggest groups near you. Only the area shows, never your address.</span></label>
            <select id="pf-area" className="input mt-1" value={d.area} onChange={(e) => set("area", e.target.value)}>
              <option value="">Choose your area</option>
              {areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
            </select>
          </div>
        </fieldset>

        <fieldset className="card flex flex-col gap-4 p-5">
          <legend className="sr-only">Your sport</legend>
          <h2 className="text-lg font-bold">Your sport</h2>
          <div role="group" aria-labelledby="pf-sports-l" aria-describedby={errors.sports ? "sports-err" : undefined}>
            <span id="pf-sports-l" className={label}>Sports you do</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {SPORTS.map((s) => {
                const on = d.sports.includes(s);
                return (
                  <button key={s} type="button" aria-pressed={on} onClick={() => set("sports", on ? d.sports.filter((x) => x !== s) : [...d.sports, s])}
                    className={`chip min-h-11 border px-4 text-sm ${on ? "border-ink bg-ink text-white" : "border-black/15 bg-white"}`}>
                    {sportEmoji[s]} {sportLabel[s]}
                  </button>
                );
              })}
            </div>
            {err("sports")}
          </div>
          <div role="radiogroup" aria-labelledby="pf-level-l">
            <span id="pf-level-l" className={label}>Level</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {LEVELS.map((l) => (
                <label key={l} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border text-sm font-semibold ${d.level === l ? "border-ink bg-ink text-white" : "border-black/15 bg-white"}`}>
                  <input type="radio" name="level" value={l} checked={d.level === l} onChange={() => set("level", l)} className="sr-only" />
                  {levelLabel[l]}
                </label>
              ))}
            </div>
          </div>
          <div>
            <span className={label}>Best times<span className={hint}>Optional. Shown as "Race results" on your profile.</span></span>
            <ul className="mt-2 flex flex-col gap-2">
              {d.pbs.map((p, i) => (
                <li key={i} className="flex gap-2">
                  <select aria-label={`Event ${i + 1}`} className="input flex-1" value={p.event} onChange={(e) => set("pbs", d.pbs.map((x, j) => (j === i ? { ...x, event: e.target.value } : x)))}>
                    {[...new Set([p.event, ...EVENTS])].filter(Boolean).map((ev) => <option key={ev}>{ev}</option>)}
                  </select>
                  <input aria-label={`Time for event ${i + 1}`} className="input w-32" placeholder="e.g. 1:52:10" value={p.time} onChange={(e) => set("pbs", d.pbs.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))} />
                  <button type="button" className="btn-ghost px-3" aria-label={`Remove ${p.event}`} onClick={() => set("pbs", d.pbs.filter((_, j) => j !== i))}>✕</button>
                </li>
              ))}
            </ul>
            {d.pbs.length < 6 && <button type="button" className="btn-ghost mt-2" onClick={() => set("pbs", [...d.pbs, { event: "10K", time: "" }])}>+ Add a time</button>}
          </div>
        </fieldset>

        <fieldset className="card flex flex-col gap-4 p-5">
          <legend className="sr-only">About you</legend>
          <h2 className="text-lg font-bold">About you</h2>
          <div>
            <label htmlFor="pf-bio" className={label}>Short bio</label>
            <textarea id="pf-bio" className="input mt-1 min-h-28" maxLength={300} value={d.bio} aria-describedby="pf-bio-count" onChange={(e) => set("bio", e.target.value)} placeholder="How long you've been at it, what you're training for, what pace you like." />
            <p id="pf-bio-count" className="mt-1 text-right text-sm text-muted">{d.bio.length}/300</p>
          </div>
          <div>
            <label htmlFor="pf-looking" className={label}>Looking for<span className={hint}>One per line, e.g. "Sunday long-run partner" or "Room share for Goa 70.3".</span></label>
            <textarea id="pf-looking" className="input mt-1 min-h-24" value={d.lookingFor.join("\n")} onChange={(e) => set("lookingFor", e.target.value.split("\n").slice(0, 5))} />
          </div>
        </fieldset>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card flex flex-col items-center gap-2 p-5 text-center">
          <Avatar name={d.name || "?"} size={72} />
          <div className="text-lg font-bold">{d.name || "Your name"}</div>
          <div className="text-sm text-muted">@{d.handle || "username"}{d.area && ` · ${areas.find((a) => a.slug === d.area)?.name}`}</div>
          <div className="text-sm">{d.sports.map((s) => sportEmoji[s as Sport]).join(" ")} {levelLabel[d.level as (typeof LEVELS)[number]]}</div>
          {publicHref && <Link href={publicHref} className="text-sm font-semibold text-brand-dark underline">View public profile</Link>}
        </div>
        <button type="submit" className="btn-primary w-full py-3 text-base" disabled={saving || !dirty}>{saving ? "Saving…" : dirty ? "Save changes" : "All changes saved"}</button>
        <p role="status" aria-live="polite" className={`text-sm font-medium ${status?.tone === "err" ? "text-red-700" : "text-green-800"}`}>{status?.text}</p>
        <p className="text-sm text-muted">Your phone number and email are never shown on your profile.</p>
      </aside>
      {dirty && (
        <div className="fixed inset-x-0 bottom-16 z-[999] border-t border-black/10 bg-white p-3 md:bottom-0 lg:hidden">
          <button type="submit" className="btn-primary w-full py-3 text-base" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
        </div>
      )}
    </form>
  );
}
