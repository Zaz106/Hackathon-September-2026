"use client";

import { minutesToTime } from "@/lib/time";

type Props = {
  value: number; // minutes since midnight
  onChange: (minutes: number) => void;
};

export default function TimeScrubber({ value, onChange }: Props) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="flex justify-between text-slate-400">
        <span>Time of day</span>
        <span className="font-mono text-slate-100">{minutesToTime(value)}</span>
      </span>
      <input
        type="range"
        min={0}
        max={1439}
        step={15}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-sky-400"
      />
    </label>
  );
}
