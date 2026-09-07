"use client";

import "./StageSelect.css";

type Props = {
  value: number;
  onChange: (stage: number) => void;
};

export default function StageSelect({ value, onChange }: Props) {
  return (
    <label className="stage-select">
      <span className="stage-select__label">Load-shedding stage</span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="stage-select__input"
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
