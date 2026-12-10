import Link from "next/link";
import { notFound } from "next/navigation";
import { getProfiles, getRace, getRaceEntries, getRaces } from "@/lib/data";
import { SportChip, Stat } from "@/components/ui";
import { BuddyBoard } from "@/components/filters/BuddyBoard";
import { RaceGoingButton } from "@/components/actions/RaceGoingButton";
import { AddToCalendar } from "@/components/actions/AddToCalendar";
import { daysUntil, prettyDate } from "@/lib/format";

export const revalidate = 900;
export async function generateStaticParams() {
  return (await getRaces()).map((r) => ({ slug: r.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const r = await getRace((await params).slug);
  return { title: r ? `${r.name}: who's going` : "Race" };
}

export default async function RacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const race = await getRace(slug);
  if (!race) notFound();
  const [entries, profiles] = await Promise.all([getRaceEntries(), getProfiles()]);
  const going = entries.filter((e) => e.race === race.slug);
  const byHandle = Object.fromEntries(profiles.map((p) => [p.handle, p]));
  const d = daysUntil(race.date);
  const count = (n: string) => going.filter((e) => e.needs.includes(n as never)).length;
  return (
    <div className="flex flex-col gap-8">
      <Link href="/races" className="text-sm text-muted hover:text-ink">← All races</Link>
      <section className="card overflow-hidden">
        <div className="p-6 text-white" style={{ background: `linear-gradient(120deg, ${race.color}, #1d1b19)` }}>
          <SportChip sport={race.sport} />
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{race.name}</h1>
          <p className="mt-1 text-white/80">
            {prettyDate(race.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · {race.location}, {race.city}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {race.distances.map((x) => <span key={x} className="chip bg-white/15 text-white">{x}</span>)}
          </div>
        </div>
        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat value={d >= 0 ? d : "Done"} label={d >= 0 ? "days to go" : "race over"} />
            <Stat value={going.length} label="from Chennai going" />
            <Stat value={count("room share")} label="want a room share" />
            <Stat value={count("training partner")} label="want a training partner" />
          </div>
          <div className="flex flex-wrap gap-2">
            <RaceGoingButton race={race.slug} raceName={race.name} distances={race.distances} />
            <AddToCalendar title={race.name} date={race.date} location={`${race.location}, ${race.city}`} url={race.officialUrl} />
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <section>
          <h2 className="mb-3 text-xl font-bold">Who's going</h2>
          <BuddyBoard entries={going} profiles={byHandle} distances={race.distances} />
        </section>
        <aside className="flex flex-col gap-4">
          <div className="card p-4 text-sm">
            <h3 className="mb-1 font-bold">About the race</h3>
            <p className="text-muted">{race.description}</p>
          </div>
          <div className="card p-4 text-sm">
            <h3 className="mb-1 font-bold">Getting there from Chennai</h3>
            <p className="text-muted">{race.travelFromChennai}</p>
          </div>
          <div className="card p-4 text-sm">
            <h3 className="mb-1 font-bold">Registration</h3>
            <p className="text-muted">{race.registrationNote} Always register on the organiser's official site.</p>
            {race.officialUrl ? (
              <a href={race.officialUrl} target="_blank" rel="noreferrer" className="btn-primary mt-3">
                {race.registrationOpen === false ? "Official site" : "Register on official site"} ↗
              </a>
            ) : (
              <p className="mt-2 text-xs text-muted">Sample event: no official link yet.</p>
            )}
            {race.verifiedOn && <p className="mt-2 text-xs text-muted">Date checked on {race.verifiedOn}.</p>}
          </div>
          <div className="card border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            Sharing a room or a car? Meet at a group session first, keep payments to official bookings, and tell a friend your plans.
          </div>
        </aside>
      </div>
    </div>
  );
}
