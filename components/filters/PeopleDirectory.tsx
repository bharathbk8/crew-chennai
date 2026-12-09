"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Profile, Sport, Level } from "@/lib/types";
import { Avatar, SportChip, LevelChip } from "@/components/ui";
import { areas, areaBySlug } from "@/lib/seed/areas";
import { sportEmoji, sportLabel } from "@/lib/format";

export function PeopleDirectory({ people }: { people: Profile[] }) {
  const [q, setQ] = useState("");
  const [sport, setSport] = useState<Sport | "all">("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [area, setArea] = useState("all");
  const list = useMemo(() => {
    const ql = q.toLowerCase();
    return people
      .filter((p) => !ql || (p.name + p.bio + p.lookingFor.join(" ")).toLowerCase().includes(ql))
      .filter((p) => sport === "all" || p.sports.includes(sport))
      .filter((p) => level === "all" || p.level === level)
      .filter((p) => area === "all" || p.area === area);
  }, [people, q, sport, level, area]);
  return (
    <>
      <div className="card mb-6 flex flex-wrap gap-2 p-3">
        <input className="input max-w-xs" placeholder="Search names, bios, 'room share'…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input w-auto" value={sport} onChange={(e) => setSport(e.target.value as Sport)}>
          <option value="all">All sports</option>
          {(["run", "cycle", "swim", "tri"] as Sport[]).map((s) => <option key={s} value={s}>{sportEmoji[s]} {sportLabel[s]}</option>)}
        </select>
        <select className="input w-auto" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
          <option value="all">Any level</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
        </select>
        <select className="input w-auto" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="all">All areas</option>
          {areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
        </select>
        <span className="ml-auto self-center text-sm text-muted">{list.length} people</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <Link key={p.handle} href={`/people/${p.handle}`} className="card flex flex-col gap-2 p-4 hover:shadow-md">
            <div className="flex items-center gap-3">
              <Avatar name={p.name} size={44} />
              <div className="min-w-0">
                <div className="truncate font-semibold">{p.name} {p.verified && <span className="text-sea">✓</span>}</div>
                <div className="text-xs text-muted">{areaBySlug[p.area]?.name}</div>
              </div>
            </div>
            <p className="line-clamp-2 text-sm text-muted">{p.bio}</p>
            <div className="flex flex-wrap gap-1">
              {p.sports.map((s) => <SportChip key={s} sport={s} />)}
              <LevelChip level={p.level} />
            </div>
            {p.lookingFor[0] && <div className="text-xs">🔎 {p.lookingFor[0]}</div>}
          </Link>
        ))}
      </div>
    </>
  );
}
