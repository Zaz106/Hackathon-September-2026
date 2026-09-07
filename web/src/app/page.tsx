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

const CampusMap = dynamic(() => import("@/components/map/CampusMap"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-slate-500">Loading map…</div>,
});

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export default function Home() {
  // Demo defaults: stage 4, 10:00, home Sandton, window 10:00-14:00.
  const [stage, setStage] = useState(4);
  const [time, setTime] = useState(600);
  const [form, setForm] = useState<PlanFormValues>({ home: "sandton", start: "10:00", end: "14:00" });
  const [planRequest, setPlanRequest] = useState(0); // bumped by the form's submit button

  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [schedule, setSchedule] = useState<CampusSchedule[]>([]);
  const [statuses, setStatuses] = useState<CampusStatus[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  useEffect(() => {
    getCampuses().then(setCampuses).catch((e) => setApiError(errorText(e)));
  }, []);

  // Stage or time changed: refetch status + schedule, debounced for the slider.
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
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [stage, time]);

  // Plan form changed (or submitted), or stage changed: refetch the plan.
  useEffect(() => {
    let cancelled = false;
    getPlan(form.home, form.start, form.end, stage)
      .then((nextPlan) => {
        if (cancelled) return;
        setPlan(nextPlan);
        setPlanError(null);
      })
      .catch((e) => !cancelled && setPlanError(errorText(e)));
    return () => {
      cancelled = true;
    };
  }, [form, stage, planRequest]);

  const targetId = plan && !plan.stayPut ? plan.fullyPowered[0]?.campusId : undefined;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Emeris Cross-Campus Load-Shedding Planner</h1>
        <p className="text-sm text-slate-400">
          I&apos;m at campus X and need power for a few hours today. Which Emeris campus should I go to?
        </p>
        {apiError && (
          <p className="rounded-md bg-red-900/50 px-3 py-2 text-sm text-red-300">
            Cannot reach the API: {apiError}
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
        <section className="flex flex-col gap-5 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <StageSelect value={stage} onChange={setStage} />
          <TimeScrubber value={time} onChange={setTime} />
          <PlanForm
            campuses={campuses}
            values={form}
            onChange={setForm}
            onSubmit={() => setPlanRequest((n) => n + 1)}
          />
        </section>

        <section className="h-[420px] overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <CampusMap campuses={campuses} statuses={statuses} homeId={form.home} targetId={targetId} />
        </section>
      </div>

      <OutageTimeline campuses={campuses} schedule={schedule} time={time} />

      <PlanPanel
        plan={plan}
        campuses={campuses}
        window={{ start: form.start, end: form.end, stage }}
        error={planError}
      />
    </main>
  );
}
