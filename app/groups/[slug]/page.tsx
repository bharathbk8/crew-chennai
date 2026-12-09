import Link from "next/link";
import { notFound } from "next/navigation";
import { getGroup, getGroups, getProfiles, getSessions } from "@/lib/data";
import { areaBySlug } from "@/lib/seed/areas";
import { GroupMark, SportChip, Tag, PersonLink, Avatar } from "@/components/ui";
import { SessionRow } from "@/components/SessionRow";
import { JoinButton } from "@/components/actions/JoinButton";
import { ReportButton } from "@/components/actions/ReportButton";
import { Map } from "@/components/map/Map";
import { dayLabel, levelLabel, prettyDate, time12 } from "@/lib/format";
import type { Day } from "@/lib/types";

export const revalidate = 900;

export async function generateStaticParams() {
  return (await getGroups()).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = await getGroup((await params).slug);
  return { title: g?.name ?? "Group", description: g?.tagline };
}

export default async function GroupPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = await getGroup(slug);
  if (!group) notFound();
  const [profiles, sessions] = await Promise.all([getProfiles(), getSessions(14, [group])]);
  const coordinators = group.coordinators.map((h) => profiles.find((p) => p.handle === h)).filter(Boolean) as typeof profiles;
  const members = profiles.filter((p) => p.groups.includes(group.slug) && !group.coordinators.includes(p.handle));
  const days: Day[] = [1, 2, 3, 4, 5, 6, 0];

  return (
    <div className="flex flex-col gap-8">
      <Link href="/groups" className="text-sm text-muted hover:text-ink">← All groups</Link>

      <section className="card overflow-hidden">
        <div className="h-24" style={{ background: `linear-gradient(120deg, ${group.color}, ${group.color}88)` }} />
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="-mt-14 flex flex-col gap-3">
            <div className="rounded-2xl border-4 border-white bg-white w-fit"><GroupMark group={group} size={72} /></div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">
                {group.name} {group.verified && <span className="text-xl text-sea" title="Verified by a moderator">✓</span>}
              </h1>
              <p className="text-muted">{group.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {group.sports.map((s) => <SportChip key={s} sport={s} />)}
              {group.beginnerFriendly && <Tag tone="green">Beginner-friendly</Tag>}
              {group.womenOnly && <Tag tone="pink">Women only · verified</Tag>}
              <Tag>{group.free ? "Free" : group.feeNote ?? "Small fee"}</Tag>
              <Tag>📍 {areaBySlug[group.area]?.name}</Tag>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <JoinButton slug={group.slug} womenOnly={group.womenOnly} />
            <span className="text-sm text-muted">{group.members} members · since {group.founded}</span>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-8">
          <section>
            <h2 className="mb-2 text-xl font-bold">About</h2>
            <p className="leading-relaxed">{group.description}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {group.highlights.map((h) => (
                <li key={h} className="card p-3 text-sm">✨ {h}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold">Weekly schedule</h2>
            <div className="card divide-y divide-black/5">
              {days.flatMap((d) =>
                group.schedule
                  .filter((s) => s.day === d)
                  .map((s, i) => {
                    const mp = group.meetingPoints[s.meetingPoint];
                    return (
                      <div key={`${d}-${i}`} className="grid gap-1 p-4 sm:grid-cols-[110px_80px_1fr]">
                        <div className="font-semibold">{dayLabel[d]}</div>
                        <div className="text-muted">{time12(s.time)}</div>
                        <div>
                          <div className="font-medium">{s.title}</div>
                          <div className="text-sm text-muted">
                            {levelLabel[s.level]}{s.distance && ` · ${s.distance}`}{s.pace && ` · ${s.pace}`} · 📍 {mp?.name}
                          </div>
                          {s.notes && <div className="text-xs text-muted">{s.notes}</div>}
                        </div>
                      </div>
                    );
                  }),
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-bold">Next two weeks</h2>
            <div className="flex flex-col gap-3">
              {sessions.slice(0, 6).map((s) => <SessionRow key={s.id} s={s} showDate={prettyDate(s.date)} />)}
            </div>
          </section>

          {group.paceGroups && (
            <section>
              <h2 className="mb-3 text-xl font-bold">Pace groups</h2>
              <div className="flex flex-wrap gap-2">
                {group.paceGroups.map((p) => <span key={p} className="chip border border-black/10 bg-white px-3 py-1 text-sm">{p}</span>)}
              </div>
            </section>
          )}

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="card p-4">
              <h3 className="mb-2 font-bold">What to bring</h3>
              <ul className="list-inside list-disc text-sm text-muted">{group.whatToBring.map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
            <div className="card p-4">
              <h3 className="mb-2 font-bold">Group rules</h3>
              <ul className="list-inside list-disc text-sm text-muted">{group.rules.map((w) => <li key={w}>{w}</li>)}</ul>
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <div className="card p-3">
            <Map
              height={240}
              zoom={13}
              center={[group.meetingPoints[0].lat, group.meetingPoints[0].lng]}
              pins={group.meetingPoints.map((m, i) => ({ id: String(i), lat: m.lat, lng: m.lng, color: group.color, title: m.name, sub: m.landmark }))}
            />
            <ul className="mt-3 flex flex-col gap-2 px-1 text-sm">
              {group.meetingPoints.map((m) => (
                <li key={m.name}>
                  <div className="font-semibold">📍 {m.name}</div>
                  <div className="text-muted">{m.landmark}</div>
                  <a className="text-xs text-brand underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lng}`}>Open in Google Maps</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-4">
            <h3 className="mb-1 font-bold">Coordinators</h3>
            {coordinators.map((p) => <PersonLink key={p.handle} p={p} sub={p.bio} />)}
          </div>

          <div className="card p-4">
            <h3 className="mb-2 font-bold">Members you can say hi to</h3>
            {group.womenOnly ? (
              <p className="text-sm text-muted">Member lists of women-only groups are only visible to verified members.</p>
            ) : (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {members.slice(0, 18).map((p) => (
                    <Link key={p.handle} href={`/people/${p.handle}`} title={p.name}><Avatar name={p.name} size={34} /></Link>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted">+ {Math.max(0, group.members - members.length - coordinators.length)} more</p>
              </>
            )}
          </div>

          <ReportButton kind="group" id={group.slug} label="Report this group" />
        </aside>
      </div>
    </div>
  );
}
