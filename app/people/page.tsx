import { getProfiles } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { PeopleDirectory } from "@/components/filters/PeopleDirectory";

export const revalidate = 900;
export const metadata = { title: "People" };

export default async function PeoplePage() {
  const people = await getProfiles();
  return (
    <>
      <PageHeader title="People" sub="Find someone at your pace, near you. Only first names, areas and training info are public. Phone numbers never are." />
      <PeopleDirectory people={people} />
    </>
  );
}
