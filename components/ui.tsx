import Link from "next/link";
import type { Sport, Level, Profile, Group } from "@/lib/types";
import { sportColor, sportEmoji, sportShort, levelLabel, initials, hashColor } from "@/lib/format";

export function SportChip({ sport }: { sport: Sport }) {
  return (
    <span className="chip" style={{ background: sportColor[sport] + "18", color: sportColor[sport] }}>
      {sportEmoji[sport]} {sportShort[sport]}
    </span>
  );
}

export function LevelChip({ level }: { level: Level }) {
  const c = level === "beginner" ? "bg-emerald-50 text-emerald-700" : level === "intermediate" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700";
  return <span className={`chip ${c}`}>{levelLabel[level]}</span>;
}

export function Tag({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "pink" | "green" | "blue" }) {
  const c = { neutral: "bg-black/5 text-ink", pink: "bg-pink-50 text-pink-700", green: "bg-emerald-50 text-emerald-700", blue: "bg-sky-50 text-sky-700" }[tone];
  return <span className={`chip ${c}`}>{children}</span>;
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, background: hashColor(name), fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function GroupMark({ group, size = 48 }: { group: Group; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-xl text-white"
      style={{ width: size, height: size, background: group.color, fontSize: size * 0.45 }}
      aria-hidden
    >
      {sportEmoji[group.sports[0]]}
    </span>
  );
}

export function PersonLink({ p, sub }: { p: Profile; sub?: React.ReactNode }) {
  return (
    <Link href={`/people/${p.handle}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-sand-100">
      <Avatar name={p.name} size={36} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">
          {p.name} {p.verified && <span title="Verified" className="text-sea">✓</span>}
        </span>
        {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
      </span>
    </Link>
  );
}

export function SectionHeader({ title, href, linkText = "See all", sub }: { title: string; href?: string; linkText?: string; sub?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="shrink-0 text-sm font-semibold text-brand-dark hover:underline">
          {linkText} →
        </Link>
      )}
    </div>
  );
}

export function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div>
      <div className="text-2xl font-bold tracking-tight sm:text-3xl">{value}</div>
      <div className="text-xs text-muted sm:text-sm">{label}</div>
    </div>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}
