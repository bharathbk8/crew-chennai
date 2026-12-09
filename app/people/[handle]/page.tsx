import Link from "next/link";
import { notFound } from "next/navigation";
import { getGroups, getProfile, getProfiles, getRaceEntries, getRaces } from "@/lib/data";
import { Avatar, SportChip, LevelChip, Tag } from "@/components/ui";
import { GroupCard } from "@/components/GroupCard";
import { SayHiButton } from "@/components/actions/SayHiButton";
import { ReportButton } from "@/components/actions/ReportButton";
import { areaBySlug } from "@/lib/seed/areas";
import { prettyDate } from "@/lib/format";

export const revalidate = 900;
export async function generateStaticParams() {
  return (await getProfiles()).map((p) => ({ handle: p.handle }));
}
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const p = await getProfile((await params).handle);
  return { title: p?.name ?? "Profile" };
}

export default async function ProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const p = await getProfile(handle);
  if (!p) notFound();
  const [groups, entries, races] = await Promise.all([getGroups(), getRaceEntries(), getRaces()]);
  const myGroups = groups.filter((g) => p.groups.includes(g.slug) && !g.womenOnly);
  const myRaces = entries.filter((e) => e.handle === p.handle).map((e) => ({ e, r: races.find((r) => r.slug === e.race)! })).filter((x) => x.r);
  const first = p.name.split(" ")[0];
  return (
    <div className="flex flex-col gap-8">
      <Link href="/people" className="text-sm text-muted hover:text-ink">← People</Link>
      <section className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar name={p.name} size={88} />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold tracking-tight">
            {p.name} {p.verified && <span className="text-xl text-sea" title="Phone verified">✓</span>}
          </h1>
          <div className="text-muted">📍 {areaBySlug[p.area]?.name} · member since {prettyDate(p.memberSince, { month: "short", year: "numeric" })}</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {p.sports.map((s) => <SportChip key={s} sport={s} />)}
            <LevelChip level={p.level} />
          </div>
          <p className="mt-3 max-w-2xl">{p.bio}</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <SayHiButton handle={p.handle} firstName={first} />
          <ReportButton kind="profile" id={p.handle} label="Report profile" />
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="card p-5">
          <h2 className="mb-3 font-bold">Personal bests</h2>
          {p.pbs.length ? (
            <ul className="flex flex-col gap-2">
              {p.pbs.map((b) => (
                <li key={b.event} className="flex justify-between text-sm"><span className="text-muted">{b.event}</span><span className="font-mono font-semibold">{b.time}</span></li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">None yet. Everyone starts somewhere!</p>}
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-bold">Typical week</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {p.weeklyKm?.run && <li className="flex justify-between"><span className="text-muted">🏃 Running</span><b>{p.weeklyKm.run} km</b></li>}
            {p.weeklyKm?.ride && <li className="flex justify-between"><span className="text-muted">🚴 Riding</span><b>{p.weeklyKm.ride} km</b></li>}
            {p.weeklyKm?.swim && <li className="flex justify-between"><span className="text-muted">🏊 Swimming</span><b>{p.weeklyKm.swim} km</b></li>}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-bold">Looking for</h2>
          <div className="flex flex-wrap gap-1.5">{p.lookingFor.map((l) => <Tag key={l} tone="blue">{l}</Tag>)}</div>
        </div>
      </div>

      {myRaces.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Upcoming races</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {myRaces.map(({ e, r }) => (
              <Link key={r.slug} href={`/races/${r.slug}`} className="card p-4 hover:shadow-md">
                <div className="font-semibold">{r.name}</div>
                <div className="text-sm text-muted">{prettyDate(r.date)} · {e.distance}{e.goal && ` · ${e.goal}`}</div>
                <div className="mt-2 flex flex-wrap gap-1 text-xs">{e.needs.map((n) => <span key={n} className="chip bg-brand/10 text-brand-dark">needs {n}</span>)}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {myGroups.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Groups</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{myGroups.map((g) => <GroupCard key={g.slug} group={g} />)}</div>
        </section>
      )}
    </div>
  );
}
