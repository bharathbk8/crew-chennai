"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Sport, Day } from "@/lib/types";
import { areas } from "@/lib/seed/areas";
import { config } from "@/lib/config";
import { proposeGroup } from "@/lib/actions";
import { handleResult } from "@/components/actions/handle";
import { dayLabel, sportEmoji, sportLabel } from "@/lib/format";

type Slot = { day: Day; time: string; title: string; level: "beginner" | "intermediate" | "advanced"; distance: string };

export function NewGroupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [sports, setSports] = useState<Sport[]>(["run"]);
  const [area, setArea] = useState(areas[0].slug);
  const [mpName, setMpName] = useState("");
  const [landmark, setLandmark] = useState("");
  const [beginner, setBeginner] = useState(true);
  const [womenOnly, setWomenOnly] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([{ day: 0, time: "05:30", title: "Sunday long run", level: "beginner", distance: "10 km" }]);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (done)
    return (
      <div className="card p-8 text-center">
        <div className="text-4xl">🎉</div>
        <h2 className="mt-2 text-xl font-bold">Thanks! Your group is in the queue.</h2>
        <p className="mt-1 text-muted">
          {config.groupCreation === "approval" ? "A volunteer moderator will check it (usually within a day) and it will go live on the map." : "It's live now."}
        </p>
      </div>
    );

  const submit = async () => {
    setBusy(true);
    const a = areas.find((x) => x.slug === area)!;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const r = await proposeGroup({
      slug,
      name,
      tagline,
      description,
      sports,
      area,
      meeting_points: [{ name: mpName, area, lat: a.lat, lng: a.lng, landmark }],
      schedule: slots.map((s) => ({ ...s, sport: sports[0], meetingPoint: 0 })),
      beginner_friendly: beginner,
      women_only: womenOnly,
      founded: new Date().getFullYear(),
      color: "#e2562b",
    });
    if (handleResult(r, "Group submitted", router)) setDone(true);
    setBusy(false);
  };

  return (
    <div className="card flex flex-col gap-5 p-6">
      <label className="text-sm font-medium">Group name<input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Kilpauk Morning Runners" /></label>
      <label className="text-sm font-medium">One-line tagline<input className="input mt-1" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Easy 5K loops, all paces welcome" /></label>
      <label className="text-sm font-medium">About the group<textarea className="input mt-1 min-h-28" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Who is it for? What's a typical session like?" /></label>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Sports</legend>
        <div className="flex flex-wrap gap-2">
          {(["run", "cycle", "swim", "tri"] as Sport[]).map((s) => (
            <button type="button" key={s} onClick={() => setSports(sports.includes(s) ? sports.filter((x) => x !== s) : [...sports, s])} className={`chip border min-h-10 px-3.5 py-1.5 text-sm ${sports.includes(s) ? "bg-ink text-white" : "border-black/10"}`}>
              {sportEmoji[s]} {sportLabel[s]}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium">Area
          <select className="input mt-1" value={area} onChange={(e) => setArea(e.target.value)}>{areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select>
        </label>
        <label className="text-sm font-medium">Meeting point<input className="input mt-1" value={mpName} onChange={(e) => setMpName(e.target.value)} placeholder="Tower Park east gate" /></label>
        <label className="text-sm font-medium">Landmark<input className="input mt-1" value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Next to the bus stop" /></label>
      </div>
      <p className="-mt-3 text-xs text-muted">Meeting points must be public, well-lit places. No home addresses.</p>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Weekly sessions</legend>
        <div className="flex flex-col gap-2">
          {slots.map((s, i) => (
            <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-[120px_100px_1fr_130px_90px_auto]">
              <select className="input" value={s.day} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? { ...x, day: Number(e.target.value) as Day } : x)))}>
                {([1, 2, 3, 4, 5, 6, 0] as Day[]).map((d) => <option key={d} value={d}>{dayLabel[d]}</option>)}
              </select>
              <input className="input" type="time" value={s.time} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))} />
              <input className="input" value={s.title} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="Session name" />
              <select className="input" value={s.level} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? { ...x, level: e.target.value as Slot["level"] } : x)))}>
                <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
              </select>
              <input className="input" value={s.distance} onChange={(e) => setSlots(slots.map((x, j) => (j === i ? { ...x, distance: e.target.value } : x)))} placeholder="10 km" />
              <button type="button" className="text-sm text-muted" onClick={() => setSlots(slots.filter((_, j) => j !== i))}>Remove</button>
            </div>
          ))}
          <button type="button" className="btn-ghost self-start" onClick={() => setSlots([...slots, { day: 6, time: "06:00", title: "", level: "beginner", distance: "" }])}>+ Add session</button>
        </div>
      </fieldset>
      <div className="flex flex-col gap-2 text-sm">
        <label className="flex gap-2"><input type="checkbox" checked={beginner} onChange={(e) => setBeginner(e.target.checked)} /> Beginner-friendly (nobody gets dropped)</label>
        <label className="flex gap-2"><input type="checkbox" checked={womenOnly} onChange={(e) => setWomenOnly(e.target.checked)} /> Women only (coordinators verify members)</label>
      </div>
      <button className="btn-primary self-end px-6" disabled={busy || !name || !mpName || !slots.length} onClick={submit}>
        {config.groupCreation === "approval" ? "Submit for review" : "Publish group"}
      </button>
    </div>
  );
}
