"use client";

import { minutesToTime } from "@/lib/time";
import "./TimeScrubber.css";

type Props = {
  value: number;
  onChange: (minutes: number) => void;
  label?: string;
  min?: number;
  max?: number;
};

export default function TimeScrubber({
  value,
  onChange,
  label = "Time of day",
  min = 0,
  max = 1439,
}: Props) {
  return (
    <div className="scrubber">
      <div className="scrubber__header">
        <span className="scrubber__label">{label}</span>
        <span className="scrubber__value">{minutesToTime(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={15}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="scrubber__input"
      />
    </div>
  );
}
