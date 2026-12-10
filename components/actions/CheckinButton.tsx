"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleCheckin } from "@/lib/actions";
import { useMine } from "./useAuth";
import { handleResult } from "./handle";

export function CheckinButton({ sessionId, base }: { sessionId: string; base: number }) {
  const mine = useMine();
  const router = useRouter();
  const [local, setLocal] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const went = local ?? mine.checkins.includes(sessionId);
  return (
    <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
      <button
        disabled={busy}
        className={went ? "btn bg-emerald-600 text-white hover:bg-emerald-700" : "btn-ghost"}
        onClick={async () => {
          setBusy(true);
          if (handleResult(await toggleCheckin(sessionId, !went), went ? "Check-in removed" : "Nice one! Checked in.", router)) setLocal(!went);
          setBusy(false);
        }}
      >
        {went ? "✓ I went" : "I went"}
      </button>
      <span className="text-xs text-muted">{base + (went ? 1 : 0)} checked in</span>
    </div>
  );
}
