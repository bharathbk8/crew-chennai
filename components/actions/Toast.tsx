"use client";
import { useEffect, useState } from "react";

export function toast(msg: string) {
  window.dispatchEvent(new CustomEvent("crew-toast", { detail: msg }));
}

export function Toaster() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setMsg((e as CustomEvent).detail);
      clearTimeout(t);
      t = setTimeout(() => setMsg(null), 3500);
    };
    window.addEventListener("crew-toast", on);
    return () => window.removeEventListener("crew-toast", on);
  }, []);
  if (!msg) return null;
  return (
    <div className="fixed inset-x-0 bottom-6 z-[2000] flex justify-center px-4" role="status">
      <div className="rounded-full bg-ink px-5 py-2.5 text-sm text-white shadow-lg">{msg}</div>
    </div>
  );
}
