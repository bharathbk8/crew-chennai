import Link from "next/link";
import { getProfiles, getRaceEntries, getRaces } from "@/lib/data";
import { PageHeader, SportChip, Avatar, Tag } from "@/components/ui";
import { daysUntil, prettyDate } from "@/lib/format";
import type { RaceNeed } from "@/lib/types";

export const metadata = { title: "Race buddies" };
export const revalidate = 900;

const needIcon: Record<RaceNeed, string> = { "training partner": "🤝", travel: "🚆", "room share": "🛏️", "bike transport": "🚚", pacer: "⏱️", carpool: "🚗" };

export default async function RacesPage() {
  const [races, entries, profiles] = await Promise.all([getRaces(), getRaceEntries(), getProfiles()]);
  const byHandle = Object.fromEntries(profiles.map((p) => [p.handle, p]));
  const upcoming = races.filter((r) => daysUntil(r.date) >= 0);
  const months = new Map<string, typeof upcoming>();
  for (const r of upcoming) {
    const k = prettyDate(r.date, { month: "long", year: "numeric" });
    months.set(k, [...(months.get(k) ?? []), r]);
  }
  return (
    <>
      <PageHeader title="Race buddies" sub="See who from Chennai is going, and what they're looking for: a training partner, travel, a room share or space on a bike truck." />
      <div className="flex flex-col gap-10">
        {[...months.entries()].map(([month, list]) => (
          <section key={month}>
            <h2 className="mb-3 text-lg font-bold">{month}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {list.map((r) => {
                const going = entries.filter((e) => e.race === r.slug);
                const needCounts = going.flatMap((e) => e.needs).reduce<Record<string, number>>((m, n) => ({ ...m, [n]: (m[n] ?? 0) + 1 }), {});
                return (
                  <Link key={r.slug} href={`/races/${r.slug}`} className="card flex gap-4 p-4 hover:shadow-md">
                    <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl text-white" style={{ background: r.color }}>
                      <div className="text-2xl font-extrabold leading-none">{prettyDate(r.date, { day: "numeric" })}</div>
                      <div className="text-xs uppercase">{prettyDate(r.date, { month: "short" })}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{r.name}</span>
                        <SportChip sport={r.sport} />
                      </div>
                      <div className="text-sm text-muted">{r.city} · {r.distances.join(", ")} · in {daysUntil(r.date)} days</div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {going.slice(0, 6).map((e) => byHandle[e.handle] && <Avatar key={e.handle} name={byHandle[e.handle].name} size={26} />)}
                        </div>
                        <span className="text-xs text-muted">{going.length} going</span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {Object.entries(needCounts).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, c]) => (
                          <Tag key={n}>{needIcon[n as RaceNeed]} {c} want {n}</Tag>
                        ))}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
