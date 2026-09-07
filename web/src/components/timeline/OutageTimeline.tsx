"use client";

import type { Campus, CampusSchedule } from "@/lib/api";
import { DAY_MINUTES, timeToMinutes } from "@/lib/time";

type Props = {
  campuses: Campus[];
  schedule: CampusSchedule[];
  time: number; // scrubber position in minutes
};

const pct = (minutes: number) => `${(minutes / DAY_MINUTES) * 100}%`;
const TICKS = ["00:00", "06:00", "12:00", "18:00", "24:00"];

export default function OutageTimeline({ campuses, schedule, time }: Props) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h2 className="mb-3 text-base font-semibold">Today&apos;s outages</h2>

      <div className="flex flex-col gap-2">
        {campuses.map((campus) => {
          const outages = schedule.find((s) => s.campusId === campus.id)?.outages ?? [];
          return (
            <div key={campus.id} className="flex items-center gap-3 text-sm">
              <span className="w-36 shrink-0 truncate text-slate-300">{campus.name}</span>
              <div className="relative h-6 flex-1 overflow-hidden rounded bg-emerald-700/50">
                {outages.map((o) => (
                  <div
                    key={o.start}
                    title={`Off ${o.start}–${o.end}`}
                    className="absolute inset-y-0 bg-red-600"
                    style={{
                      left: pct(timeToMinutes(o.start)),
                      width: pct(timeToMinutes(o.end) - timeToMinutes(o.start)),
                    }}
                  />
                ))}
                <div
                  className="absolute inset-y-0 w-0.5 bg-white"
                  style={{ left: pct(time) }}
                />
              </div>
            </div>
          );
        })}

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="w-36 shrink-0" />
          <div className="flex flex-1 justify-between font-mono">
            {TICKS.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
