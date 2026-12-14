"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { studio } from "@/src/data/content";

type CopyState = "idle" | "copied" | "failed";

/** Copies text through a hidden text field. Used when the Clipboard API is blocked. */
function legacyCopy(text: string) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "0";
  field.style.left = "0";
  field.style.opacity = "0";
  field.style.pointerEvents = "none";
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  document.body.appendChild(field);
  field.focus();
  field.select();
  field.setSelectionRange(0, text.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  field.remove();
  previous?.focus();
  return copied;
}

/** Copies the studio email. Falls back to a temporary text field when the Clipboard API is unavailable or blocked. */
export function CopyEmailButton({ className = "" }: { className?: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyEmail() {
    window.clearTimeout(timer.current);
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(studio.email);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) copied = legacyCopy(studio.email);
    setState(copied ? "copied" : "failed");
    timer.current = window.setTimeout(() => setState("idle"), 2600);
  }

  return (
    <button type="button" className={`copy-email ${className}`.trim()} onClick={copyEmail} aria-live="polite">
      {state === "copied" ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {state === "copied" ? "Copied" : state === "failed" ? "Copy failed — use the link" : "Copy email"}
    </button>
  );
}
