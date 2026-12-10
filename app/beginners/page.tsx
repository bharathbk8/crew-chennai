import Link from "next/link";
import { getCoaches, getGroups, getPlaces, getSessions } from "@/lib/data";
import { GroupCard } from "@/components/GroupCard";
import { SessionRow } from "@/components/SessionRow";
import { SectionHeader } from "@/components/ui";
import { prettyDate } from "@/lib/format";

export const metadata = { title: "Beginner hub" };
export const revalidate = 900;

const paths = [
  { emoji: "🏃", title: "Start running", href: "#couch-to-5k", text: "Couch to 5K in 9 weeks, three short sessions a week." },
  { emoji: "🚴", title: "Start riding", href: "#first-century", text: "From your first group ride to 100 km on ECR." },
  { emoji: "🏊", title: "Start swimming", href: "#open-water", text: "Pool basics, then safe, supervised sea swims." },
  { emoji: "🏅", title: "First triathlon", href: "#first-tri", text: "A 12-week plan to a sprint: 750 m, 20 km, 5 km." },
];

const c25k = [
  ["1", "60 s run, 90 s walk × 8", "Brisk 5 min warm-up walk first"],
  ["2", "90 s run, 2 min walk × 6", "Keep the runs slow enough to talk"],
  ["3", "2 × (90 s run, 90 s walk, 3 min run, 3 min walk)", ""],
  ["4", "3 min run, 90 s walk, 5 min run, 2.5 min walk × 2", "Hardest jump. Repeat the week if needed."],
  ["5", "5 min run, 3 min walk × 3 → 20 min run (session 3)", "The 20-minute run is a milestone"],
  ["6", "5-8-5 min runs → 25 min run", ""],
  ["7", "25 min run × 3", ""],
  ["8", "28 min run × 3", ""],
  ["9", "30 min run × 3", "Graduation: a 5K with your group 🎉"],
];

const tri = [
  ["1–3", "Build the base", "Swim 2×, bike 2×, run 2× per week, all easy. Learn to swim 200 m non-stop."],
  ["4–6", "Get comfortable", "Swim 400 m non-stop. First 20 km group ride. Run 3–4 km."],
  ["7–9", "Put it together", "Weekly brick: 15 km ride + 2 km run. One open-water session with a supervised group."],
  ["10–11", "Race rehearsal", "Full-distance practice in pieces. Practise transitions in your race kit."],
  ["12", "Taper and race", "Short, sharp sessions. Lay out your kit the night before. Smile at the finish."],
];

const century = [
  ["1–2", "20–30 km no-drop rides", "Learn signals, gearing, braking in a group"],
  ["3–4", "40–50 km", "Muttukadu loop. Eat something every 45 minutes."],
  ["5–6", "60–75 km", "Practise puncture repair. Ride two abreast only on service lanes."],
  ["7", "80 km", "Tea at Kovalam, back by 9 AM"],
  ["8", "100 km 🎉", "Neelankarai to Mahabalipuram and back with a C group"],
];

const swimChecklist = [
  "Swim 400 m freestyle non-stop in a pool, then 2 × 200 m with 30 s rest.",
  "Comfortable breathing to both sides, and floating on your back to rest.",
  "Practise sighting in the pool: lift your eyes every 6–8 strokes.",
  "Only swim in the sea with an organised group that has kayak or lifeguard cover.",
  "Bright cap and a tow float, always. Stay inside the buoy line on your first swims.",
  "If the flags are red or waves look big, don't go in. There's always next week.",
];

const faq = [
  ["What shoes do I need?", "Any comfortable sports shoes are fine for the first month. When you're running 3 times a week, get fitted at a running store."],
  ["I'm slow. Will I hold people up?", "No. Beginner-friendly groups have a sweeper and a walk-run pace band. Everyone started somewhere."],
  ["How do I handle Chennai's heat?", "Train before 7 AM or after 6 PM, carry water, and add electrolytes for anything over an hour. Stop if you feel dizzy."],
  ["Do I need a fancy bike?", "No. Hybrids and old roadsters are welcome on no-drop rides. Helmet and lights are the only must-haves."],
  ["Do I need to sign up?", "No. Browse, pick a session, and turn up. Sign in only if you want to RSVP or message someone."],
];

