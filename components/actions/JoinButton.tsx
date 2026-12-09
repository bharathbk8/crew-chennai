"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleJoin } from "@/lib/actions";
import { useMine } from "./useAuth";
import { handleResult } from "./handle";

export function JoinButton({ slug, womenOnly }: { slug: string; womenOnly: boolean }) {
  const demo = useMine();
  const router = useRouter();
  const [local, setLocal] = useState<boolean | null>(null);
  const joined = local ?? demo.joined.includes(slug);
  const [busy, setBusy] = useState(false);
  return (
    <button
      disabled={busy}
      className={joined ? "btn-ghost" : "btn-primary px-6"}
      onClick={async () => {
        setBusy(true);
        const r = await toggleJoin(slug, !joined);
        const msg = joined ? "You left the group" : womenOnly ? "Request sent. A coordinator will verify you before adding you." : "Welcome to the group!";
        if (handleResult(r, msg, router)) setLocal(!joined);
        setBusy(false);
      }}
    >
      {joined ? (womenOnly ? "Requested · undo" : "✓ Joined · leave") : womenOnly ? "Request to join" : "Join group"}
    </button>
  );
}
