"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { report } from "@/lib/actions";
import { Modal } from "./Modal";
import { handleResult } from "./handle";

const reasons = ["Fake or impersonation", "Harassment or unwanted messages", "Unsafe meeting place or behaviour", "Spam or selling", "Something else"];

export function ReportButton({ kind, id, label = "Report" }: { kind: "profile" | "group" | "message"; id: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(reasons[0]);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <>
      <button className="text-xs text-muted underline hover:text-red-700" onClick={() => setOpen(true)}>⚑ {label}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Report this ${kind}`}>
        <p className="mb-3 text-sm text-muted">Reports are private. A moderator reviews every one within 24 hours. If you are in danger, call 112.</p>
        <div className="mb-3 flex flex-col gap-1.5">
          {reasons.map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm">
              <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} /> {r}
            </label>
          ))}
        </div>
        <textarea className="input min-h-20" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="What happened? (optional)" maxLength={1000} />
        <div className="mt-3 flex justify-end">
          <button
            className="btn bg-red-600 text-white hover:bg-red-700"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              if (handleResult(await report({ kind, id }, reason, details), "Thanks. A moderator will look at this.", router)) setOpen(false);
              setBusy(false);
            }}
          >
            Send report
          </button>
        </div>
      </Modal>
    </>
  );
}
