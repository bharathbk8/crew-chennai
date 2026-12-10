import { getBuddyPosts, getProfiles } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { BuddyFinder } from "@/components/filters/BuddyFinder";

export const metadata = { title: "Night-run buddies" };
export const revalidate = 900;

export default async function BuddiesPage() {
  const [posts, profiles] = await Promise.all([getBuddyPosts(), getProfiles()]);
  return (
    <>
      <PageHeader
        title="Buddies for the dark hours"
        sub="Chennai's heat means most training happens before sunrise or after dark. Nobody should have to do it alone. Find someone near you at the same time and pace."
      />
      <BuddyFinder posts={posts} profiles={Object.fromEntries(profiles.map((p) => [p.handle, p]))} />
      <div className="card mt-8 p-5 text-sm">
        <h2 className="mb-2 font-bold">Safety for early and late sessions</h2>
        <ul className="list-disc pl-5 text-muted">
          <li>Meet your buddy for the first time at a group session or a busy, well-lit landmark.</li>
          <li>Wear reflective gear and a light. Before 6 AM, drivers can't see you.</li>
          <li>Tap "Share with a friend" on any session to send someone the time and meeting point.</li>
          <li>Stick to lit, busy roads: Marina service road, Besant Nagar beach road, Anna Nagar 2nd Avenue.</li>
          <li>If anyone makes you uncomfortable, report them from their profile. Moderators act within 24 hours.</li>
        </ul>
      </div>
    </>
  );
}
