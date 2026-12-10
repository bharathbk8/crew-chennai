"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { BuddyPost, Day, Profile, Sport } from "@/lib/types";
import { Avatar, SportChip, Tag, LevelChip } from "@/components/ui";
import { SayHiButton } from "@/components/actions/SayHiButton";
import { Modal } from "@/components/actions/Modal";
import { handleResult } from "@/components/actions/handle";
import { postBuddy } from "@/lib/actions";
import { areas, areaBySlug } from "@/lib/seed/areas";
import { dayLabel, time12 } from "@/lib/format";

const zones = ["Central", "South", "West", "North", "ECR & OMR"];
const allDays: Day[] = [1, 2, 3, 4, 5, 6, 0];

export function BuddyFinder({ posts, profiles }: { posts: BuddyPost[]; profiles: Record<string, Profile> }) {
  const [zone, setZone] = useState("all");
  const [when, setWhen] = useState<"any" | "early" | "late">("any");
  const [sport, setSport] = useState<Sport | "all">("all");
  const [womenPref, setWomenPref] = useState(false);
  const list = useMemo(
    () =>
      posts
        .filter((p) => profiles[p.handle])
        .filter((p) => zone === "all" || areaBySlug[p.area]?.zone === zone)
        .filter((p) => when === "any" || (when === "early" ? Number(p.time.slice(0, 2)) < 12 : Number(p.time.slice(0, 2)) >= 12))
        .filter((p) => sport === "all" || p.sport === sport)
        .filter((p) => !womenPref || p.wantsWoman),
    [posts, profiles, zone, when, sport, womenPref],
  );
  return (
    <>
      <div className="card mb-6 flex flex-wrap items-center gap-2 p-3 text-sm">
        <select aria-label="Part of the city" className="input w-auto" value={zone} onChange={(e) => setZone(e.target.value)}>
          <option value="all">All areas</option>
          {zones.map((z) => <option key={z}>{z}</option>)}
        </select>
        <select aria-label="Time of day" className="input w-auto" value={when} onChange={(e) => setWhen(e.target.value as typeof when)}>
          <option value="any">Early or late</option><option value="early">🌅 Before sunrise</option><option value="late">🌙 After dark</option>
        </select>
        <select aria-label="Sport" className="input w-auto" value={sport} onChange={(e) => setSport(e.target.value as typeof sport)}>
          <option value="all">Run or ride</option><option value="run">🏃 Run</option><option value="cycle">🚴 Ride</option>
        </select>
        <label className="flex items-center gap-2 px-2"><input type="checkbox" checked={womenPref} onChange={(e) => setWomenPref(e.target.checked)} /> Women looking for women</label>
        <span className="ml-auto text-muted">{list.length} looking</span>
        <PostSlot />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((b) => {
          const p = profiles[b.handle];
          return (
            <article key={b.id} className="card flex flex-col gap-2 p-4">
              <div className="flex items-start gap-3">
                <Avatar name={p.name} />
                <div className="min-w-0 flex-1">
                  <Link href={`/people/${p.handle}`} className="font-semibold hover:text-brand-dark">{p.name} {p.verified && <span className="text-sea">✓</span>}</Link>
                  <div className="text-xs text-muted">📍 {areaBySlug[b.area]?.name}</div>
                </div>
                <LevelChip level={p.level} />
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-sm">
                <SportChip sport={b.sport} />
                <Tag>{Number(b.time.slice(0, 2)) < 12 ? "🌅" : "🌙"} {time12(b.time)}</Tag>
                <Tag>{b.days.map((d) => dayLabel[d].slice(0, 3)).join(" · ")}</Tag>
                <Tag>{b.distance} · {b.pace}</Tag>
                {b.wantsWoman && <Tag tone="pink">Prefers a woman buddy</Tag>}
              </div>
              <p className="text-sm">{b.note}</p>
              <div className="mt-auto flex justify-end"><SayHiButton handle={p.handle} firstName={p.name.split(" ")[0]} className="btn-ghost" /></div>
            </article>
          );
        })}
      </div>
    </>
  );
}

function PostSlot() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [sport, setSport] = useState<Sport>("run");
  const [area, setArea] = useState(areas[0].slug);
  const [days, setDays] = useState<Day[]>([2, 4]);
  const [time, setTime] = useState("05:00");
  const [pace, setPace] = useState("");
  const [distance, setDistance] = useState("");
  const [note, setNote] = useState("");
  const [wantsWoman, setWantsWoman] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button className="btn-primary" onClick={() => setOpen(true)}>+ Find me a buddy</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Find a buddy for the dark hours">
        <div className="flex flex-col gap-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <select aria-label="Sport" className="input" value={sport} onChange={(e) => setSport(e.target.value as Sport)}><option value="run">🏃 Run</option><option value="cycle">🚴 Ride</option></select>
            <select aria-label="Starting area" className="input" value={area} onChange={(e) => setArea(e.target.value)}>{areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select>
            <input aria-label="Start time" className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            <input aria-label="Pace" className="input" placeholder="Pace, e.g. 6:30 /km" value={pace} onChange={(e) => setPace(e.target.value)} />
            <input aria-label="Distance" className="input col-span-2" placeholder="Distance, e.g. 8 km" value={distance} onChange={(e) => setDistance(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allDays.map((d) => (
              <button key={d} type="button" aria-pressed={days.includes(d)} onClick={() => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])} className={`chip border min-h-10 px-3.5 py-1.5 text-sm ${days.includes(d) ? "bg-ink text-white" : "border-black/10"}`}>{dayLabel[d].slice(0, 3)}</button>
            ))}
          </div>
          <textarea className="input min-h-16" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Route you like, anything a buddy should know" />
          <label className="flex gap-2"><input type="checkbox" checked={wantsWoman} onChange={(e) => setWantsWoman(e.target.checked)} /> I'd prefer a woman buddy</label>
          <p className="text-xs text-muted">Meet for the first time at a busy, lit landmark. Use "Share with a friend" so someone knows where you are.</p>
          <button className="btn-primary self-end" disabled={busy || !days.length} onClick={async () => {
            setBusy(true);
            if (handleResult(await postBuddy({ sport, area, days, time, pace, distance, note, wants_woman: wantsWoman }), "Posted! People nearby can say hi.", router)) setOpen(false);
            setBusy(false);
          }}>Post</button>
        </div>
      </Modal>
    </>
  );
}
