"use client";

import type { Campus } from "@/lib/api";
import Dropdown from "./Dropdown";
import TimeScrubber from "./TimeScrubber";
import "./PlanForm.css";

type Props = {
  campuses: Campus[];
  home: string;
  onHomeChange: (home: string) => void;
  onLocationRequest: () => void;
  locationError: string | null;
  planStartMinutes: number;
  planEndMinutes: number;
  onPlanStartChange: (m: number) => void;
  onPlanEndChange: (m: number) => void;
};

export default function PlanForm({
  campuses,
  home,
  onHomeChange,
  onLocationRequest,
  locationError,
  planStartMinutes,
  planEndMinutes,
  onPlanStartChange,
  onPlanEndChange,
}: Props) {
  const campusOptions = campuses.map((c) => ({ value: c.id, label: c.name }));

  return (
    <div className="plan-form">
      {/* Campus selector */}
      <div className="plan-form__section">
        <Dropdown
          label="I am at"
          options={campusOptions}
          value={home}
          onChange={onHomeChange}
          placeholder="Select campus…"
        />
        <button
          type="button"
          className="plan-form__location-btn"
          onClick={onLocationRequest}
          title="Use your device location"
        >
          <span className="plan-form__location-dot" />
          Use my location
        </button>
        {locationError && <p className="plan-form__location-error">{locationError}</p>}
      </div>

      {/* Plan window sliders — constraints enforced in onChange only,
          no cross-dependent min/max HTML attributes to avoid thumb conflicts */}
      <div className="plan-form__section">
        <p className="plan-form__section-label">Plan window</p>
        <TimeScrubber
          label="Need power from"
          value={planStartMinutes}
          min={0}
          max={1425}
          onChange={(v) => onPlanStartChange(Math.min(v, planEndMinutes - 15))}
        />
        <TimeScrubber
          label="Until"
          value={planEndMinutes}
          min={15}
          max={1440}
          onChange={(v) => onPlanEndChange(Math.max(v, planStartMinutes + 15))}
        />
      </div>
    </div>
  );
}
