import type { Group, Profile } from "./types";
import { time12, dayLabel } from "./format";

// "First time? Here's what to expect": group-specific notes first, then
// sensible tips built from the group's own data.
export function firstTimeTips(g: Group, coordinators: Profile[]): string[] {
  const tips = [...(g.firstTime ?? [])];
  const easiest = [...g.schedule].sort((a, b) => ["beginner", "intermediate", "advanced"].indexOf(a.level) - ["beginner", "intermediate", "advanced"].indexOf(b.level))[0];
  const mp = g.meetingPoints[easiest?.meetingPoint ?? 0];
  if (easiest) tips.push(`Best first session: ${easiest.title} on ${dayLabel[easiest.day]} at ${time12(easiest.time)}${easiest.distance ? ` (${easiest.distance})` : ""}.`);
  if (mp) tips.push(`Arrive 10 minutes early at ${mp.name}: ${mp.landmark}.`);
  if (coordinators[0]) tips.push(`Ask for ${coordinators.map((c) => c.name.split(" ")[0]).join(" or ")} and say it's your first time. They'll introduce you and find you a pace buddy.`);
  if (g.beginnerFriendly) tips.push("Nobody gets dropped. If you need to walk or stop, that's completely fine.");
  else tips.push("This group trains hard. If you're new to the sport, try a beginner-friendly group first, or come along and do a shorter version.");
  if (g.womenOnly) tips.push("Women only. A coordinator will have a quick chat with you before your first session.");
  tips.push(g.free ? "It's free. You don't need to sign up to turn up." : `Cost: ${g.feeNote ?? "small fee"}.`);
  if (g.whatToBring[0]) tips.push(`Bring: ${g.whatToBring.slice(0, 3).join(", ")}.`);
  return tips;
}
