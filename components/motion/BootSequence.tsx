"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMarkAssembly } from "@/components/motion/BrandMarkAssembly";

const storageKey = "pramanixlabs-home-intro-seen";

export function BootSequence() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const revealPublished = useRef(false);
  const revealTimer = useRef<number | null>(null);

  const revealHomeMark = useCallback(() => {
    if (revealPublished.current) return;
    revealPublished.current = true;
    window.dispatchEvent(new Event("pramanix:home-mark-reveal"));
  }, []);

  const finish = useCallback(() => {
    revealHomeMark();
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    try {
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // The animation still completes if storage is unavailable.
    }
    setVisible(false);
  }, [revealHomeMark]);

  const close = useCallback(() => {
    revealHomeMark();
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    setExiting(true);
  }, [revealHomeMark]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      // Treat unavailable storage as a first visit and play the short intro.
    }

    if (reducedMotion || alreadySeen) {
      const frame = window.requestAnimationFrame(finish);
      return () => window.cancelAnimationFrame(frame);
    }

    // The boot overlay begins fading at 65% of its 1.65s animation after a 1.05s hold.
    // Start the hero mark on that exact handoff so the particle reveal continues beneath it.
    revealTimer.current = window.setTimeout(revealHomeMark, 2122);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
    };
  }, [close, finish, revealHomeMark]);

  if (!visible) return null;

  return (
    <div
      className={`boot-sequence${exiting ? " is-exiting" : ""}`}
      role="region"
      aria-label="Pramanix Labs brand introduction"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) finish();
      }}
    >
      <div className="boot-sequence-center">
        <BrandMarkAssembly className="boot-sequence-mark" />
        <p className="boot-sequence-name">PRAMANIX<span>LABS</span></p>
        <p className="boot-sequence-location">PUNE / INDIA</p>
      </div>
      <button className="boot-sequence-skip" type="button" onClick={close}>
        [ SKIP INTRO <span aria-hidden="true">↗</span> ]
      </button>
    </div>
  );
}
