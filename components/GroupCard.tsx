import Link from "next/link";
import type { Group } from "@/lib/types";
import { areaBySlug } from "@/lib/seed/areas";
import { GroupMark, SportChip, Tag } from "./ui";
import { dayLabel } from "@/lib/format";

export function GroupCard({ group }: { group: Group }) {
  const days = [...new Set(group.schedule.map((s) => dayLabel[s.day].slice(0, 3)))];
  return (
    <Link href={`/groups/${group.slug}`} className="card group flex flex-col gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start gap-3">
        <GroupMark group={group} />
        <div className="min-w-0">
          <h3 className="font-bold leading-tight group-hover:text-brand-dark">
            {group.name} {group.verified && <span title="Verified group" className="text-sea">✓</span>}
          </h3>
          <p className="text-sm text-muted">{areaBySlug[group.area]?.name ?? group.area}</p>
        </div>
      </div>
      <p className="line-clamp-2 text-sm">{group.tagline}</p>
      <div className="flex flex-wrap gap-1.5">
        {group.sports.map((s) => <SportChip key={s} sport={s} />)}
        {group.beginnerFriendly && <Tag tone="green">Beginner-friendly</Tag>}
        {group.womenOnly && <Tag tone="pink">Women only</Tag>}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-black/5 pt-3 text-xs text-muted">
        <span>{group.members} members</span>
        <span>{days.join(" · ")}</span>
      </div>
    </Link>
  );
}
