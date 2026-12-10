"use client";
import { toast } from "./Toast";

// Safety feature: send a friend or family member where and when you'll be.
export function ShareSession({ title, group, groupSlug, date, time, place, landmark, lat, lng }: {
  title: string; group: string; groupSlug: string; date: string; time: string; place: string; landmark: string; lat: number; lng: number;
}) {
  const share = async () => {
    const url = `${location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/groups/${groupSlug}/`;
    const text =
      `I'm going to "${title}" with ${group} on ${date} at ${time}.\n` +
      `Meeting point: ${place} (${landmark}).\n` +
      `Map: https://www.google.com/maps/search/?api=1&query=${lat},${lng}\n` +
      `Group: ${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} · ${group}`, text });
        return;
      } catch {
        /* cancelled: fall through to WhatsApp */
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    toast("Opening WhatsApp so you can send it to someone you trust");
  };
  return (
    <button onClick={share} className="text-xs font-medium text-muted underline hover:text-ink" title="Send the time and meeting point to someone you trust">
      📤 Share with a friend
    </button>
  );
}
