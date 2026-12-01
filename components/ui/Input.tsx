import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function Input({ id, label, hint, error, required, className = "", ...props }: Props) {
  const descriptionId = hint || error ? `${id}-description` : undefined;
  return (
    <div className="kit-field">
      <label className="kit-label" htmlFor={id}>
        {label}{required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        {...props}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionId}
        className={`kit-input${error ? " kit-input-error" : ""}${className ? ` ${className}` : ""}`}
      />
      {descriptionId && (
        <p id={descriptionId} className={error ? "kit-error" : "kit-hint"}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
