"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { RaceNeed } from "@/lib/types";
import { addRaceEntry } from "@/lib/actions";
import { Modal } from "./Modal";
import { handleResult } from "./handle";
import { useMine } from "./useAuth";

const all: RaceNeed[] = ["training partner", "travel", "room share", "bike transport", "pacer", "carpool"];

export function RaceGoingButton({ race, raceName, distances }: { race: string; raceName: string; distances: string[] }) {
  const demo = useMine();
  const [open, setOpen] = useState(false);
  const [distance, setDistance] = useState(distances[0]);
  const [goal, setGoal] = useState("");
  const [needs, setNeeds] = useState<RaceNeed[]>([]);
  const [offering, setOffering] = useState<RaceNeed[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const going = demo.races.includes(race);
  const flip = (list: RaceNeed[], set: (l: RaceNeed[]) => void, v: RaceNeed) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  return (
    <>
      <button className={going ? "btn bg-emerald-600 text-white" : "btn-primary"} onClick={() => setOpen(true)}>
        {going ? "✓ You're going · edit" : "🙋 I'm going"}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Going to ${raceName}?`}>
        <div className="flex flex-col gap-3 text-sm">
          <label>
            Distance
            <select className="input mt-1" value={distance} onChange={(e) => setDistance(e.target.value)}>
              {distances.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label>
            Goal (optional)
            <input className="input mt-1" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Sub 2:00, finish smiling…" />
          </label>
          <fieldset>
            <legend className="mb-1">I'm looking for</legend>
            <div className="flex flex-wrap gap-1.5">
              {all.map((n) => (
                <button key={n} type="button" onClick={() => flip(needs, setNeeds, n)} className={`chip border ${needs.includes(n) ? "border-brand bg-brand-dark text-white" : "border-black/10"}`}>{n}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1">I can offer</legend>
            <div className="flex flex-wrap gap-1.5">
              {all.map((n) => (
                <button key={n} type="button" onClick={() => flip(offering, setOffering, n)} className={`chip border ${offering.includes(n) ? "border-sea bg-sea text-white" : "border-black/10"}`}>{n}</button>
              ))}
            </div>
          </fieldset>
          <textarea className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} placeholder="A short note: dates, pace, budget, seats in your car…" />
          <button
            className="btn-primary self-end"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              if (handleResult(await addRaceEntry({ race, distance, goal, needs, offering, note }), "You're on the list!", router)) setOpen(false);
              setBusy(false);
            }}
          >
            Post
          </button>
        </div>
      </Modal>
    </>
  );
}
