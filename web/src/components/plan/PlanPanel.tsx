"use client";

import { useState } from "react";
import type { Campus, Plan, RelocationOption } from "@/lib/api";

type Props = {
  plan: Plan | null;
  campuses: Campus[];
  window: { start: string; end: string; stage: number };
  error: string | null;
};

export default function PlanPanel({ plan, campuses, window, error }: Props) {
  const [copied, setCopied] = useState(false);
  const nameOf = (id: string) => campuses.find((c) => c.id === id)?.name ?? id;

  if (error) {
    return (
      <Panel>
        <p className="text-red-400">{error}</p>
      </Panel>
    );
  }
  if (!plan) {
    return (
      <Panel>
        <p className="text-slate-400">Loading plan…</p>
      </Panel>
    );
  }

  const noPower = plan.fullyPowered.length === 0 && plan.partiallyPowered.length === 0;

  const copyPlan = async () => {
    await navigator.clipboard.writeText(planToText(plan, nameOf, window));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Panel>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">
          Plan for {nameOf(plan.from)}, {window.start}–{window.end}, stage {window.stage}
        </h2>
        <button
          type="button"
          onClick={copyPlan}
          className="rounded-md border border-slate-700 px-3 py-1 text-sm text-slate-300 hover:bg-slate-800"
        >
          {copied ? "Copied" : "Copy plan as text"}
        </button>
      </div>

      {plan.stayPut && (
        <p className="mb-3 rounded-md bg-emerald-900/50 px-3 py-2 text-emerald-300">
          Stay at {nameOf(plan.from)} — powered all window
        </p>
      )}

      {!plan.stayPut && noPower && (
        <p className="rounded-md bg-red-900/50 px-3 py-2 text-red-300">
          No campus is powered for this window
        </p>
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
    </Panel>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <section className="rounded-xl border border-slate-800 bg-slate-900 p-4">{children}</section>;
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
    <div className="mb-3">
      <h3 className="mb-1 text-sm text-slate-400">{title}</h3>
      <ol className="flex flex-col gap-1">
        {options.map((o, i) => (
          <li
            key={o.campusId}
            className={`flex items-center justify-between rounded-md px-3 py-2 ${
              highlightFirst && i === 0 ? "bg-sky-900/60 ring-1 ring-sky-500" : "bg-slate-800"
            }`}
          >
            <span>
              <span className="mr-2 font-mono text-slate-500">#{i + 1}</span>
              <span className="font-semibold">{nameOf(o.campusId)}</span>
              {highlightFirst && i === 0 && (
                <span className="ml-2 text-xs uppercase text-sky-300">best</span>
              )}
            </span>
            <span className="text-sm text-slate-300">
              {o.travelMinutes} min away · {describe(o)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function planToText(
  plan: Plan,
  nameOf: (id: string) => string,
  window: { start: string; end: string; stage: number },
): string {
  const lines = [`Plan from ${nameOf(plan.from)}, ${window.start}-${window.end}, stage ${window.stage}`];
  if (plan.stayPut) lines.push(`Stay at ${nameOf(plan.from)} - powered all window`);
  plan.fullyPowered.forEach((o, i) =>
    lines.push(`${i + 1}. ${nameOf(o.campusId)} - ${o.travelMinutes} min - powered until ${o.poweredUntil}`),
  );
  if (plan.partiallyPowered.length > 0) lines.push("Partially powered:");
  plan.partiallyPowered.forEach((o) =>
    lines.push(`- ${nameOf(o.campusId)} - ${o.travelMinutes} min - powered ${o.poweredFrom}-${o.poweredUntil}`),
  );
  if (!plan.stayPut && plan.fullyPowered.length === 0 && plan.partiallyPowered.length === 0) {
    lines.push("No campus is powered for this window");
  }
  return lines.join("\n");
}
