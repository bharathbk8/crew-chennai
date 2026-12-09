"use client";
import { useMemo, useState } from "react";
import type { Group, Sport } from "@/lib/types";
import { areas } from "@/lib/seed/areas";
import { GroupCard } from "@/components/GroupCard";
import { sportEmoji, sportLabel } from "@/lib/format";

const sports: Sport[] = ["run", "cycle", "swim", "tri"];
type SortKey = "members" | "newest" | "name";

export function GroupDirectory({ groups, initial }: { groups: Group[]; initial: { sport?: string; area?: string; beginner?: string; women?: string } }) {
  const params = { get: (k: keyof typeof initial) => initial[k] ?? null };
  const [q, setQ] = useState("");
  const [sport, setSport] = useState<Sport | "all">((params.get("sport") as Sport) ?? "all");
  const [area, setArea] = useState(params.get("area") ?? "all");
  const [beginner, setBeginner] = useState(params.get("beginner") === "1");
  const [women, setWomen] = useState(params.get("women") === "1");
  const [evening, setEvening] = useState(false);
  const [weekend, setWeekend] = useState(false);
  const [free, setFree] = useState(false);
  const [sort, setSort] = useState<SortKey>("members");

  const list = useMemo(() => {
    const ql = q.toLowerCase();
    return groups
      .filter((g) => !ql || [g.name, g.tagline, g.description].some((t) => t.toLowerCase().includes(ql)))
      .filter((g) => sport === "all" || g.sports.includes(sport))
      .filter((g) => area === "all" || g.area === area || g.meetingPoints.some((m) => m.area === area))
      .filter((g) => !beginner || g.beginnerFriendly)
      .filter((g) => !women || g.womenOnly)
      .filter((g) => !evening || g.schedule.some((s) => Number(s.time.slice(0, 2)) >= 16))
      .filter((g) => !weekend || g.schedule.some((s) => s.day === 0 || s.day === 6))
      .filter((g) => !free || g.free)
      .sort((a, b) => (sort === "members" ? b.members - a.members : sort === "newest" ? b.founded - a.founded : a.name.localeCompare(b.name)));
  }, [groups, q, sport, area, beginner, women, evening, weekend, free, sort]);

  const reset = () => { setQ(""); setSport("all"); setArea("all"); setBeginner(false); setWomen(false); setEvening(false); setWeekend(false); setFree(false); };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="card flex h-fit flex-col gap-4 p-4 lg:sticky lg:top-20">
        <input className="input" placeholder="Search groups…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div>
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Sport</div>
          <div className="flex flex-wrap gap-1.5">
            <button className={`chip border px-3 py-1 ${sport === "all" ? "bg-ink text-white" : "border-black/10"}`} onClick={() => setSport("all")}>All</button>
            {sports.map((s) => (
              <button key={s} className={`chip border px-3 py-1 ${sport === s ? "bg-ink text-white" : "border-black/10"}`} onClick={() => setSport(s)}>
                {sportEmoji[s]} {sportLabel[s]}
              </button>
            ))}
          </div>
        </div>
        <label className="text-sm">
          <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Area</div>
          <select className="input" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="all">All of Chennai</option>
            {areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
          </select>
        </label>
        <div className="flex flex-col gap-2 text-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted">Good for</div>
          <label className="flex gap-2"><input type="checkbox" checked={beginner} onChange={(e) => setBeginner(e.target.checked)} /> Beginner-friendly</label>
          <label className="flex gap-2"><input type="checkbox" checked={women} onChange={(e) => setWomen(e.target.checked)} /> Women only</label>
          <label className="flex gap-2"><input type="checkbox" checked={evening} onChange={(e) => setEvening(e.target.checked)} /> Has evening sessions</label>
          <label className="flex gap-2"><input type="checkbox" checked={weekend} onChange={(e) => setWeekend(e.target.checked)} /> Meets on weekends</label>
          <label className="flex gap-2"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} /> Completely free</label>
        </div>
        <button className="text-left text-xs text-brand underline" onClick={reset}>Clear filters</button>
      </aside>
      <div>
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="text-muted">{list.length} of {groups.length} groups</span>
          <select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="members">Most members</option>
            <option value="newest">Newest</option>
            <option value="name">A–Z</option>
          </select>
        </div>
        {list.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((g) => <GroupCard key={g.slug} group={g} />)}
          </div>
        ) : (
          <div className="card p-10 text-center text-muted">
            No groups match. <button className="text-brand underline" onClick={reset}>Clear filters</button> or <a className="text-brand underline" href="/groups/new">start one</a>.
          </div>
        )}
      </div>
    </div>
  );
}
