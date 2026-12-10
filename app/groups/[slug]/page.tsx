import Link from "next/link";
import { notFound } from "next/navigation";
import { getCheckins, getGroup, getGroups, getProfiles, getSessions } from "@/lib/data";
import { groupActivity } from "@/lib/checkins";
import { firstTimeTips } from "@/lib/firstTime";
import { SayHiButton } from "@/components/actions/SayHiButton";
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
  const [profiles, sessions, past, checkins] = await Promise.all([getProfiles(), getSessions(14, [group]), getSessions(7, [group], -7), getCheckins()]);
  const activity = groupActivity(checkins, group.slug);
  const maxWeek = Math.max(1, ...activity.perWeek);
  const checkinCount = (id: string) => {
    const [, , date] = id.split("~");
    return checkins.filter((c) => c.group === group.slug && c.date === date).length;
  };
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
          <nav aria-label="On this page" className="-mb-2 flex flex-wrap gap-2 text-sm">
            {[["#sessions","Upcoming"],["#first-time","First time"],["#schedule","Schedule"],["#about","About"],["#organisers","Organisers"]].map(([h,l]) => (
              <a key={h} href={h} className="flex min-h-10 items-center rounded-full border border-black/10 bg-white px-3.5 font-semibold hover:bg-sand-100">{l}</a>
            ))}
          </nav>
          <section id="sessions" className="scroll-mt-24">
            <h2 className="mb-3 text-xl font-bold">Upcoming sessions</h2>
            <div className="flex flex-col gap-3">
              {sessions.slice(0, 4).map((s) => <SessionRow key={s.id} s={s} showDate={prettyDate(s.date)} />)}
            </div>
          </section>

          <section id="first-time" className="scroll-mt-24 card border-brand/20 bg-brand/5 p-5">
            <h2 className="mb-3 text-xl font-bold">First time? Here's what to expect</h2>
            <ul className="flex flex-col gap-2 text-sm">
              {firstTimeTips(group, coordinators).map((t) => <li key={t} className="flex gap-2"><span>👉</span><span>{t}</span></li>)}
            </ul>
          </section>

          <section id="schedule" className="scroll-mt-24">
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

          <section id="about" className="scroll-mt-24">
            <h2 className="mb-2 text-xl font-bold">About</h2>
            <p className="leading-relaxed">{group.description}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-3">
              {group.highlights.map((h) => (
                <li key={h} className="card p-3 text-sm">✨ {h}</li>
              ))}
            </ul>
          </section>

          <section id="organisers" className="scroll-mt-24">
            <h2 className="mb-3 text-xl font-bold">Meet your organisers</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {coordinators.map((p) => (
                <div key={p.handle} className="card flex flex-col gap-2 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={p.name} size={48} />
                    <div>
                      <Link href={`/people/${p.handle}`} className="font-bold hover:text-brand-dark">{p.name}</Link>
                      <div className="text-xs text-muted">Organiser · member since {prettyDate(p.memberSince, { month: "short", year: "numeric" })}</div>
                      {p.verified && <Tag tone="green">✓ Verified organiser</Tag>}
                    </div>
                  </div>
                  <p className="text-sm text-muted">{p.bio}</p>
                  <div className="mt-auto"><SayHiButton handle={p.handle} firstName={p.name.split(" ")[0]} className="btn-ghost" /></div>
                </div>
              ))}
            </div>
          </section>

          <details id="bring" className="card group scroll-mt-24 p-0">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 py-3 text-lg font-bold">What to bring and group rules<span aria-hidden className="text-muted transition group-open:rotate-180">▾</span></summary>
            <div className="border-t border-black/5 p-5">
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
          </details>
          {group.paceGroups && (
          <details id="pace" className="card group scroll-mt-24 p-0">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 py-3 text-lg font-bold">Pace bands<span aria-hidden className="text-muted transition group-open:rotate-180">▾</span></summary>
            <div className="border-t border-black/5 p-5">
            <section>
              
              <p className="mb-3 text-sm text-muted">Each band runs or rides together, with a leader. Pick the one where you can still talk.</p>
              <div className="flex flex-wrap gap-2">
                {group.paceGroups.map((p) => <span key={p} className="chip border border-black/10 bg-white px-3 py-1 text-sm">{p}</span>)}
              </div>
            </section>
            </div>
          </details>
          )}
          {past.length > 0 && (
          <details id="checkins" className="card group scroll-mt-24 p-0">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 py-3 text-lg font-bold">Last 7 days: were you there?<span aria-hidden className="text-muted transition group-open:rotate-180">▾</span></summary>
            <div className="border-t border-black/5 p-5">
            <section>
              
              <p className="mb-3 text-sm text-muted">Tap "I went" to check in. It keeps your streak going and shows newcomers the group is active.</p>
              <div className="flex flex-col gap-3">
                {past.slice(-4).reverse().map((s) => <SessionRow key={s.id} s={s} showDate={prettyDate(s.date)} past checkins={checkinCount(s.id)} />)}
              </div>
            </section>
            </div>
          </details>
          )}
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
                  <a className="text-xs text-brand-dark underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lng}`}>Open in Google Maps</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-4">
            <h3 className="font-bold">How active is it?</h3>
            <p className="mb-3 text-xs text-muted">Check-ins from members who turned up, last 8 weeks</p>
            <div className="flex h-20 items-end gap-1">
              {activity.perWeek.map((n, i) => (
                <div key={i} className="flex-1 rounded-t" style={{ height: `${Math.max(4, (n / maxWeek) * 100)}%`, background: group.color }} title={`Week of ${activity.weekKeys[i]}: ${n}`} />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-sand-100 p-2"><div className="text-xl font-bold">{activity.last4}</div><div className="text-xs text-muted">check-ins, 4 weeks</div></div>
              <div className="rounded-xl bg-sand-100 p-2"><div className="text-xl font-bold">{activity.activePeople}</div><div className="text-xs text-muted">regulars turning up</div></div>
            </div>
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
