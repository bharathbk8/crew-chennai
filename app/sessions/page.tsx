import { getSessions } from "@/lib/data";
import { SessionList } from "@/components/filters/SessionList";
import { PageHeader } from "@/components/ui";
import { isoDate, nowInChennai } from "@/lib/format";

export const metadata = { title: "Sessions this week" };
export const revalidate = 900;

export default async function SessionsPage() {
  const sessions = await getSessions(7);
  return (
    <>
      <PageHeader
        title="Open sessions this week"
        sub="Turn up, say hello to the coordinator, and run, ride or swim. Tap “I'm going” so the group knows to expect you."
      />
      <SessionList sessions={sessions} today={isoDate(nowInChennai())} />
    </>
  );
}
