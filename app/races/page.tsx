import { getProfiles, getRaceEntries, getRaces } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { RaceCalendar, type RaceSummary } from "@/components/filters/RaceCalendar";

export const metadata = { title: "Race calendar" };
export const revalidate = 900;

export default async function RacesPage() {
  const [races, entries, profiles] = await Promise.all([getRaces(), getRaceEntries(), getProfiles()]);
  const byHandle = Object.fromEntries(profiles.map((p) => [p.handle, p]));
  const summaries: RaceSummary[] = races.map((r) => {
    const going = entries.filter((e) => e.race === r.slug);
    const needs = going.flatMap((e) => e.needs).reduce<Record<string, number>>((m, n) => ({ ...m, [n]: (m[n] ?? 0) + 1 }), {});
    return {
      ...r,
      going: going.length,
      faces: going.slice(0, 6).map((e) => byHandle[e.handle]?.name).filter(Boolean) as string[],
      topNeeds: Object.entries(needs).sort((a, b) => b[1] - a[1]).slice(0, 3),
    };
  });
  return (
    <>
      <PageHeader
        title="Race calendar"
        sub="Races in and around Chennai, who from the city is going, and what they're looking for: a training partner, travel, a room share or space on a bike truck."
      />
      <RaceCalendar races={summaries} />
      <p className="mt-8 text-xs text-muted">
        Events marked ✓ Official were checked against the organiser's website. Sample events are placeholders until real dates are confirmed.
      </p>
    </>
  );
}
