"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
  getCampuses, getDays, getPlan, getSchedule,
  type Campus, type CampusSchedule, type CampusStatus, type DayInfo, type Plan,
} from "@/lib/api";
import { minutesToTime, timeToMinutes } from "@/lib/time";
import StageSelect from "@/components/controls/StageSelect";
import TimeScrubber from "@/components/controls/TimeScrubber";
import PlanForm from "@/components/controls/PlanForm";
import PlanPanel from "@/components/plan/PlanPanel";
import Dropdown from "@/components/controls/Dropdown";
import OutageTimeline from "@/components/timeline/OutageTimeline";
import "./page.css";

const CampusMap = dynamic(() => import("@/components/map/CampusMap"), {
  ssr: false,
  loading: () => <div className="page-map-loading">Loading map…</div>,
});

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));
const todayISO  = () => new Date().toISOString().slice(0, 10);

// ── Date label helpers (static — no state dependency) ─────────────────────
const DAYS_SHORT   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function formatDateLabel(dateStr: string, stageNum: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt        = new Date(y, m - 1, d);
  const isToday   = dt.toDateString() === new Date().toDateString();
  const prefix    = isToday
    ? 'Today'
    : `${DAYS_SHORT[dt.getDay()]} ${d} ${MONTHS_SHORT[m - 1]}`;
  return `${prefix}  ·  Stage ${stageNum}`;
}

