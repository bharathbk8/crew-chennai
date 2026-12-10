import Link from "next/link";
import { getCheckins, getGroups, getProfiles, getRaceEntries, getRaces, getRoutes, getSessions } from "@/lib/data";
import { groupActivity } from "@/lib/checkins";
import { config } from "@/lib/config";
import { GroupCard } from "@/components/GroupCard";
import { SessionRow } from "@/components/SessionRow";
import { GroupMap } from "@/components/map/GroupMap";
import { SectionHeader, Stat, SportChip, Avatar } from "@/components/ui";
import { daysUntil, prettyDate, sportEmoji } from "@/lib/format";

export const revalidate = 900;

export default async function Home() {
  const [groups, profiles, races, entries, routes] = await Promise.all([getGroups(), getProfiles(), getRaces(), getRaceEntries(), getRoutes()]);
  const [sessions, checkins] = await Promise.all([getSessions(7, groups), getCheckins()]);
  const active = groups
    .map((g) => ({ g, a: groupActivity(checkins, g.slug, 4) }))
    .sort((x, y) => y.a.last4 - x.a.last4)
    .slice(0, 5);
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
            <Link href="/beginners" className="btn-ghost px-6 py-3 text-base">I'm new to this</Link>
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

      {/* Explore tiles */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/beginners", emoji: "🌱", title: "Beginner hub", text: "Couch to 5K, first 100 km, first triathlon" },
          { href: "/buddies", emoji: "🌙", title: "Night-run buddies", text: "Never run alone before sunrise" },
          { href: "/coaches", emoji: "🎓", title: "Coaches & physios", text: "Local experts, free listings" },
          { href: "/places", emoji: "🔧", title: "Shops & pools", text: "Bike service, running stores, pools" },
        ].map((t) => (
          <Link key={t.href} href={t.href} className="card flex items-center gap-3 p-4 hover:shadow-md">
            <span className="text-3xl">{t.emoji}</span>
            <span><span className="block font-bold">{t.title}</span><span className="block text-sm text-muted">{t.text}</span></span>
          </Link>
        ))}
      </section>

      {/* Groups */}
      <section>
        <SectionHeader title="Groups to try" sub="Beginner-friendly first. Filter by sport, area, level and women-only." href="/groups" linkText={`All ${groups.length} groups`} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((g) => <GroupCard key={g.slug} group={g} />)}
        </div>
      </section>

      {/* Most active */}
      <section>
        <SectionHeader title="Most active this month" sub="Groups where members are actually turning up, by check-ins in the last 4 weeks." />
        <ol className="card divide-y divide-black/5">
          {active.map(({ g, a }, i) => (
            <li key={g.slug}>
              <Link href={`/groups/${g.slug}`} className="flex items-center gap-4 p-3 hover:bg-sand-50">
                <span className="w-6 text-center text-lg font-extrabold text-muted">{i + 1}</span>
                <span className="flex-1 font-semibold">{g.name}</span>
                <span className="hidden h-6 w-32 items-end gap-0.5 sm:flex">
                  {a.perWeek.map((n, j) => <span key={j} className="flex-1 rounded-sm" style={{ height: `${Math.max(10, (n / Math.max(1, ...a.perWeek)) * 100)}%`, background: g.color }} />)}
                </span>
                <span className="w-28 text-right text-sm text-muted">{a.last4} check-ins</span>
              </Link>
            </li>
          ))}
        </ol>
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
