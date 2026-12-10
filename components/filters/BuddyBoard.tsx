"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Profile, RaceEntry, RaceNeed } from "@/lib/types";
import { Avatar, LevelChip } from "@/components/ui";
import { SayHiButton } from "@/components/actions/SayHiButton";
import { areaBySlug } from "@/lib/seed/areas";

const needs: RaceNeed[] = ["training partner", "travel", "room share", "bike transport", "pacer", "carpool"];
const icon: Record<RaceNeed, string> = { "training partner": "🤝", travel: "🚆", "room share": "🛏️", "bike transport": "🚚", pacer: "⏱️", carpool: "🚗" };

export function BuddyBoard({ entries, profiles, distances }: { entries: RaceEntry[]; profiles: Record<string, Profile>; distances: string[] }) {
  const [need, setNeed] = useState<RaceNeed | "all">("all");
  const [mode, setMode] = useState<"looking" | "offering">("looking");
  const [dist, setDist] = useState("all");
  const list = useMemo(
    () =>
      entries
        .filter((e) => profiles[e.handle])
        .filter((e) => dist === "all" || e.distance === dist)
        .filter((e) => need === "all" || (mode === "looking" ? e.needs : e.offering).includes(need)),
    [entries, profiles, need, mode, dist],
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex rounded-full border border-black/10 bg-white p-0.5 text-sm">
          {(["looking", "offering"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`rounded-full px-3 py-1 ${mode === m ? "bg-ink text-white" : ""}`}>
              {m === "looking" ? "Looking for" : "Offering"}
            </button>
          ))}
        </div>
        <button onClick={() => setNeed("all")} className={`chip border min-h-10 px-3.5 py-1.5 text-sm ${need === "all" ? "bg-brand-dark text-white" : "border-black/10"}`}>Anything</button>
        {needs.map((n) => {
          const c = entries.filter((e) => (mode === "looking" ? e.needs : e.offering).includes(n)).length;
          return (
            <button key={n} onClick={() => setNeed(n)} className={`chip border min-h-10 px-3.5 py-1.5 text-sm ${need === n ? "bg-brand-dark text-white" : "border-black/10"}`}>
              {icon[n]} {n} <span className="opacity-60">{c}</span>
            </button>
          );
        })}
        {distances.length > 1 && (
          <select className="input ml-auto w-auto" value={dist} onChange={(e) => setDist(e.target.value)}>
            <option value="all">All distances</option>
            {distances.map((d) => <option key={d}>{d}</option>)}
          </select>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((e) => {
          const p = profiles[e.handle];
          return (
            <div key={e.handle + e.distance} className="card flex flex-col gap-3 p-4">
              <div className="flex items-start gap-3">
                <Avatar name={p.name} />
                <div className="min-w-0 flex-1">
                  <Link href={`/people/${p.handle}`} className="font-semibold hover:text-brand-dark">
                    {p.name} {p.verified && <span className="text-sea">✓</span>}
                  </Link>
                  <div className="text-xs text-muted">{areaBySlug[p.area]?.name} · {e.distance}{e.goal && ` · goal: ${e.goal}`}</div>
                </div>
                <LevelChip level={p.level} />
              </div>
              <p className="text-sm">{e.note}</p>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {e.needs.map((n) => <span key={n} className="chip bg-brand/10 text-brand-dark">{icon[n]} needs {n}</span>)}
                {e.offering.map((n) => <span key={n} className="chip bg-sea/10 text-sea">{icon[n]} offers {n}</span>)}
              </div>
              <div className="mt-auto flex justify-end">
                <SayHiButton handle={p.handle} firstName={p.name.split(" ")[0]} className="btn-ghost" />
              </div>
            </div>
          );
        })}
        {!list.length && <div className="card col-span-full p-8 text-center text-muted">Nobody here yet. Be the first to post!</div>}
      </div>
    </div>
  );
}
