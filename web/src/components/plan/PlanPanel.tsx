"use client";

import type { Campus, Plan, RelocationOption } from "@/lib/api";
import "./PlanPanel.css";

type Props = {
  plan: Plan | null;
  campuses: Campus[];
  window: { start: string; end: string; stage: number };
  error: string | null;
};

export default function PlanPanel({ plan, campuses, window, error }: Props) {
  const nameOf = (id: string) => campuses.find((c) => c.id === id)?.name ?? id;

  if (error) {
    return (
      <section className="plan-panel">
        <p className="plan-panel__error">{error}</p>
      </section>
    );
  }
  if (!plan) {
    return (
      <section className="plan-panel">
        <p className="plan-panel__loading">Loading plan…</p>
      </section>
    );
  }

  const noPower = plan.fullyPowered.length === 0 && plan.partiallyPowered.length === 0;

  return (
    <section className="plan-panel">
      <h2 className="plan-panel__title">
        Plan for {nameOf(plan.from)}, {window.start}–{window.end}
        <span className="plan-panel__stage-badge">Stage {window.stage}</span>
      </h2>

      {plan.stayPut && (
        <p className="plan-panel__stay-put">
          Stay at {nameOf(plan.from)} — powered all window
        </p>
      )}

      {!plan.stayPut && noPower && (
        <p className="plan-panel__no-power">No campus is powered for this window</p>
      )}

      {plan.fullyPowered.length > 0 && (
        <OptionList
          title={plan.stayPut ? "Also powered for the whole window" : "Powered for the whole window"}
          options={plan.fullyPowered}
          nameOf={nameOf}
          highlightFirst={!plan.stayPut}
          describe={(o) => `powered until ${o.poweredUntil}`}
        />
      )}

      {plan.partiallyPowered.length > 0 && (
        <OptionList
          title="Powered for part of the window"
          options={plan.partiallyPowered}
          nameOf={nameOf}
          highlightFirst={false}
          describe={(o) => `powered ${o.poweredFrom}–${o.poweredUntil}`}
        />
      )}
    </section>
  );
}

type OptionListProps = {
  title: string;
  options: RelocationOption[];
  nameOf: (id: string) => string;
  highlightFirst: boolean;
  describe: (o: RelocationOption) => string;
};

function OptionList({ title, options, nameOf, highlightFirst, describe }: OptionListProps) {
  return (
    <div className="option-list">
      <h3 className="option-list__heading">{title}</h3>
      <ol className="option-list__items">
        {options.map((o, i) => (
          <li
            key={o.campusId}
            className={`option-item${highlightFirst && i === 0 ? " option-item--highlight" : ""}`}
          >
            <span>
              <span className="option-item__rank">#{i + 1}</span>
              <span className="option-item__name">{nameOf(o.campusId)}</span>
              {highlightFirst && i === 0 && (
                <span className="option-item__best">best</span>
              )}
            </span>
            <span className="option-item__info">
              {o.travelMinutes} min away · {describe(o)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
