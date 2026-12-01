"use client";

import { useState } from "react";

type Props = {
  children: React.ReactNode;
  defaultSelected?: boolean;
  onChange?: (selected: boolean) => void;
  disabled?: boolean;
};

export function Chip({ children, defaultSelected = false, onChange, disabled = false }: Props) {
  const [selected, setSelected] = useState(defaultSelected);
  function toggle() {
    const next = !selected;
    setSelected(next);
    onChange?.(next);
  }
  return (
    <button
      type="button"
      className="kit-chip"
      aria-pressed={selected}
      disabled={disabled}
      onClick={toggle}
    >
      <span aria-hidden="true">{selected ? "✓" : "+"}</span>
      {children}
    </button>
  );
}
