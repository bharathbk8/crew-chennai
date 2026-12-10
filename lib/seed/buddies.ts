import type { BuddyPost, Day, Sport } from "../types";
import { profiles } from "./profiles";

// SAMPLE "run buddy for the dark hours" posts: people looking for company on
// early-morning or late-evening runs and rides, when going alone feels unsafe.
const handWritten: BuddyPost[] = [
  { id: "b1", handle: "fathima-b", sport: "run", area: "anna-nagar", days: [1, 3, 5], time: "05:00", pace: "6:45 /km", distance: "6 km", note: "Easy loops of Tower Park before the kids wake up. Prefer a woman buddy.", wantsWoman: true },
  { id: "b2", handle: "vignesh-p", sport: "run", area: "sholinganallur", days: [2, 4], time: "20:30", pace: "6:00 /km", distance: "8 km", note: "After a late shift. Looking for someone on the OMR service lane, well-lit route only." },
  { id: "b3", handle: "harish-kumar", sport: "run", area: "velachery", days: [1, 3, 5], time: "04:45", pace: "6:15 /km", distance: "10 km", note: "Marathon build. Lake road is very dark before 5:30, would love company." },
  { id: "b4", handle: "lakshmi-n", sport: "run", area: "mylapore", days: [2, 4, 6], time: "05:15", pace: "Walk-run", distance: "4 km", note: "Walk-run around the tank. Happy to go slow!", wantsWoman: true },
  { id: "b5", handle: "senthil-kumar", sport: "cycle", area: "thiruvanmiyur", days: [3], time: "04:30", pace: "25 km/h", distance: "50 km", note: "Midweek ECR ride before work. Lights mandatory, I have spares." },
  { id: "b6", handle: "mohammed-irfan", sport: "run", area: "marina", days: [1, 2, 3, 4, 5], time: "19:30", pace: "5:45 /km", distance: "6 km", note: "Evening Marina runs after college. Service road is busy and safe till 9." },
];

const earlyNotes = [
  "Don't want to go alone in the dark. Happy to adjust time.",
  "New to the area, looking for a regular early-morning partner.",
  "Training for a half, easy pace before work.",
  "Prefer someone who can do 3 days a week before sunrise.",
];
const lateNotes = [
  "Evening sessions after work; stick to busy, lit roads.",
  "Can't do mornings. Looking for a regular after-office partner.",
  "Late finisher at work, would love company after dark.",
];
function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
const generated: BuddyPost[] = profiles
  .filter((p) => p.sports.includes("run") || p.sports.includes("cycle"))
  .filter((p) => hash(p.handle) % 4 === 0 && !handWritten.some((h) => h.handle === p.handle))
  .slice(0, 30)
  .map((p, i) => {
    const h = hash(p.handle);
    const sport: Sport = p.sports.includes("run") ? "run" : "cycle";
    const early = h % 3 !== 0;
    const days = ([1, 2, 3, 4, 5, 6, 0] as Day[]).filter((d, j) => (h >> j) % 2 === 0).slice(0, 4);
    return {
      id: `g${i}`,
      handle: p.handle,
      sport,
      area: p.area,
      days: days.length ? days : [2, 4],
      time: early ? ["04:30", "04:45", "05:00", "05:15", "05:30"][h % 5] : ["19:00", "19:30", "20:00", "20:30"][h % 4],
      pace: sport === "run" ? `${5 + (h % 3)}:${["00", "15", "30", "45"][h % 4]} /km` : `${22 + (h % 6)} km/h`,
      distance: sport === "run" ? `${5 + (h % 8)} km` : `${30 + (h % 5) * 10} km`,
      note: early ? earlyNotes[h % earlyNotes.length] : lateNotes[h % lateNotes.length],
    };
  });

export const buddyPosts: BuddyPost[] = [...handWritten, ...generated];
