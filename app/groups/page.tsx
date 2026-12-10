import { Suspense } from "react";
import Link from "next/link";
import { getGroups } from "@/lib/data";
import { GroupDirectory } from "@/components/filters/GroupDirectory";
import { PageHeader } from "@/components/ui";

export const revalidate = 900;
export const metadata = { title: "Groups" };

export default async function GroupsPage() {
  const groups = await getGroups();
  return (
    <>
      <PageHeader title="Groups directory" sub="Running, cycling, swimming and triathlon groups across Chennai. All free to browse.">
        <div className="flex gap-2">
          <Link href="/map" className="btn-ghost">🗺️ Map view</Link>
          <Link href="/groups/new" className="btn-ghost">+ Add your group</Link>
        </div>
      </PageHeader>
      <Suspense>
        <GroupDirectory groups={groups} />
      </Suspense>
    </>
  );
}
