"use client";

import type { Campus } from "@/lib/api";
import "./PlanForm.css";

export type PlanFormValues = { home: string; start: string; end: string };

type Props = {
  campuses: Campus[];
  values: PlanFormValues;
  onChange: (values: PlanFormValues) => void;
  onSubmit: () => void;
};

export default function PlanForm({ campuses, values, onChange, onSubmit }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="plan-form"
    >
      <h2 className="plan-form__title">My plan</h2>

      <label className="plan-form__field">
        <span className="plan-form__field-label">I am at</span>
        <select
          value={values.home}
          onChange={(e) => onChange({ ...values, home: e.target.value })}
          className="plan-form__input"
        >
          {campuses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <div className="plan-form__time-grid">
        <label className="plan-form__field">
          <span className="plan-form__field-label">Need power from</span>
          <input
            type="time"
            step={900}
            value={values.start}
            onChange={(e) => onChange({ ...values, start: e.target.value })}
            className="plan-form__input"
          />
        </label>
        <label className="plan-form__field">
          <span className="plan-form__field-label">until</span>
          <input
            type="time"
            step={900}
            value={values.end}
            onChange={(e) => onChange({ ...values, end: e.target.value })}
            className="plan-form__input"
          />
        </label>
      </div>

      <button type="submit" className="plan-form__submit">
        Plan my move
      </button>
    </form>
  );
}
