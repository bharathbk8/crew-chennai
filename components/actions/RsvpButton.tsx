"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleRsvp } from "@/lib/actions";
import { useMine } from "./useAuth";
import { handleResult } from "./handle";

export function RsvpButton({ sessionId, baseGoing }: { sessionId: string; baseGoing: number }) {
  const demo = useMine();
  const router = useRouter();
  const [local, setLocal] = useState<boolean | null>(null);
  const going = local ?? demo.rsvps.includes(sessionId);
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
      <button
        disabled={busy}
        className={going ? "btn bg-emerald-600 text-white hover:bg-emerald-700" : "btn-primary"}
        onClick={async () => {
          setBusy(true);
          const r = await toggleRsvp(sessionId, !going);
          if (handleResult(r, going ? "RSVP removed" : "You're in! See you there.", router)) setLocal(!going);
          setBusy(false);
        }}
      >
        {going ? "✓ Going" : "I'm going"}
      </button>
      <span className="text-xs text-muted">{baseGoing + (going ? 1 : 0)} going</span>
    </div>
  );
}
