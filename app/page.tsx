import Link from "next/link";
import { getGroups, getRaces, getSessions } from "@/lib/data";
import { SessionRow } from "@/components/SessionRow";
import { SectionHeader } from "@/components/ui";
import { daysUntil, prettyDate } from "@/lib/format";
import { primary, sectionGroups } from "@/lib/sections";

export const revalidate = 900;

const taskCopy: Record<string, { title: string; cta: string }> = {
  "/groups": { title: "Find a group near me", cta: "Browse groups" },
  "/sessions": { title: "Join a session this week", cta: "See sessions" },
  "/races": { title: "Races and race buddies", cta: "See races" },
  "/beginners": { title: "New? Start here", cta: "Get started" },
};

export default async function Home() {
  const groups = await getGroups();
  const [sessions, races] = await Promise.all([getSessions(7, groups), getRaces()]);
  const nextRace = races.find((r) => daysUntil(r.date) >= 0);
  const primaryHrefs = new Set([...primary.map((p) => p.href)]);
  const others = sectionGroups.flatMap((g) => g.items).filter((i) => !primaryHrefs.has(i.href));

  return (
    <div className="flex flex-col gap-12">
      <section className="pt-2">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Run, ride and swim <span className="text-brand-dark">with people in Chennai.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          {groups.length} free groups, {sessions.length} open sessions this week. Browse without signing up.
        </p>
      </section>

      <section aria-label="What do you want to do?">
        <h2 className="sr-only">What do you want to do?</h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {primary.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="card group flex h-full min-h-28 flex-col gap-2 p-4 sm:min-h-36 sm:p-5 hover:border-brand/50 hover:shadow-md">
                <span aria-hidden className="text-3xl">{p.emoji}</span>
                <span className="text-base font-bold leading-tight sm:text-lg">{taskCopy[p.href].title}</span>
                <span className="hidden text-sm text-muted sm:block">{p.text}</span>
                <span className="mt-auto hidden pt-2 text-sm font-semibold sm:block text-brand-dark group-hover:underline">{taskCopy[p.href].cta} →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionHeader title="Happening next" href="/sessions" linkText="All sessions this week" />
        <div className="flex flex-col gap-3">
          {sessions.slice(0, 3).map((s) => <SessionRow key={s.id} s={s} showDate={prettyDate(s.date)} />)}
        </div>
      </section>

      {nextRace && (
        <Link href={`/races/${nextRace.slug}`} className="card flex flex-wrap items-center gap-x-4 gap-y-1 p-5 hover:shadow-md">
          <span aria-hidden className="text-2xl">🏁</span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-brand-dark">Next race · in {daysUntil(nextRace.date)} days</span>
            <span className="block font-bold">{nextRace.name}</span>
            <span className="block text-sm text-muted">{prettyDate(nextRace.date, { day: "numeric", month: "short", year: "numeric" })} · {nextRace.city}</span>
          </span>
          <span className="text-sm font-semibold text-brand-dark">See who's going →</span>
        </Link>
      )}

      <section>
        <h2 className="mb-3 text-xl font-bold">Also here</h2>
        <ul className="flex flex-wrap gap-2">
          {others.map((o) => (
            <li key={o.href}>
              <Link href={o.href} className="flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white px-4 text-sm font-semibold hover:bg-sand-100">
                <span aria-hidden>{o.emoji}</span>{o.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="rounded-2xl bg-ink p-5 text-sm text-white">
        🛡️ Every session meets at a public landmark, your number is never shown, and you can report anyone in two taps.{" "}
        <Link href="/safety" className="font-semibold text-orange-200 underline">How we keep it safe</Link>
      </p>
    </div>
  );
}
