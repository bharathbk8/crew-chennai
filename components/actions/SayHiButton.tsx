"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { sayHi } from "@/lib/actions";
import { config } from "@/lib/config";
import { Modal } from "./Modal";
import { handleResult } from "./handle";

const starters = [
  "Hi! I'm new to the group, would love a buddy for the next session.",
  "Hey, saw we're at a similar pace. Fancy a long run together this weekend?",
  "Hi! Are you going to the race too? Happy to share travel.",
];

export function SayHiButton({ handle, firstName, className = "btn-primary" }: { handle: string; firstName: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <>
      <button className={className} onClick={() => setOpen(true)}>👋 Say hi</button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Say hi to ${firstName}`}>
        <p className="mb-3 text-sm text-muted">
          {config.contactMode === "in_app"
            ? `Messages stay inside ${config.appName}. Your phone number is never shared.`
            : "Once you both say hi, you'll see each other's WhatsApp link."}
        </p>
        <div className="mb-3 flex flex-col gap-2">
          {starters.map((s) => (
            <button key={s} onClick={() => setText(s)} className="rounded-xl border border-black/10 px-3 py-2 text-left text-sm hover:bg-sand-100">
              {s}
            </button>
          ))}
        </div>
        <textarea className="input min-h-24" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a short, friendly hello…" />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-muted">Meet first at a group session or a public place.</span>
          <button
            className="btn-primary"
            disabled={busy || text.trim().length < 2}
            onClick={async () => {
              setBusy(true);
              const r = await sayHi(handle, text.trim());
              if (handleResult(r, `Sent to ${firstName}`, router)) {
                setOpen(false);
                setText("");
              }
              setBusy(false);
            }}
          >
            Send
          </button>
        </div>
      </Modal>
    </>
  );
}
