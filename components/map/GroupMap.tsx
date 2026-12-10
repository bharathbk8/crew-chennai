"use client";
import { useMemo, useState } from "react";
import type { Group, Sport, Place } from "@/lib/types";
import { Map, type Pin } from "./Map";
import { sportEmoji, sportLabel, sportColor, placeColor, placeEmoji, placeLabel, directionsUrl } from "@/lib/format";
import { areaBySlug } from "@/lib/seed/areas";

const sports: Sport[] = ["run", "cycle", "swim", "tri"];

// One pin per meeting point, coloured by the group's main sport.
export function GroupMap({ groups, places = [], height = 520, showFilters = true }: { groups: Group[]; places?: Place[]; height?: number; showFilters?: boolean }) {
  const [showPlaces, setShowPlaces] = useState(true);
  const [active, setActive] = useState<Sport[]>(sports);
  const [womenOnly, setWomenOnly] = useState(false);
  const [beginner, setBeginner] = useState(false);
  const pins: Pin[] = useMemo(
    () =>
      groups
        .filter((g) => g.sports.some((s) => active.includes(s)))
        .filter((g) => !womenOnly || g.womenOnly)
        .filter((g) => !beginner || g.beginnerFriendly)
        .flatMap((g) =>
          g.meetingPoints.map((m, i) => ({
            id: `${g.slug}-${i}`,
            lat: m.lat,
            lng: m.lng,
            color: g.womenOnly ? "#c2185b" : sportColor[g.sports[0]],
            title: g.name,
            sub: `📍 ${m.name}, ${areaBySlug[m.area]?.name ?? ""} · ${g.members} members`,
            href: `/groups/${g.slug}`,
          })),
        )
        .concat(
          showPlaces
            ? places.map((p) => ({
                id: `place-${p.slug}`,
                lat: p.lat,
                lng: p.lng,
                color: placeColor[p.category],
                title: `${placeEmoji[p.category]} ${p.name}`,
                sub: `${placeLabel[p.category]} · ${p.address}`,
                href: directionsUrl(p.name, p.address),
                external: true,
                kind: "place" as const,
              }))
            : [],
        ),
    [groups, places, active, womenOnly, beginner, showPlaces],
  );
  return (
    <div>
      {showFilters && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {sports.map((s) => {
            const on = active.includes(s);
            return (
              <button
                key={s}
                aria-pressed={on}
                onClick={() => setActive(on ? active.filter((x) => x !== s) : [...active, s])}
                className="chip border min-h-10 px-3.5 py-1.5 text-sm"
                style={on ? { background: sportColor[s], color: "#fff", borderColor: sportColor[s] } : { borderColor: "#0002" }}
              >
                {sportEmoji[s]} {sportLabel[s]}
              </button>
            );
          })}
          <label className="chip min-h-10 cursor-pointer gap-2 border border-black/10 px-3.5 py-1.5 text-sm"><input type="checkbox" checked={beginner} onChange={(e) => setBeginner(e.target.checked)} /> Beginner-friendly</label>
          <label className="chip min-h-10 cursor-pointer gap-2 border border-black/10 px-3.5 py-1.5 text-sm"><input type="checkbox" checked={womenOnly} onChange={(e) => setWomenOnly(e.target.checked)} /> Women only</label>
          {places.length > 0 && (
            <label className="chip min-h-10 cursor-pointer gap-2 border border-black/10 px-3.5 py-1.5 text-sm"><input type="checkbox" checked={showPlaces} onChange={(e) => setShowPlaces(e.target.checked)} /> 🔧 Shops &amp; pools</label>
          )}
          <span className="ml-auto text-xs text-muted">{pins.length} pins</span>
        </div>
      )}
      <Map pins={pins} height={height} />
    </div>
  );
}
