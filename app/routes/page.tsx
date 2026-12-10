import { getRoutes } from "@/lib/data";
import { PageHeader, SportChip } from "@/components/ui";
import { Map } from "@/components/map/Map";
import { areaBySlug } from "@/lib/seed/areas";
import { sportColor, sportEmoji, sportLabel } from "@/lib/format";
import Link from "next/link";
import type { Sport } from "@/lib/types";

export const revalidate = 900;
export const metadata = { title: "Routes" };

export default async function RoutesPage() {
  const routes = await getRoutes();
  return (
    <>
      <PageHeader title="Popular routes" sub="Tried and tested routes the community uses, with safety notes, water stops and the best time to go." />
      <div className="card mb-8 p-2">
        <Map height={380} pins={routes.map((r) => ({ id: r.slug, lat: r.start.lat, lng: r.start.lng, color: sportColor[r.sport], title: r.name, sub: `Start: ${r.start.landmark} · ${r.distanceKm} km`, href: `/routes/${r.slug}` }))} />
      </div>
      {(["run", "cycle", "swim", "tri"] as Sport[]).map((sport) => {
        const list = routes.filter((r) => r.sport === sport);
        if (!list.length) return null;
        return (
          <section key={sport} className="mb-10">
            <h2 className="mb-3 text-xl font-bold">{sportEmoji[sport]} {sportLabel[sport]} <span className="font-normal text-muted">{list.length}</span></h2>
      <div className="grid gap-4 md:grid-cols-2">
              {list.map((r) => (
                <article key={r.slug} className="card flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-bold"><Link href={`/routes/${r.slug}`} className="hover:text-brand-dark">{r.name}</Link></h2>
                      <div className="text-sm text-muted">{areaBySlug[r.area]?.name}</div>
                    </div>
                    <SportChip sport={r.sport} />
                  </div>
                  <p className="text-sm">{r.description}</p>
                  <dl className="grid grid-cols-3 gap-2 rounded-xl bg-sand-100 p-3 text-center text-sm">
                    <div><dt className="text-xs text-muted">Distance</dt><dd className="font-bold">{r.distanceKm} km</dd></div>
                    <div><dt className="text-xs text-muted">Elevation</dt><dd className="font-bold">{r.elevationM} m</dd></div>
                    <div><dt className="text-xs text-muted">Surface</dt><dd className="font-semibold leading-tight">{r.surface}</dd></div>
                  </dl>
                  <ul className="flex flex-col gap-1 text-sm text-muted">
                    <li>🕔 <b className="text-ink">Best time:</b> {r.bestTime}</li>
                    <li>💧 <b className="text-ink">Water:</b> {r.water}</li>
                    <li>🛡️ <b className="text-ink">Safety:</b> {r.safety}</li>
                    <li>📍 <b className="text-ink">Start:</b> {r.start.landmark}{" "}
                      <a className="text-brand-dark underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${r.start.lat},${r.start.lng}`}>map</a>
                    </li>
                  </ul>
                </article>
              ))}
            </div>
                </section>
        );
      })}
    </>
  );
}
