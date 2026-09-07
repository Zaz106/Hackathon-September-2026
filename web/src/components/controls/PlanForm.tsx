"use client";

import type { Campus } from "@/lib/api";
import "./PlanForm.css";

export type PlanFormValues = { home: string };

type Props = {
  campuses: Campus[];
  values: PlanFormValues;
  onChange: (values: PlanFormValues) => void;
};

export default function PlanForm({ campuses, values, onChange }: Props) {
  return (
    <div className="plan-form">
      <label className="plan-form__field">
        <span className="plan-form__field-label">I am at</span>
        <select
          value={values.home}
          onChange={(e) => onChange({ home: e.target.value })}
          className="plan-form__input"
        >
          {campuses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
