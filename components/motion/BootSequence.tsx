"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMarkAssembly } from "@/components/motion/BrandMarkAssembly";

const storageKey = "pramanixlabs-home-intro-seen";

type EntryPhase = "expanding" | "skipping";

export function BootSequence() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<EntryPhase>("expanding");
  const phaseRef = useRef<EntryPhase>("expanding");
  const visibleRef = useRef(true);
  const revealPublished = useRef(false);
  const timerRef = useRef<number | null>(null);

  const revealHomeMark = useCallback(() => {
    if (revealPublished.current) return;
    revealPublished.current = true;
    window.dispatchEvent(new Event("pramanix:home-mark-reveal"));
  }, []);

  const finish = useCallback(() => {
    if (!visibleRef.current) return;
    visibleRef.current = false;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    revealHomeMark();
    try {
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // The intro still completes when session storage is unavailable.
    }
    setVisible(false);
  }, [revealHomeMark]);

  const bypass = useCallback(() => {
    if (!visibleRef.current || phaseRef.current === "skipping") return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    phaseRef.current = "skipping";
    setPhase("skipping");
  }, []);

  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      // Play the short intro when storage is unavailable.
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || alreadySeen) {
      finish();
      return;
    }

    // CSS starts the mark, frame, and hero handoff together on first paint.
    // This is only a safety net for browsers that do not dispatch animationend.
    timerRef.current = window.setTimeout(finish, 1250);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Let native dialogs and popovers consume Escape before dismissing the intro.
      if (document.querySelector(":popover-open, dialog[open]")) return;
      event.preventDefault();
      bypass();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [bypass, finish]);

  if (!visible) return null;

  return (
    <>
      <div
        className={`boot-sequence is-${phase}`}
        role="region"
        aria-label="Pramanix Labs introduction. Press Escape, Enter, or Space to skip."
        onClick={bypass}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && (event.animationName === "entry-overlay-fade" || event.animationName === "entry-skip")) finish();
        }}
      >
        <div className="boot-sequence-frame" aria-hidden="true" />
        <div className="boot-sequence-center">
          <BrandMarkAssembly className="boot-sequence-mark" />
          <p className="boot-sequence-name">PRAMANIX<span>LABS</span></p>
          <p className="boot-sequence-location">PUNE / INDIA</p>
        </div>
        <button className="boot-sequence-skip" type="button" autoFocus onClick={(event) => { event.stopPropagation(); bypass(); }}>
          SKIP INTRO <span aria-hidden="true">↗</span>
        </button>
      </div>
      <noscript><style>{".boot-sequence{display:none!important}"}</style></noscript>
    </>
  );
}
