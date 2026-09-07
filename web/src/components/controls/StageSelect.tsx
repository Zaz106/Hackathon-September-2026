"use client";

type Props = {
  value: number;
  onChange: (stage: number) => void;
};

export default function StageSelect({ value, onChange }: Props) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-slate-400">Load-shedding stage</span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
      >
        {[1, 2, 3, 4, 5, 6].map((stage) => (
          <option key={stage} value={stage}>
            Stage {stage}
          </option>
        ))}
      </select>
    </label>
  );
}
