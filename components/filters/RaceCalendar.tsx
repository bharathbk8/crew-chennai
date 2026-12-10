"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Race, Sport } from "@/lib/types";
import { Avatar, SportChip, Tag } from "@/components/ui";
import { daysUntil, parseIso, prettyDate, sportColor, sportEmoji, sportLabel } from "@/lib/format";

export type RaceSummary = Race & { going: number; faces: string[]; topNeeds: [string, number][] };

const sports: Sport[] = ["run", "cycle", "swim", "tri"];
const dows = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function RaceCalendar({ races }: { races: RaceSummary[] }) {
  const [view, setView] = useState<"list" | "month">("list");
  const [sport, setSport] = useState<Sport | "all">("all");
  const [where, setWhere] = useState<"all" | "chennai" | "away">("all");
  const filtered = useMemo(
    () =>
      races
        .filter((r) => daysUntil(r.date) >= 0)
        .filter((r) => sport === "all" || r.sport === sport)
        .filter((r) => where === "all" || (where === "chennai" ? r.city === "Chennai" : r.city !== "Chennai")),
    [races, sport, where],
  );
  const months = useMemo(() => {
    const m: [string, RaceSummary[]][] = [];
    for (const r of filtered) {
      const k = r.date.slice(0, 7);
      const last = m[m.length - 1];
      if (last && last[0] === k) last[1].push(r);
      else m.push([k, [r]]);
    }
    return m;
  }, [filtered]);

  return (
    <>
      <div className="card mb-6 flex flex-wrap items-center gap-2 p-3">
        <div className="flex rounded-full border border-black/10 bg-white p-0.5 text-sm">
          {(["list", "month"] as const).map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`min-h-10 rounded-full px-4 py-1.5 ${view === v ? "bg-ink text-white" : ""}`}>
              {v === "list" ? "☰ List" : "📅 Calendar"}
            </button>
          ))}
        </div>
        <button aria-pressed={sport === "all"} onClick={() => setSport("all")} className={`chip border min-h-10 px-3.5 py-1.5 text-sm ${sport === "all" ? "bg-brand-dark text-white" : "border-black/10"}`}>All sports</button>
        {sports.map((s) => (
          <button key={s} aria-pressed={sport === s} onClick={() => setSport(s)} className={`chip border min-h-10 px-3.5 py-1.5 text-sm ${sport === s ? "bg-brand-dark text-white" : "border-black/10"}`}>
            {sportEmoji[s]} {sportLabel[s]}
          </button>
        ))}
        <select aria-label="Where" className="input ml-auto w-auto" value={where} onChange={(e) => setWhere(e.target.value as typeof where)}>
          <option value="all">Chennai and away</option>
          <option value="chennai">In Chennai</option>
          <option value="away">Travel races</option>
        </select>
      </div>

      {view === "list" ? (
        <div className="flex flex-col gap-10">
          {months.map(([k, list]) => (
            <section key={k}>
              <h2 className="mb-3 text-lg font-bold">{prettyDate(`${k}-01`, { month: "long", year: "numeric" })}</h2>
              <div className="grid gap-4 md:grid-cols-2">{list.map((r) => <RaceCard key={r.slug} r={r} />)}</div>
            </section>
          ))}
          {!months.length && <div className="card p-10 text-center text-muted">No races match.</div>}
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {months.map(([k, list]) => {
            const first = parseIso(`${k}-01`);
            const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
            const offset = (first.getDay() + 6) % 7;
            const cells = Array.from({ length: offset + daysIn }, (_, i) => (i < offset ? null : i - offset + 1));
            return (
              <section key={k} className="card p-4">
                <h2 className="mb-3 text-lg font-bold">{prettyDate(`${k}-01`, { month: "long", year: "numeric" })}</h2>
                <div className="grid grid-cols-7 gap-1 text-xs">
                  {dows.map((d) => <div key={d} className="px-1 pb-1 font-semibold text-muted">{d}</div>)}
                  {cells.map((d, i) => {
                    const iso = d ? `${k}-${String(d).padStart(2, "0")}` : "";
                    const on = list.filter((r) => r.date === iso);
                    return (
                      <div key={i} className={`min-h-20 rounded-lg p-1 ${d ? "bg-sand-50" : ""}`}>
                        {d && <div className="text-muted">{d}</div>}
                        {on.map((r) => (
                          <Link key={r.slug} href={`/races/${r.slug}`} className="mt-1 block truncate rounded px-1 py-0.5 font-semibold text-white" style={{ background: sportColor[r.sport] }} title={r.name}>
                            {sportEmoji[r.sport]} {r.name}
                          </Link>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

function RaceCard({ r }: { r: RaceSummary }) {
  return (
    <Link href={`/races/${r.slug}`} className="card flex gap-4 p-4 hover:shadow-md">
      <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl text-white" style={{ background: r.color }}>
        <div className="text-2xl font-extrabold leading-none">{prettyDate(r.date, { day: "numeric" })}</div>
        <div className="text-xs uppercase">{prettyDate(r.date, { month: "short" })}</div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold">{r.name}</span>
          <SportChip sport={r.sport} />
          {r.officialUrl ? <Tag tone="green">✓ Official</Tag> : <Tag>Sample event</Tag>}
        </div>
        <div className="text-sm text-muted">{r.city} · {r.distances.join(", ")} · in {daysUntil(r.date)} days</div>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex -space-x-2">{r.faces.map((n) => <Avatar key={n} name={n} size={26} />)}</div>
          <span className="text-xs text-muted">{r.going} from Chennai going</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {r.topNeeds.map(([n, c]) => <Tag key={n}>{c} want {n}</Tag>)}
        </div>
      </div>
    </Link>
  );
}
