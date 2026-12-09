import { getGroups } from "@/lib/data";
import { GroupMap } from "@/components/map/GroupMap";
import { PageHeader } from "@/components/ui";
import { areas } from "@/lib/seed/areas";
import Link from "next/link";

export const revalidate = 900;
export const metadata = { title: "Map" };

export default async function MapPage() {
  const groups = await getGroups();
  const zones = ["Central", "South", "West", "North", "ECR & OMR"] as const;
  return (
    <>
      <PageHeader title="Neighbourhood map" sub="Every pin is a public meeting point. Tap one to see the group and its weekly sessions." />
      <GroupMap groups={groups} height={600} />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {zones.map((z) => (
          <div key={z}>
            <h3 className="mb-2 font-bold">{z}</h3>
            <ul className="flex flex-col gap-1 text-sm">
              {areas.filter((a) => a.zone === z).map((a) => {
                const n = groups.filter((g) => g.area === a.slug || g.meetingPoints.some((m) => m.area === a.slug)).length;
                return (
                  <li key={a.slug}>
                    <Link href={`/groups?area=${a.slug}`} className="flex justify-between hover:text-brand">
                      <span>{a.name}</span>
                      <span className="text-muted">{n}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
