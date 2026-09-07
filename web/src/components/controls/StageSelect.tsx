"use client";

import Dropdown from "./Dropdown";
import "./StageSelect.css";

const STAGE_OPTIONS = [1, 2, 3, 4, 5, 6].map((s) => ({
  value: String(s),
  label: `Stage ${s}`,
}));

type Props = {
  value: number;
  onChange: (stage: number) => void;
};

export default function StageSelect({ value, onChange }: Props) {
  return (
    <div className="stage-select">
      <Dropdown
        label="Load-shedding stage"
        options={STAGE_OPTIONS}
        value={String(value)}
        onChange={(v) => onChange(Number(v))}
      />
    </div>
  );
}
