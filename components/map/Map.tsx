"use client";
import dynamic from "next/dynamic";
export type { Pin } from "./LeafletMap";

export const Map = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="flex h-[480px] items-center justify-center rounded-2xl bg-sand-100 text-sm text-muted">Loading map…</div>,
});
