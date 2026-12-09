import Link from "next/link";
import { getGroups, getProfiles, getRaceEntries, getRaces, getRoutes, getSessions } from "@/lib/data";
import { config } from "@/lib/config";
import { GroupCard } from "@/components/GroupCard";
import { SessionRow } from "@/components/SessionRow";
import { GroupMap } from "@/components/map/GroupMap";
import { SectionHeader, Stat, SportChip, Avatar } from "@/components/ui";
import { daysUntil, prettyDate, sportEmoji } from "@/lib/format";

export const revalidate = 900;

export default async function Home() {
  const [groups, profiles, races, entries, routes] = await Promise.all([getGroups(), getProfiles(), getRaces(), getRaceEntries(), getRoutes()]);
  const sessions = await getSessions(7, groups);
  const upcomingRaces = races.filter((r) => daysUntil(r.date) >= 0).slice(0, 4);
  const featured = [...groups].sort((a, b) => Number(b.beginnerFriendly) - Number(a.beginnerFriendly) || b.members - a.members).slice(0, 6);
  const totalMembers = groups.reduce((n, g) => n + g.members, 0);
  const byHandle = Object.fromEntries(profiles.map((p) => [p.handle, p]));

  return (
    <div className="flex flex-col gap-16">
      {/* Hero */}
      <section className="grid items-center gap-10 pt-4 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <span className="chip bg-brand/10 text-brand">Free forever · Chennai</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Find your people.<br />
            <span className="text-brand">Run, ride, swim</span> together.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Every endurance group in Chennai in one place. See who's meeting this week near you, join an open session, and find a buddy for your next race.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/sessions" className="btn-primary px-6 py-3 text-base">See this week's sessions</Link>
            <Link href="/start" className="btn-ghost px-6 py-3 text-base">I'm new to this</Link>
          </div>
          <div className="mt-10 grid max-w-lg grid-cols-4 gap-4">
            <Stat value={groups.length} label="groups" />
            <Stat value={totalMembers.toLocaleString("en-IN")} label="members" />
            <Stat value={sessions.length} label="sessions this week" />
            <Stat value={entries.length} label="race buddy posts" />
          </div>
        </div>
        <div className="card overflow-hidden p-2">
          <GroupMap groups={groups} height={420} showFilters={false} />
        </div>
      </section>

      {/* Sessions */}
      <section>
        <SectionHeader title="Happening next" sub="Open sessions anyone can turn up to. Free, no sign-up needed to look." href="/sessions" linkText="All sessions this week" />
        <div className="flex flex-col gap-3">
          {sessions.slice(0, 6).map((s) => (
            <SessionRow key={s.id} s={s} showDate={prettyDate(s.date)} />
          ))}
        </div>
      </section>

      {/* Groups */}
      <section>
        <SectionHeader title="Groups to try" sub="Beginner-friendly first. Filter by sport, area, level and women-only." href="/groups" linkText={`All ${groups.length} groups`} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((g) => <GroupCard key={g.slug} group={g} />)}
        </div>
      </section>

      {/* Races */}
      <section>
        <SectionHeader title="Who's going?" sub="Find training partners, share rooms, split a bike truck." href="/races" linkText="All races" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {upcomingRaces.map((r) => {
            const going = entries.filter((e) => e.race === r.slug);
            return (
              <Link key={r.slug} href={`/races/${r.slug}`} className="card flex flex-col gap-3 p-4 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <SportChip sport={r.sport} />
                  <span className="text-xs font-semibold text-brand">in {daysUntil(r.date)} days</span>
                </div>
                <div>
                  <div className="font-bold leading-tight">{r.name}</div>
                  <div className="text-sm text-muted">{prettyDate(r.date, { day: "numeric", month: "short", year: "numeric" })} · {r.city}</div>
                </div>
                <div className="mt-auto flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {going.slice(0, 5).map((e) => byHandle[e.handle] && <Avatar key={e.handle} name={byHandle[e.handle].name} size={28} />)}
                  </div>
                  <span className="text-xs text-muted">{going.length} going</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Routes + safety */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <SectionHeader title="Popular routes" href="/routes" />
          <ul className="divide-y divide-black/5">
            {routes.slice(0, 5).map((r) => (
              <li key={r.slug} className="flex items-center justify-between py-2.5 text-sm">
                <span>{sportEmoji[r.sport]} {r.name}</span>
                <span className="text-muted">{r.distanceKm} km</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card bg-ink p-6 text-white">
          <h2 className="text-2xl font-bold">Safe by default</h2>
          <ul className="mt-4 flex flex-col gap-3 text-sm text-white/85">
            <li>📍 Every session meets at a public, well-known landmark.</li>
            <li>👩 Women-only groups, verified by their own coordinators.</li>
            <li>🔒 Your phone number is never shown. Messages stay in the app.</li>
            <li>⚑ Report any profile or group in two taps. Reviewed within 24 hours.</li>
            <li>👀 Browse everything without an account. Sign in only to join or message.</li>
          </ul>
          <Link href="/safety" className="mt-5 inline-block text-sm font-semibold text-orange-300 hover:underline">Read our safety guide →</Link>
        </div>
      </section>

      <section className="card flex flex-col items-center gap-3 p-10 text-center">
        <h2 className="text-2xl font-bold">Run a group? List it here for free.</h2>
        <p className="max-w-xl text-muted">Add your meeting points and weekly schedule once. Your sessions show up on the map and in "This week" automatically.</p>
        <Link href="/groups/new" className="btn-primary mt-2">Add your group</Link>
        <p className="text-xs text-muted">{config.groupCreation === "approval" ? "New groups are checked by a volunteer moderator before going live." : ""}</p>
      </section>
    </div>
  );
}