export default async function BeginnersPage() {
  const [groups, sessions, coaches, places] = await Promise.all([getGroups(), getSessions(7), getCoaches(), getPlaces()]);
  const beginnerGroups = groups.filter((g) => g.beginnerFriendly).sort((a, b) => b.members - a.members).slice(0, 6);
  const beginnerSessions = sessions.filter((s) => s.slot.level === "beginner").slice(0, 5);
  const freeCoaches = coaches.filter((c) => c.freeIntro).slice(0, 4);
  const pools = places.filter((p) => p.category === "pool");
  const gear = places.filter((p) => p.category === "sports" || p.category === "running").slice(0, 4);

  return (
    <div className="flex flex-col gap-14">
      <section>
        <span className="chip bg-emerald-50 text-emerald-700">Beginner hub</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Everyone starts somewhere.</h1>
        <p className="mt-2 max-w-2xl text-lg text-muted">
          Never run a kilometre? Haven't been on a bike since school? Scared of the sea? Good. These plans and groups are for you.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {paths.map((p) => (
            <a key={p.title} href={p.href} className="card p-4 hover:shadow-md">
              <div className="text-3xl">{p.emoji}</div>
              <div className="mt-2 font-bold">{p.title}</div>
              <div className="text-sm text-muted">{p.text}</div>
            </a>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="Beginner sessions this week" sub="Turn up, say it's your first time, and you'll get a buddy." href="/sessions" />
        <div className="flex flex-col gap-3">{beginnerSessions.map((s) => <SessionRow key={s.id} s={s} showDate={prettyDate(s.date)} />)}</div>
      </section>

      <section id="couch-to-5k" className="scroll-mt-20">
        <h2 className="text-2xl font-bold">🏃 Couch to 5K: 9 weeks</h2>
        <p className="mb-4 mt-1 text-muted">Three sessions a week, with a rest day between. Repeat any week that feels too hard. There's no rush.</p>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-sand-100 text-left"><tr><th className="p-3">Week</th><th className="p-3">Each session</th><th className="p-3">Note</th></tr></thead>
            <tbody>{c25k.map(([w, s, n]) => <tr key={w} className="border-t border-black/5"><td className="p-3 font-bold">{w}</td><td className="p-3">{s}</td><td className="p-3 text-muted">{n}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section id="first-century" className="scroll-mt-20">
        <h2 className="text-2xl font-bold">🚴 Your first 100 km ride: 8 weeks</h2>
        <p className="mb-4 mt-1 text-muted">One long ride a week with a group, plus one short midweek spin.</p>
        <div className="grid gap-3 sm:grid-cols-5">
          {century.map(([w, d, n]) => <div key={w} className="card p-4"><div className="text-xs text-muted">Week {w}</div><div className="font-bold">{d}</div><div className="text-sm text-muted">{n}</div></div>)}
        </div>
      </section>

      <section id="open-water" className="scroll-mt-20 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">🏊 Ready for the sea?</h2>
          <p className="mb-4 mt-1 text-muted">Tick all of these before your first open-water swim.</p>
          <ul className="card flex flex-col gap-2 p-5 text-sm">{swimChecklist.map((c) => <li key={c} className="flex gap-2"><span>☐</span>{c}</li>)}</ul>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Public pools to start in</h2>
          <p className="mb-4 mt-1 text-muted">Prices as listed publicly; call ahead.</p>
          <ul className="card divide-y divide-black/5 text-sm">
            {pools.map((p) => <li key={p.slug} className="p-3"><b>{p.name}</b> · {p.area}<div className="text-xs text-muted">{p.notes}</div></li>)}
          </ul>
        </div>
      </section>

      <section id="first-tri" className="scroll-mt-20">
        <h2 className="text-2xl font-bold">🏅 First sprint triathlon: 12 weeks</h2>
        <p className="mb-4 mt-1 text-muted">750 m swim, 20 km bike, 5 km run. About 5–6 hours of training a week.</p>
        <div className="flex flex-col gap-2">
          {tri.map(([w, t, d]) => (
            <div key={w} className="card grid gap-1 p-4 sm:grid-cols-[90px_180px_1fr]"><div className="font-bold text-brand-dark">Weeks {w}</div><div className="font-semibold">{t}</div><div className="text-sm text-muted">{d}</div></div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">Gear on a budget</h2>
          <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-sm">
            <li><b>Run:</b> comfortable shoes, a cap, a reflective band. Get fitted once you run regularly.</li>
            <li><b>Ride:</b> a helmet, front and rear lights, a spare tube and pump. Any working bike.</li>
            <li><b>Swim:</b> goggles, a bright cap, and a tow float for the sea.</li>
            <li><b>Always:</b> a water bottle and electrolytes. It's Chennai.</li>
          </ul>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {gear.map((g) => <span key={g.slug} className="chip bg-black/5 px-3 py-1">🛒 {g.name}</span>)}
            <Link href="/places" className="chip bg-brand/10 px-3 py-1 text-brand-dark">All shops & pools →</Link>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold">Questions everyone asks</h2>
          <div className="mt-3 flex flex-col gap-2">
            {faq.map(([q, a]) => (
              <details key={q} className="card p-3 text-sm"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section>
        <SectionHeader title="Beginner-friendly groups" href="/groups?beginner=1" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{beginnerGroups.map((g) => <GroupCard key={g.slug} group={g} />)}</div>
      </section>

      <section className="card p-6">
        <SectionHeader title="Want a coach? These offer a free intro chat" href="/coaches" />
        <ul className="grid gap-2 sm:grid-cols-2">
          {freeCoaches.map((c) => <li key={c.handle} className="text-sm"><Link href={`/people/${c.handle}`} className="font-semibold hover:text-brand-dark">{c.name}</Link> · {c.headline}</li>)}
        </ul>
        <p className="mt-4 text-xs text-muted">These plans are general guidance, not medical advice. If you have a heart condition, are pregnant or are returning from injury, check with a doctor first.</p>
      </section>
    </div>
  );
}
