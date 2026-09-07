"use client";

import type { Campus } from "@/lib/api";

export type PlanFormValues = { home: string; start: string; end: string };

type Props = {
  campuses: Campus[];
  values: PlanFormValues;
  onChange: (values: PlanFormValues) => void;
  onSubmit: () => void;
};

const fieldClass =
  "rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 w-full";

export default function PlanForm({ campuses, values, onChange, onSubmit }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-3 text-sm"
    >
      <h2 className="text-base font-semibold">My plan</h2>

      <label className="flex flex-col gap-1">
        <span className="text-slate-400">I am at</span>
        <select
          value={values.home}
          onChange={(e) => onChange({ ...values, home: e.target.value })}
          className={fieldClass}
        >
          {campuses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Need power from</span>
          <input
            type="time"
            step={900}
            value={values.start}
            onChange={(e) => onChange({ ...values, start: e.target.value })}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">until</span>
          <input
            type="time"
            step={900}
            value={values.end}
            onChange={(e) => onChange({ ...values, end: e.target.value })}
            className={fieldClass}
          />
        </label>
      </div>

      <button
        type="submit"
        className="rounded-md bg-sky-500 px-3 py-2 font-semibold text-slate-950 hover:bg-sky-400"
      >
        Plan my move
      </button>
    </form>
  );
}
