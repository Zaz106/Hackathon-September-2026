"use client";

import { minutesToTime } from "@/lib/time";
import "./TimeScrubber.css";

type Props = {
  value: number;
  onChange: (minutes: number) => void;
};

export default function TimeScrubber({ value, onChange }: Props) {
  return (
    <label className="scrubber">
      <span className="scrubber__header">
        <span>Time of day</span>
        <span className="scrubber__value">{minutesToTime(value)}</span>
      </span>
      <input
        type="range"
        min={0}
        max={1439}
        step={15}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="scrubber__input"
      />
    </label>
  );
}
