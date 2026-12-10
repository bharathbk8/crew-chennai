import type { Checkin } from "./types";
import { isoDate, nowInChennai, parseIso } from "./format";

// Monday-start week key, e.g. "2026-12-07".
export function weekKey(iso: string) {
  const d = parseIso(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoDate(d);
}

// Consecutive weeks (ending this week or last week) with at least one check-in.
export function streakWeeks(list: Checkin[]) {
  const weeks = new Set(list.map((c) => weekKey(c.date)));
  const now = nowInChennai();
  let cursor = parseIso(weekKey(isoDate(now)));
  if (!weeks.has(isoDate(cursor))) cursor.setDate(cursor.getDate() - 7); // this week not started yet
  let n = 0;
  while (weeks.has(isoDate(cursor))) {
    n++;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 7);
  }
  return n;
}

export function lastNWeeks(n: number): string[] {
  const now = nowInChennai();
  const start = parseIso(weekKey(isoDate(now)));
  return Array.from({ length: n }, (_, i) => isoDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() - 7 * (n - 1 - i))));
}

export function groupActivity(list: Checkin[], group: string, weeks = 8) {
  const mine = list.filter((c) => c.group === group);
  const keys = lastNWeeks(weeks);
  const perWeek = keys.map((k) => mine.filter((c) => weekKey(c.date) === k).length);
  const cutoff = keys[keys.length - 4];
  const recent = mine.filter((c) => c.date >= cutoff);
  return { perWeek, weekKeys: keys, last4: recent.length, activePeople: new Set(recent.map((c) => c.handle)).size };
}
