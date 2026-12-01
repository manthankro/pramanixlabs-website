import type { SelectHTMLAttributes } from "react";

type Option = { label: string; value: string; disabled?: boolean };
type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
  id: string;
  label: string;
  options: Option[];
  hint?: string;
  error?: string;
};

export function Select({ id, label, options, hint, error, required, className = "", ...props }: Props) {
  const descriptionId = hint || error ? `${id}-description` : undefined;
  return (
    <div className="kit-field">
      <label className="kit-label" htmlFor={id}>
        {label}{required && <span aria-hidden="true"> *</span>}
      </label>
      <select
        {...props}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionId}
        className={`kit-select${error ? " kit-input-error" : ""}${className ? ` ${className}` : ""}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {descriptionId && (
        <p id={descriptionId} className={error ? "kit-error" : "kit-hint"}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
