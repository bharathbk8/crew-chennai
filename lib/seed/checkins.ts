import type { Checkin } from "../types";
import { profiles } from "./profiles";
import { groupBySlug } from "./groups";
import { isoDate, nowInChennai } from "../format";

// SAMPLE check-ins ("I went") for the last 8 weeks, generated relative to
// today so group activity and streaks always look current.
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
}

export function generateCheckins(weeks = 8): Checkin[] {
  const today = nowInChennai();
  const out: Checkin[] = [];
  for (const p of profiles) {
    // How regular this person is: some turn up every week, some drift off.
    const loyalty = 0.25 + hash(p.handle) * 0.6;
    const dropOffWeek = hash(p.handle + "drop") < 0.2 ? Math.floor(hash(p.handle + "w") * 4) : -1;
    for (const slug of p.groups) {
      const g = groupBySlug[slug];
      if (!g) continue;
      for (let back = 1; back <= weeks * 7; back++) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
        const week = Math.floor((back - 1) / 7);
        if (dropOffWeek >= 0 && week < dropOffWeek) continue;
        g.schedule.forEach((slot, i) => {
          if (slot.day !== d.getDay()) return;
          if (hash(`${p.handle}|${slug}|${i}|${isoDate(d)}`) < loyalty * 0.55) out.push({ handle: p.handle, group: slug, date: isoDate(d) });
        });
      }
    }
  }
  return out;
}
