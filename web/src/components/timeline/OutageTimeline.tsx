"use client";

import type { Campus, CampusSchedule } from "@/lib/api";
import { DAY_MINUTES, timeToMinutes } from "@/lib/time";
import "./OutageTimeline.css";

type Props = {
  campuses: Campus[];
  schedule: CampusSchedule[];
  time: number;
  onTimeChange?: (minutes: number) => void; // click a bar to jump the scrubber
};

const pct = (minutes: number) => `${(minutes / DAY_MINUTES) * 100}%`;
const TICKS = ["00:00", "06:00", "12:00", "18:00", "24:00"];

function minutesFromClick(e: React.MouseEvent<HTMLDivElement>): number {
  const rect  = e.currentTarget.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  return Math.min(1439, Math.round((ratio * DAY_MINUTES) / 15) * 15);
}

export default function OutageTimeline({ campuses, schedule, time, onTimeChange }: Props) {
  return (
    <section className="timeline">
      <h2 className="timeline__title">Today&apos;s outages</h2>

      <div className="timeline__rows">
        {campuses.map((campus) => {
          const outages = schedule.find((s) => s.campusId === campus.id)?.outages ?? [];
          return (
            <div key={campus.id} className="timeline__row">
              <span className="timeline__campus-name">{campus.name}</span>
              <div
                className={`timeline__bar${onTimeChange ? " timeline__bar--interactive" : ""}`}
                onClick={onTimeChange ? (e) => onTimeChange(minutesFromClick(e)) : undefined}
                title={onTimeChange ? "Click to jump to this time" : undefined}
              >
                {outages.map((o) => (
                  <div
                    key={o.start}
                    title={`Off ${o.start}–${o.end}`}
                    className="timeline__outage"
                    style={{
                      left:  pct(timeToMinutes(o.start)),
                      width: pct(timeToMinutes(o.end) - timeToMinutes(o.start)),
                    }}
                  />
                ))}
                <div className="timeline__cursor" style={{ left: pct(time) }} />
              </div>
            </div>
          );
        })}

        <div className="timeline__ticks">
          <span className="timeline__tick-spacer" />
          <div className="timeline__tick-labels">
            {TICKS.map((t) => <span key={t}>{t}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
