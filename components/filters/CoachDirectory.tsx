"use client";
import { useMemo, useState } from "react";
import type { Coach, CoachRole } from "@/lib/types";
import { Avatar, Tag } from "@/components/ui";
import { SayHiButton } from "@/components/actions/SayHiButton";
import { areas, areaBySlug } from "@/lib/seed/areas";
import Link from "next/link";

export const roleLabel: Record<CoachRole, string> = {
  running: "🏃 Running coaches", swim: "🏊 Swim coaches", triathlon: "🏅 Triathlon coaches", cycling: "🚴 Cycling & bike fit",
  physio: "🩺 Physios", nutrition: "🥗 Nutrition", strength: "🏋️ Strength & mobility",
};

export function CoachDirectory({ coaches }: { coaches: Coach[] }) {
  const [role, setRole] = useState<CoachRole | "all">("all");
  const [area, setArea] = useState("all");
  const [mode, setMode] = useState<"any" | "in person" | "online">("any");
  const [freeIntro, setFreeIntro] = useState(false);
  const list = useMemo(
    () =>
      coaches
        .filter((c) => role === "all" || c.role === role)
        .filter((c) => area === "all" || c.areas.includes(area))
        .filter((c) => mode === "any" || c.mode.includes(mode))
        .filter((c) => !freeIntro || c.freeIntro),
    [coaches, role, area, mode, freeIntro],
  );
  const roles = Object.keys(roleLabel) as CoachRole[];
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">
        <button onClick={() => setRole("all")} className={`chip border min-h-10 px-3.5 py-1.5 text-sm text-sm ${role === "all" ? "bg-ink text-white" : "border-black/10"}`}>Everyone</button>
        {roles.map((r) => (
          <button key={r} onClick={() => setRole(r)} className={`chip border min-h-10 px-3.5 py-1.5 text-sm text-sm ${role === r ? "bg-ink text-white" : "border-black/10"}`}>{roleLabel[r]}</button>
        ))}
      </div>
      <div className="card mb-6 flex flex-wrap items-center gap-2 p-3 text-sm">
        <select aria-label="Area" className="input w-auto" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="all">Any area</option>
          {areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
        </select>
        <select aria-label="How you meet" className="input w-auto" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
          <option value="any">In person or online</option><option value="in person">In person</option><option value="online">Online</option>
        </select>
        <label className="flex items-center gap-2 px-2"><input type="checkbox" checked={freeIntro} onChange={(e) => setFreeIntro(e.target.checked)} /> Free intro chat</label>
        <span className="ml-auto text-muted">{list.length} listed</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => (
          <article key={c.handle} className="card flex flex-col gap-3 p-5">
            <div className="flex items-start gap-3">
              <Avatar name={c.name} size={52} />
              <div className="min-w-0 flex-1">
                <Link href={`/people/${c.handle}`} className="font-bold hover:text-brand-dark">{c.name}</Link>
                <div className="text-sm">{c.headline}</div>
                <div className="text-xs text-muted">{c.areas.map((a) => areaBySlug[a]?.name).join(", ")} · {c.mode.join(" & ")} · {c.yearsExperience} yrs</div>
              </div>
              <span className="chip bg-black/5 text-ink" title="Price band">{c.priceBand === "free" ? "Free" : c.priceBand}</span>
            </div>
            <p className="text-sm text-muted">{c.bio}</p>
            <div className="flex flex-wrap gap-1.5">{c.specialties.map((s) => <Tag key={s} tone="blue">{s}</Tag>)}</div>
            <div className="text-xs text-muted">🎓 {c.credentials.join(" · ")} · 🗣 {c.languages.join(", ")}</div>
            <div className="mt-auto flex items-center justify-between border-t border-black/5 pt-3">
              {c.freeIntro ? <Tag tone="green">Free intro chat</Tag> : <span />}
              <SayHiButton handle={c.handle} firstName={c.name.replace("Dr. ", "").split(" ")[0]} className="btn-ghost" />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
