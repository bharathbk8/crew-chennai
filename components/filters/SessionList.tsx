"use client";
import { useMemo, useState } from "react";
import type { Session, Sport, Level } from "@/lib/types";
import { SessionRow } from "@/components/SessionRow";
import { areas } from "@/lib/seed/areas";
import { prettyDate, sportEmoji, sportLabel } from "@/lib/format";

const sports: Sport[] = ["run", "cycle", "swim", "tri"];

export function SessionList({ sessions, today }: { sessions: Session[]; today: string }) {
  const [sport, setSport] = useState<Sport | "all">("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [zone, setZone] = useState("all");
  const [when, setWhen] = useState<"any" | "morning" | "evening">("any");
  const [women, setWomen] = useState(false);

  const filtered = useMemo(
    () =>
      sessions
        .filter((s) => sport === "all" || s.slot.sport === sport || (sport === "tri" && s.group.sports.includes("tri")))
        .filter((s) => level === "all" || s.slot.level === level)
        .filter((s) => zone === "all" || areas.find((a) => a.slug === s.group.meetingPoints[s.slot.meetingPoint]?.area)?.zone === zone)
        .filter((s) => when === "any" || (when === "morning" ? Number(s.slot.time.slice(0, 2)) < 12 : Number(s.slot.time.slice(0, 2)) >= 16))
        .filter((s) => !women || s.group.womenOnly || s.slot.womenOnly),
    [sessions, sport, level, zone, when, women],
  );
  const byDay = useMemo(() => {
    const m = new Map<string, Session[]>();
    for (const s of filtered) m.set(s.date, [...(m.get(s.date) ?? []), s]);
    return [...m.entries()];
  }, [filtered]);

  return (
    <>
      <div className="card mb-6 flex flex-wrap items-center gap-2 p-3">
        <select className="input w-auto" value={sport} onChange={(e) => setSport(e.target.value as Sport | "all")}>
          <option value="all">All sports</option>
          {sports.map((s) => <option key={s} value={s}>{sportEmoji[s]} {sportLabel[s]}</option>)}
        </select>
        <select className="input w-auto" value={level} onChange={(e) => setLevel(e.target.value as Level | "all")}>
          <option value="all">Any level</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select className="input w-auto" value={zone} onChange={(e) => setZone(e.target.value)}>
          <option value="all">All areas</option>
          {["Central", "South", "West", "North", "ECR & OMR"].map((z) => <option key={z}>{z}</option>)}
        </select>
        <select className="input w-auto" value={when} onChange={(e) => setWhen(e.target.value as "any")}>
          <option value="any">Any time</option>
          <option value="morning">Mornings</option>
          <option value="evening">Evenings</option>
        </select>
        <label className="flex items-center gap-2 px-2 text-sm"><input type="checkbox" checked={women} onChange={(e) => setWomen(e.target.checked)} /> Women only</label>
        <span className="ml-auto text-sm text-muted">{filtered.length} sessions</span>
      </div>
      <div className="flex flex-col gap-8">
        {byDay.map(([date, list]) => (
          <section key={date}>
            <h2 className="sticky top-16 z-10 mb-3 bg-sand-50/95 py-2 text-lg font-bold backdrop-blur">
              {date === today ? "Today" : prettyDate(date, { weekday: "long" })}{" "}
              <span className="font-normal text-muted">{prettyDate(date, { day: "numeric", month: "long" })} · {list.length}</span>
            </h2>
            <div className="flex flex-col gap-3">{list.map((s) => <SessionRow key={s.id} s={s} />)}</div>
          </section>
        ))}
        {!byDay.length && <div className="card p-10 text-center text-muted">No sessions match these filters this week.</div>}
      </div>
    </>
  );
}
