import type { Sport, Level, Day } from "./types";

export const sportLabel: Record<Sport, string> = { run: "Running", cycle: "Cycling", swim: "Swimming", tri: "Triathlon" };
export const sportShort: Record<Sport, string> = { run: "Run", cycle: "Ride", swim: "Swim", tri: "Tri" };
export const sportEmoji: Record<Sport, string> = { run: "🏃", cycle: "🚴", swim: "🏊", tri: "🏅" };
export const sportColor: Record<Sport, string> = { run: "#ef6c35", cycle: "#1f77b4", swim: "#00897b", tri: "#7b1fa2" };
export const levelLabel: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
export const dayLabel: Record<Day, string> = { 0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday" };

// All dates are handled in Chennai time (IST, UTC+5:30).
const IST_OFFSET_MIN = 330;
export function nowInChennai(): Date {
  const now = new Date();
  return new Date(now.getTime() + (IST_OFFSET_MIN + now.getTimezoneOffset()) * 60000);
}
export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function prettyDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return parseIso(iso).toLocaleDateString("en-IN", opts);
}
export function daysUntil(iso: string): number {
  const today = parseIso(isoDate(nowInChennai()));
  return Math.round((parseIso(iso).getTime() - today.getTime()) / 86400000);
}
export function time12(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}
export function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}
export function hashColor(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 55% 45%)`;
}

import type { PlaceCategory } from "./types";
export const placeLabel: Record<PlaceCategory, string> = { bike: "Bike shops & service", running: "Running stores", sports: "Sports stores", pool: "Swimming pools", cafe: "Cycling cafés" };
export const placeEmoji: Record<PlaceCategory, string> = { bike: "🔧", running: "👟", sports: "🛒", pool: "🏊", cafe: "☕" };
export const placeColor: Record<PlaceCategory, string> = { bike: "#455a64", running: "#6d4c41", sports: "#37474f", pool: "#0277bd", cafe: "#8d6e63" };
export const directionsUrl = (name: string, address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${address}, Chennai`)}`;

// Straight-line distance in km between two points.
export function kmBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
