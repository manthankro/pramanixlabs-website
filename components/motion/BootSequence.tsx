"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMarkAssembly } from "@/components/motion/BrandMarkAssembly";

const storageKey = "pramanixlabs-home-intro-seen";
const markDuration = 380;

type EntryPhase = "mark" | "expanding" | "skipping";

export function BootSequence() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<EntryPhase>("mark");
  const [ready, setReady] = useState(false);
  const phaseRef = useRef<EntryPhase>("mark");
  const visibleRef = useRef(true);
  const revealPublished = useRef(false);
  const timerRef = useRef<number | null>(null);
  const fallbackRef = useRef<number | null>(null);
  const readyFrameRef = useRef<number | null>(null);

  const revealHomeMark = useCallback(() => {
    if (revealPublished.current) return;
    revealPublished.current = true;
    window.dispatchEvent(new Event("pramanix:home-mark-reveal"));
  }, []);

  const finish = useCallback(() => {
    if (!visibleRef.current) return;
    visibleRef.current = false;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (fallbackRef.current !== null) window.clearTimeout(fallbackRef.current);
    if (readyFrameRef.current !== null) window.cancelAnimationFrame(readyFrameRef.current);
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

    // Start the visual clock only after hydration so a delayed script load cannot
    // consume the intro while the browser is still preparing the page.
    readyFrameRef.current = window.requestAnimationFrame(() => setReady(true));
    timerRef.current = window.setTimeout(() => {
      phaseRef.current = "expanding";
      setPhase("expanding");
    }, markDuration);
    fallbackRef.current = window.setTimeout(finish, 1100);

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
      if (fallbackRef.current !== null) window.clearTimeout(fallbackRef.current);
      if (readyFrameRef.current !== null) window.cancelAnimationFrame(readyFrameRef.current);
    };
  }, [bypass, finish]);

  if (!visible) return null;

  return (
    <>
      <div
        className={`boot-sequence is-${phase}${ready ? " is-ready" : ""}`}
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
