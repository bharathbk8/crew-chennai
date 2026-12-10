"use client";
import { useMemo, useState } from "react";
import type { Place, PlaceCategory } from "@/lib/types";
import { Map } from "@/components/map/Map";
import { directionsUrl, placeColor, placeEmoji, placeLabel } from "@/lib/format";

const cats: PlaceCategory[] = ["bike", "running", "sports", "pool", "cafe"];

export function PlacesDirectory({ places }: { places: Place[] }) {
  const [cat, setCat] = useState<PlaceCategory | "all">("all");
  const list = useMemo(() => places.filter((p) => cat === "all" || p.category === cat), [places, cat]);
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => setCat("all")} className={`chip border min-h-10 px-3.5 py-1.5 text-sm text-sm ${cat === "all" ? "bg-ink text-white" : "border-black/10"}`}>All {places.length}</button>
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className="chip border min-h-10 px-3.5 py-1.5 text-sm text-sm"
            style={cat === c ? { background: placeColor[c], color: "#fff", borderColor: placeColor[c] } : { borderColor: "#0002" }}
          >
            {placeEmoji[c]} {placeLabel[c]} <span className="opacity-60">{places.filter((p) => p.category === c).length}</span>
          </button>
        ))}
      </div>
      <div className="card mb-6 p-2">
        <Map
          height={420}
          pins={list.map((p) => ({
            id: p.slug, lat: p.lat, lng: p.lng, color: placeColor[p.category], kind: "place" as const,
            title: `${placeEmoji[p.category]} ${p.name}`, sub: p.address, href: directionsUrl(p.name, p.address), external: true,
          }))}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <article key={p.slug} className="card flex flex-col gap-2 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg" style={{ background: placeColor[p.category] + "18" }}>{placeEmoji[p.category]}</span>
              <div className="min-w-0">
                <h2 className="font-bold leading-tight">{p.name}</h2>
                <div className="text-xs text-muted">{placeLabel[p.category]} · {p.area}</div>
              </div>
            </div>
            <p className="text-sm">{p.notes}</p>
            <p className="text-xs text-muted">📍 {p.address}</p>
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-black/5 pt-2 text-xs">
              <a href={p.source.url} target="_blank" rel="noreferrer" className="truncate text-muted underline">
                Source: {p.source.label}{p.stale && " (older listing, call ahead)"}
              </a>
              <a href={directionsUrl(p.name, p.address)} target="_blank" rel="noreferrer" className="shrink-0 font-semibold text-brand-dark">Directions →</a>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
