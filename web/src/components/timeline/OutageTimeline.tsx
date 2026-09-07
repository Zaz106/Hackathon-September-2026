"use client";

import { useEffect, useRef, useState } from "react";
import type { Campus, CampusSchedule } from "@/lib/api";
import { DAY_MINUTES, timeToMinutes } from "@/lib/time";
import "./OutageTimeline.css";

type Props = {
  campuses:          Campus[];
  schedule:          CampusSchedule[];
  time:              number;
  onTimeChange?:     (minutes: number) => void;  // click bar → jump time scrubber
  planStart?:        number;                      // minutes — solid left handle
  planEnd?:          number;                      // minutes — solid right handle
  onPlanStartChange?: (minutes: number) => void;
  onPlanEndChange?:   (minutes: number) => void;
};

const pct  = (minutes: number) => `${(minutes / DAY_MINUTES) * 100}%`;
const TICKS = ["00:00", "06:00", "12:00", "18:00", "24:00"];
const SNAP  = 0.018; // fraction of bar width; ~26 px at 1440 px-wide bar

/** Convert a mouse clientX into minutes (snapped to 15 min). */
function minsFrom(clientX: number, bar: HTMLElement): number {
  const rect  = bar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  return Math.min(1440, Math.round((ratio * DAY_MINUTES) / 15) * 15);
}

export default function OutageTimeline({
  campuses, schedule, time, onTimeChange,
  planStart, planEnd, onPlanStartChange, onPlanEndChange,
}: Props) {
  // ── Drag state ──────────────────────────────────────────────────────────
  const [dragging, setDragging] = useState<"start" | "end" | null>(null);
  const dragBarRef = useRef<HTMLElement | null>(null);

  // Add/remove window-level listeners only while dragging
  useEffect(() => {
    if (!dragging) return;

    const onMove = (e: MouseEvent) => {
      const bar = dragBarRef.current;
      if (!bar) return;
      const mins = minsFrom(e.clientX, bar);
      if (dragging === "start") {
        onPlanStartChange?.(Math.min(mins, (planEnd  ?? 1440) - 15));
      } else {
        onPlanEndChange?.(Math.max(mins, (planStart ?? 0) + 15));
      }
    };
    const onUp = () => { setDragging(null); dragBarRef.current = null; };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup",   onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup",   onUp);
    };
  }, [dragging, planStart, planEnd, onPlanStartChange, onPlanEndChange]);

  // ── Per-bar interaction (mousedown) ─────────────────────────────────────
  const handleBarDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar    = e.currentTarget;
    const rect   = bar.getBoundingClientRect();
    const snapPx = rect.width * SNAP;
    const pxOf   = (mins: number) => rect.left + (mins / DAY_MINUTES) * rect.width;

    // Snap to plan-start handle?
    if (onPlanStartChange && planStart !== undefined) {
      if (Math.abs(e.clientX - pxOf(planStart)) <= snapPx) {
        dragBarRef.current = bar;
        setDragging("start");
        e.preventDefault();
        return;
      }
    }
    // Snap to plan-end handle?
    if (onPlanEndChange && planEnd !== undefined) {
      if (Math.abs(e.clientX - pxOf(planEnd)) <= snapPx) {
        dragBarRef.current = bar;
        setDragging("end");
        e.preventDefault();
        return;
      }
    }
    // Otherwise: jump the time scrubber
    if (onTimeChange) {
      onTimeChange(minsFrom(e.clientX, bar));
    }
  };

  const isInteractive = !!(onTimeChange || onPlanStartChange || onPlanEndChange);

  return (
    <section className="timeline">
      <h2 className="timeline__title">Today&apos;s outages</h2>

      <div className={`timeline__rows${dragging ? " timeline__rows--dragging" : ""}`}>
        {campuses.map((campus) => {
          const outages = schedule.find((s) => s.campusId === campus.id)?.outages ?? [];
          return (
            <div key={campus.id} className="timeline__row">
              <span className="timeline__campus-name">{campus.name}</span>

              <div
                className={`timeline__bar${isInteractive ? " timeline__bar--interactive" : ""}`}
                onMouseDown={isInteractive ? handleBarDown : undefined}
              >
                {/* ── Outage (red) segments ────────────────────────────── */}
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

                {/* ── Plan window fill ─────────────────────────────────── */}
                {planStart !== undefined && planEnd !== undefined && (
                  <div
                    className="timeline__plan-window"
                    style={{ left: pct(planStart), width: pct(planEnd - planStart) }}
                  />
                )}

                {/* ── Time-of-day cursor (dashed) ──────────────────────── */}
                <div className="timeline__cursor" style={{ left: pct(time) }} />

                {/* ── Plan-start handle (solid, draggable) ─────────────── */}
                {planStart !== undefined && (
                  <div
                    className={`timeline__plan-handle timeline__plan-handle--start${dragging === "start" ? " timeline__plan-handle--active" : ""}`}
                    style={{ left: pct(planStart) }}
                  />
                )}

                {/* ── Plan-end handle (solid, draggable) ───────────────── */}
                {planEnd !== undefined && (
                  <div
                    className={`timeline__plan-handle timeline__plan-handle--end${dragging === "end" ? " timeline__plan-handle--active" : ""}`}
                    style={{ left: pct(planEnd) }}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* ── Tick labels ─────────────────────────────────────────────── */}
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
