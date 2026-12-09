import Link from "next/link";

export const metadata = { title: "New here? Start here" };

const paths = [
  {
    emoji: "🏃",
    title: "I want to start running",
    steps: ["Pick a Couch to 5K or walk-run group near you", "Turn up to one session, no sign-up needed", "Say hi to the coordinator, they'll pair you with a buddy"],
    href: "/groups?sport=run&beginner=1",
    cta: "Beginner running groups",
  },
  {
    emoji: "🚴",
    title: "I've got a bike, now what?",
    steps: ["Join a no-drop breakfast ride (any bike works)", "Bring a helmet, lights and a spare tube", "Work up to the ECR Mahabalipuram ride"],
    href: "/groups?sport=cycle&beginner=1",
    cta: "Beginner rides",
  },
  {
    emoji: "🏊",
    title: "I want to swim in the sea",
    steps: ["Start in a pool, aim for 400 m non-stop", "Join a supervised sea swim with kayak support", "Never swim alone, always wear a bright cap"],
    href: "/groups?sport=swim",
    cta: "Swim groups",
  },
  {
    emoji: "🏅",
    title: "I want to do a triathlon",
    steps: ["Join a 12-week first-tri program", "Practise transitions and brick sessions", "Find race buddies for travel and bike transport"],
    href: "/groups?sport=tri",
    cta: "Triathlon groups",
  },
];

export default function StartPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">New here? Start here.</h1>
      <p className="mb-8 mt-1 max-w-2xl text-muted">Everyone in these groups was a beginner once. Pick a path, turn up, and you'll be welcomed.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {paths.map((p) => (
          <div key={p.title} className="card flex flex-col gap-3 p-6">
            <div className="text-4xl">{p.emoji}</div>
            <h2 className="text-xl font-bold">{p.title}</h2>
            <ol className="list-decimal pl-5 text-sm text-muted">{p.steps.map((s) => <li key={s} className="py-0.5">{s}</li>)}</ol>
            <Link href={p.href} className="btn-primary mt-auto self-start">{p.cta} →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