export default function Home() {
  // ── State ─────────────────────────────────────────────────────────────────
  const [stage,           setStage]          = useState(4);
  const [time,            setTime]           = useState(600);   // minutes since midnight
  const [home,            setHome]           = useState("sandton");
  const [planStartMin,    setPlanStartMin]   = useState(600);   // 10:00
  const [planEndMin,      setPlanEndMin]     = useState(840);   // 14:00
  const [selectedDate,    setSelectedDate]   = useState(() => todayISO());
  const [userLocation,    setUserLocation]   = useState<{ lat: number; lng: number } | null>(null);
  const [locationError,   setLocationError]  = useState<string | null>(null);

  const [campuses,  setCampuses]  = useState<Campus[]>([]);
  const [schedule,  setSchedule]  = useState<CampusSchedule[]>([]);
  const [days,      setDays]      = useState<DayInfo[]>([]);
  const [plan,      setPlan]      = useState<Plan | null>(null);
  const [apiError,  setApiError]  = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  const planStart = minutesToTime(planStartMin);
  const planEnd   = minutesToTime(Math.min(planEndMin, 1440));

  // ── Initial data load ──────────────────────────────────────────────────────
  useEffect(() => {
    getCampuses().then(setCampuses).catch((e) => setApiError(errorText(e)));
    getDays(60)
      .then((loaded) => {
        setDays(loaded);
        // Start on today's stage
        const today = loaded.find((d) => d.date === todayISO());
        if (today) setStage(today.stage);
      })
      .catch(console.error);
  }, []);

  // ── Fetch schedule when stage changes (date change updates stage first) ────
  useEffect(() => {
    let cancelled = false;
    getSchedule(stage)
      .then((s) => { if (!cancelled) { setSchedule(s); setApiError(null); } })
      .catch((e) => { if (!cancelled) setApiError(errorText(e)); });
    return () => { cancelled = true; };
  }, [stage]);

  // ── Derive statuses from cached schedule + live time (zero API calls) ──────
  const statuses = useMemo<CampusStatus[]>(() =>
    campuses.map((c) => {
      const cs = schedule.find((s) => s.campusId === c.id);
      if (!cs) return { campusId: c.id, powered: true, nextChange: null };

      const powered = !cs.outages.some(
        (o) => timeToMinutes(o.start) <= time && time < timeToMinutes(o.end),
      );

      let nextChange: string | null = null;
      if (powered) {
        const nxt = cs.outages.find((o) => timeToMinutes(o.start) > time);
        nextChange = nxt?.start ?? null;
      } else {
        const cur = cs.outages.find(
          (o) => timeToMinutes(o.start) <= time && time < timeToMinutes(o.end),
        );
        nextChange = cur?.end ?? null;
      }
      return { campusId: c.id, powered, nextChange };
    }),
    [campuses, schedule, time],
  );

  // ── Fetch plan when window / home / stage changes ─────────────────────────
  useEffect(() => {
    if (planStartMin >= planEndMin) return;
    let cancelled = false;
    getPlan(home, planStart, planEnd, stage)
      .then((p) => { if (!cancelled) { setPlan(p); setPlanError(null); } })
      .catch((e) => { if (!cancelled) setPlanError(errorText(e)); });
    return () => { cancelled = true; };
  }, [home, planStart, planEnd, planStartMin, planEndMin, stage]);

  // ── Date picker → auto-select preset stage ────────────────────────────────
  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    const info = days.find((d) => d.date === date);
    if (info) setStage(info.stage);
  };

  // ── Live location ─────────────────────────────────────────────────────────
  const handleLocationRequest = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationError(null);
      },
      () => setLocationError("Could not get location — please allow access."),
    );
  };

  const targetId = plan && !plan.stayPut ? plan.fullyPowered[0]?.campusId : undefined;

  // ── Build date dropdown options ────────────────────────────────────────────
  const dateOptions = days.map((d) => ({
    value: d.date,
    label: formatDateLabel(d.date, d.stage),
  }));

  return (
    <main className="page-main">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="page-header">
        <div>
          <h1 className="page-title">Emeris Campus Planner</h1>
          <p className="page-subtitle">
            Which campus has power for your study window?
          </p>
        </div>
        {apiError && <p className="page-api-error">API error: {apiError}</p>}
      </header>

      {/* ── Map (full width, prominent) ──────────────────────────────────── */}
      <section className="page-map-wrap">
        <CampusMap
          campuses={campuses}
          statuses={statuses}
          homeId={home}
          targetId={targetId}
          userLocation={userLocation}
        />
      </section>

      {/* ── Date + Stage bar (below map) ─────────────────────────────────── */}
      <div className="page-date-bar">
        <div className="page-date-bar__field">
          <Dropdown
            label="Date"
            options={dateOptions}
            value={selectedDate}
            onChange={handleDateChange}
            placeholder="Select date…"
          />
        </div>
        <div className="page-date-bar__field page-date-bar__field--stage">
          <StageSelect value={stage} onChange={setStage} />
        </div>
      </div>

      {/* ── Today's outage timeline ───────────────────────────────────────── */}
      <section className="page-timeline-wrap">
        <OutageTimeline
          campuses={campuses}
          schedule={schedule}
          time={time}
          onTimeChange={setTime}
          planStart={planStartMin}
          planEnd={planEndMin}
          onPlanStartChange={(v) => setPlanStartMin(Math.min(v, planEndMin - 15))}
          onPlanEndChange={(v) => setPlanEndMin(Math.max(v, planStartMin + 15))}
        />
      </section>

      {/* ── Bottom grid: controls + plan ─────────────────────────────────── */}
      <div className="page-bottom-grid">
        <section className="page-controls">
          <TimeScrubber label="Time of day" value={time} onChange={setTime} />

          <div className="page-controls__divider" />

          <PlanForm
            campuses={campuses}
            home={home}
            onHomeChange={setHome}
            onLocationRequest={handleLocationRequest}
            locationError={locationError}
            planStartMinutes={planStartMin}
            planEndMinutes={planEndMin}
            onPlanStartChange={setPlanStartMin}
            onPlanEndChange={setPlanEndMin}
          />
        </section>

        <PlanPanel
          plan={plan}
          campuses={campuses}
          window={{ start: planStart, end: planEnd, stage }}
          error={planError}
        />
      </div>
    </main>
  );
}
