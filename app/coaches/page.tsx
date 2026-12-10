import { getCoaches } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { CoachDirectory } from "@/components/filters/CoachDirectory";

export const metadata = { title: "Coaches & physios" };

export default async function CoachesPage() {
  const coaches = await getCoaches();
  return (
    <>
      <PageHeader
        title="Coaches, physios & experts"
        sub="Local running, swim, tri and cycling coaches, sports physios and nutritionists. Listing is free for them and for you: no commissions, no paid ranking."
      />
      <div className="card mb-6 border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        These are sample listings to show how the directory works. Real coaches and physios can list themselves once sign-in is live.
        Always check credentials yourself, and see a doctor for anything more than a niggle.
      </div>
      <CoachDirectory coaches={coaches} />
    </>
  );
}
