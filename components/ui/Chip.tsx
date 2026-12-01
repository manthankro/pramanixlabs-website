"use client";

type Props = {
  children: React.ReactNode;
  defaultSelected?: boolean;
  onChange?: (selected: boolean) => void;
  disabled?: boolean;
};

export function Chip({ children, defaultSelected = false, onChange, disabled = false }: Props) {
  return (
    <label className="kit-chip">
      <input
        type="checkbox"
        defaultChecked={defaultSelected}
        disabled={disabled}
        onChange={(event) => onChange?.(event.currentTarget.checked)}
      />
      <span className="kit-chip-indicator" aria-hidden="true">+</span>
      <span>{children}</span>
    </label>
  );
}
