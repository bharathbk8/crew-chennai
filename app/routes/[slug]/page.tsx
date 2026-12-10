import Link from "next/link";
import { notFound } from "next/navigation";
import { getGroups, getPlaces, getRoutes } from "@/lib/data";
import { SportChip, Stat } from "@/components/ui";
import { GroupCard } from "@/components/GroupCard";
import { Map } from "@/components/map/Map";
import { areaBySlug } from "@/lib/seed/areas";
import { directionsUrl, kmBetween, placeColor, placeEmoji, sportColor } from "@/lib/format";

export async function generateStaticParams() {
  return (await getRoutes()).map((r) => ({ slug: r.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = (await getRoutes()).find((x) => x.slug === slug);
  return { title: r?.name ?? "Route" };
}

export default async function RoutePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [routes, groups, places] = await Promise.all([getRoutes(), getGroups(), getPlaces()]);
  const r = routes.find((x) => x.slug === slug);
  if (!r) notFound();
  const nearGroups = groups
    .map((g) => ({ g, d: Math.min(...g.meetingPoints.map((m) => kmBetween(m, r.start))) }))
    .filter(({ g, d }) => d < 4 && (g.sports.includes(r.sport) || r.sport === "tri"))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3);
  const nearPlaces = places.map((p) => ({ p, d: kmBetween(p, r.start) })).filter(({ d }) => d < 5).sort((a, b) => a.d - b.d).slice(0, 4);
  const more = routes.filter((x) => x.sport === r.sport && x.slug !== r.slug).slice(0, 3);
  return (
    <div className="flex flex-col gap-8">
      <Link href="/routes" className="text-sm text-muted hover:text-ink">← All routes</Link>
      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div>
          <SportChip sport={r.sport} />
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{r.name}</h1>
          <p className="text-muted">{areaBySlug[r.area]?.name}</p>
          <p className="mt-4 leading-relaxed">{r.description}</p>
          <div className="mt-6 grid grid-cols-3 gap-4">
            <Stat value={`${r.distanceKm} km`} label="distance" />
            <Stat value={`${r.elevationM} m`} label="elevation gain" />
            <Stat value={r.sport === "swim" ? "Water" : "Flat"} label={r.surface} />
          </div>
          <ul className="card mt-6 flex flex-col gap-2 p-4 text-sm">
            <li>🕔 <b>Best time:</b> {r.bestTime}</li>
            <li>💧 <b>Water:</b> {r.water}</li>
            <li>🛡️ <b>Safety:</b> {r.safety}</li>
            <li>📍 <b>Start:</b> {r.start.landmark} · <a className="text-brand-dark underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${r.start.lat},${r.start.lng}`}>Directions</a></li>
          </ul>
        </div>
        <div className="card p-2">
          <Map
            height={420}
            zoom={13}
            center={[r.start.lat, r.start.lng]}
            pins={[
              { id: "start", lat: r.start.lat, lng: r.start.lng, color: sportColor[r.sport], title: `Start: ${r.start.landmark}`, radius: 12 },
              ...nearPlaces.map(({ p }) => ({ id: p.slug, lat: p.lat, lng: p.lng, color: placeColor[p.category], title: `${placeEmoji[p.category]} ${p.name}`, sub: p.address, href: directionsUrl(p.name, p.address), external: true, kind: "place" as const })),
            ]}
          />
        </div>
      </section>

      {nearGroups.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Groups that meet near here</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{nearGroups.map(({ g }) => <GroupCard key={g.slug} group={g} />)}</div>
        </section>
      )}
      {nearPlaces.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Nearby shops, pools and cafés</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {nearPlaces.map(({ p, d }) => (
              <li key={p.slug} className="card flex items-center justify-between p-3 text-sm">
                <span>{placeEmoji[p.category]} <b>{p.name}</b></span><span className="text-muted">{d.toFixed(1)} km</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {more.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">More routes like this</h2>
          <div className="flex flex-wrap gap-2">{more.map((m) => <Link key={m.slug} href={`/routes/${m.slug}`} className="chip border border-black/10 bg-white px-3 py-1.5 text-sm hover:border-brand">{m.name} · {m.distanceKm} km</Link>)}</div>
        </section>
      )}
    </div>
  );
}
