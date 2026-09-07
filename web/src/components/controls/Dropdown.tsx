"use client";

import { useEffect, useRef, useState } from "react";
import "./Dropdown.css";

export type DropdownOption = { value: string; label: string };

type Props = {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
};

export default function Dropdown({ options, value, onChange, label, placeholder = "Select…" }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  return (
    <div className="dropdown" ref={ref}>
      {label && <span className="dropdown__label">{label}</span>}
      <button
        type="button"
        className={`dropdown__trigger${open ? " dropdown__trigger--open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="dropdown__selected">{selected?.label ?? placeholder}</span>
        <svg className="dropdown__chevron" viewBox="0 0 10 6" aria-hidden>
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul className="dropdown__menu" role="listbox">
          {options.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`dropdown__option${o.value === value ? " dropdown__option--active" : ""}`}
              onClick={() => { onChange(o.value); setOpen(false); }}
            >
              {o.value === value && <span className="dropdown__check" aria-hidden>✓</span>}
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
