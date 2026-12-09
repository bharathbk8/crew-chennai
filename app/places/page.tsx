import { getPlaces } from "@/lib/data";
import { PageHeader } from "@/components/ui";
import { PlacesDirectory } from "@/components/filters/PlacesDirectory";
import { placesChecked } from "@/lib/seed/places";

export const metadata = { title: "Shops & pools" };

export default async function PlacesPage() {
  const places = await getPlaces();
  return (
    <>
      <PageHeader
        title="Shops, pools and cafés"
        sub="Where Chennai's endurance crowd buys gear, gets bikes fixed, swims laps and meets for coffee after a ride."
      />
      <PlacesDirectory places={places} />
      <p className="mt-8 text-xs text-muted">
        Listed from public sources, last checked {placesChecked}. Pins are approximate, so use Directions for the exact spot. Prices and timings
        change: call ahead. Nobody paid to be listed. Know a good shop or pool we're missing? Tell a group coordinator and we'll add it.
      </p>
    </>
  );
}
