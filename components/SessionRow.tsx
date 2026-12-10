import Link from "next/link";
import type { Session } from "@/lib/types";
import { areaBySlug } from "@/lib/seed/areas";
import { prettyDate, time12 } from "@/lib/format";
import { LevelChip, SportChip, Tag } from "./ui";
import { RsvpButton } from "./actions/RsvpButton";
import { CheckinButton } from "./actions/CheckinButton";
import { ShareSession } from "./actions/ShareSession";

export function SessionRow({ s, showDate, past, checkins = 0 }: { s: Session; showDate?: string; past?: boolean; checkins?: number }) {
  const mp = s.group.meetingPoints[s.slot.meetingPoint] ?? s.group.meetingPoints[0];
  const night = Number(s.slot.time.slice(0, 2)) < 6 || Number(s.slot.time.slice(0, 2)) >= 19;
  return (
    <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="w-24 shrink-0">
        <div className="text-lg font-bold">{time12(s.slot.time)}</div>
        {showDate && <div className="text-xs text-muted">{showDate}</div>}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{s.slot.title}</span>
          <SportChip sport={s.slot.sport} />
          <LevelChip level={s.slot.level} />
          {(s.slot.womenOnly || s.group.womenOnly) && <Tag tone="pink">Women only</Tag>}
          {night && !past && <Tag>🌙 In the dark: wear reflectives</Tag>}
        </div>
        <div className="mt-1 text-sm text-muted">
          <Link href={`/groups/${s.group.slug}`} className="font-medium text-ink hover:text-brand-dark">{s.group.name}</Link>
          {" · "}📍 {mp.name}, {areaBySlug[mp.area]?.name}
          {s.slot.distance && <> · {s.slot.distance}</>}
          {s.slot.pace && <> · {s.slot.pace}</>}
        </div>
        {s.slot.notes && <div className="mt-1 text-xs text-muted">{s.slot.notes}</div>}
        {!past && (
          <div className="mt-1.5">
            <ShareSession
              title={s.slot.title} group={s.group.name} groupSlug={s.group.slug}
              date={prettyDate(s.date, { weekday: "long", day: "numeric", month: "short" })} time={time12(s.slot.time)}
              place={mp.name} landmark={mp.landmark} lat={mp.lat} lng={mp.lng}
            />
          </div>
        )}
      </div>
      {past ? <CheckinButton sessionId={s.id} base={checkins} /> : <RsvpButton sessionId={s.id} baseGoing={s.going} />}
    </div>
  );
}
