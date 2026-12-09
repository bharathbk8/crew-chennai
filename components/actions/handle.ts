"use client";
import { toast } from "./Toast";

type R = { ok: true; demo?: boolean } | { ok: false; error: string; needsLogin?: boolean };
export function handleResult(r: R, success: string, router?: { push: (u: string) => void }) {
  if (r.ok) {
    toast(r.demo ? `${success} (demo mode: saved on this device only)` : success);
    return true;
  }
  if (r.needsLogin) {
    toast("Please sign in first. It takes 10 seconds.");
    router?.push(`/login?next=${encodeURIComponent(location.pathname)}`);
    return false;
  }
  toast(`Something went wrong: ${r.error}`);
  return false;
}
