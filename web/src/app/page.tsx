"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  getCampuses,
  getPlan,
  getSchedule,
  getStatus,
  type Campus,
  type CampusSchedule,
  type CampusStatus,
  type Plan,
} from "@/lib/api";
import { minutesToTime } from "@/lib/time";
import StageSelect from "@/components/controls/StageSelect";
import TimeScrubber from "@/components/controls/TimeScrubber";
import PlanForm, { type PlanFormValues } from "@/components/controls/PlanForm";
import OutageTimeline from "@/components/timeline/OutageTimeline";
import PlanPanel from "@/components/plan/PlanPanel";
import "./page.css";

const CampusMap = dynamic(() => import("@/components/map/CampusMap"), {
  ssr: false,
  loading: () => (
    <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
      Loading map…
    </div>
  ),
});

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export default function Home() {
  const [stage, setStage] = useState(4);
  const [time, setTime] = useState(600); // minutes since midnight
  const [form, setForm] = useState<PlanFormValues>({ home: "sandton" });

  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [schedule, setSchedule] = useState<CampusSchedule[]>([]);
  const [statuses, setStatuses] = useState<CampusStatus[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  // Plan window is always: scrubber time → scrubber time + 4 hours (capped at 24:00)
  const planStart = minutesToTime(time);
  const planEnd   = minutesToTime(Math.min(time + 240, 1440));

  useEffect(() => {
    getCampuses().then(setCampuses).catch((e) => setApiError(errorText(e)));
  }, []);

  // Stage or time → refresh status (map colours) and schedule (timeline)
  useEffect(() => {
    let cancelled = false;
    const handle = setTimeout(() => {
      Promise.all([getStatus(stage, minutesToTime(time)), getSchedule(stage)])
        .then(([nextStatuses, nextSchedule]) => {
          if (cancelled) return;
          setStatuses(nextStatuses);
          setSchedule(nextSchedule);
          setApiError(null);
        })
        .catch((e) => !cancelled && setApiError(errorText(e)));
    }, 150);
    return () => { cancelled = true; clearTimeout(handle); };
  }, [stage, time]);

  // Home campus, scrubber time, or stage → refresh plan
  useEffect(() => {
    let cancelled = false;
    getPlan(form.home, planStart, planEnd, stage)
      .then((nextPlan) => {
        if (cancelled) return;
        setPlan(nextPlan);
        setPlanError(null);
      })
      .catch((e) => !cancelled && setPlanError(errorText(e)));
    return () => { cancelled = true; };
  }, [form.home, planStart, planEnd, stage]);

  const targetId = plan && !plan.stayPut ? plan.fullyPowered[0]?.campusId : undefined;

  return (
    <main className="page-main">
      <header className="page-header">
        <h1 className="page-title">Emeris Cross-Campus Load-Shedding Planner</h1>
        <p className="page-subtitle">
          I&apos;m at campus X and need power for the next few hours. Which Emeris campus should I go to?
        </p>
        {apiError && (
          <p className="page-api-error">Cannot reach the API: {apiError}</p>
        )}
      </header>

      <div className="page-grid">
        <section className="page-controls">
          <StageSelect value={stage} onChange={setStage} />
          <TimeScrubber value={time} onChange={setTime} />
          <PlanForm campuses={campuses} values={form} onChange={setForm} />
        </section>

        <section className="page-map">
          <CampusMap campuses={campuses} statuses={statuses} homeId={form.home} targetId={targetId} />
        </section>
      </div>

      <OutageTimeline campuses={campuses} schedule={schedule} time={time} />

      <PlanPanel
        plan={plan}
        campuses={campuses}
        window={{ start: planStart, end: planEnd, stage }}
        error={planError}
      />
    </main>
  );
}
