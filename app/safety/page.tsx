import { config } from "@/lib/config";

export const metadata = { title: "Safety" };

const sections = [
  {
    h: "Meeting people",
    items: [
      "Meet new people at a group session first, never at a home or a private place.",
      "Every meeting point on the map is a public landmark: a park gate, a temple car park, a beach memorial.",
      "Tell a friend or family member where you're going and share your live location.",
      "Before 6 AM and after 6:30 PM, wear reflective gear and carry a light.",
    ],
  },
  {
    h: "Women-only groups",
    items: [
      "Women-only groups are verified by their own coordinators with a short call before you're added.",
      "Member lists of women-only groups are never shown publicly.",
      "Most women-only groups run a buddy system. Nobody runs or rides alone.",
    ],
  },
  {
    h: "Your information",
    items: [
      `Your phone number is never shown on ${config.appName}. Messages stay inside the app.`,
      "Your profile shows your first name, area and training info. You choose what else to share.",
      "Browsing is open to everyone. Joining, RSVPs and messages need a quick sign-in to keep out fakes and spam.",
    ],
  },
  {
    h: "If something feels wrong",
    items: [
      "Tap ⚑ Report on any profile, group or message. Reports are private.",
      "A volunteer moderator reviews every report within 24 hours and can hide profiles straight away.",
      "In an emergency, call 112 (all emergencies) or 181 (women's helpline).",
    ],
  },
  {
    h: "Heat, water and the sea",
    items: [
      "Chennai is hot and humid most of the year. Finish long efforts before 8 AM from March to October.",
      "Carry water and electrolytes on anything over an hour.",
      "Only swim in the sea with an organised group, a buddy, a bright cap and a tow float. If the flags are red, don't go in.",
    ],
  },
];

export default function SafetyPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Safety first, always</h1>
      <p className="mt-1 text-muted">How we keep {config.appName} a safe, friendly place to find training partners.</p>
      <div className="mt-8 flex flex-col gap-5">
        {sections.map((s) => (
          <section key={s.h} className="card p-6">
            <h2 className="mb-3 text-lg font-bold">{s.h}</h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </div>
    </div>
  );
}
