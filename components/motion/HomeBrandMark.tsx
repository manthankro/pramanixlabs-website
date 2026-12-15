"use client";

import { useEffect, useRef, useState } from "react";
import { BrandMarkAssembly } from "@/components/motion/BrandMarkAssembly";
import { ParticleWordmark } from "@/components/motion/ParticleWordmark";

/** Distance in pixels over which the scroll alignment settles and the rail extends. */
const ALIGN_DISTANCE = 420;
/** Emblem half offset at the top of the page, in pixels. */
const START_OFFSET = 18;
/** Distance in pixels over which the wordmark dissolves into particles. */
const DISSOLVE_DISTANCE = 220;

export function HomeBrandMark() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Scroll alignment: the emblem halves lock together, the cyan rail grows to the
  // hero divider, and the divider lights up when the rail reaches it.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const hero = stage.closest<HTMLElement>(".hero-section");
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const stageBox = stage.getBoundingClientRect();
      const heroBox = (hero ?? stage).getBoundingClientRect();
      const length = Math.max(48, Math.round(heroBox.bottom - stageBox.bottom));
      stage.style.setProperty("--rail-length", `${length}px`);
    };
    measure();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.style.setProperty("--mark-align", "0px");
      stage.style.setProperty("--mark-progress", "1");
      stage.style.setProperty("--wordmark-dissolve", "0");
      stage.style.setProperty("--rail-progress", "1");
      return () => {
        cancelled = true;
      };
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const progress = Math.min(1, Math.max(0, y / ALIGN_DISTANCE));
      const dissolve = Math.min(1, Math.max(0, y / DISSOLVE_DISTANCE));
      const ignite = Math.max(0, Math.min(1, (progress - 0.7) / 0.3));
      stage.style.setProperty("--mark-progress", progress.toFixed(3));
      stage.style.setProperty("--mark-align", `${(START_OFFSET * (1 - progress)).toFixed(2)}px`);
      stage.style.setProperty("--wordmark-dissolve", dissolve.toFixed(3));
      stage.style.setProperty("--rail-progress", progress.toFixed(3));
      hero?.style.setProperty("--divider-ignite", ignite.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      schedule();
    };

    measure();
    update();
    document.fonts.ready.then(remeasure).catch(() => undefined);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      window.cancelAnimationFrame(frame);
      hero?.style.removeProperty("--divider-ignite");
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let inView = false;
    let bootIntroActive = Boolean(document.querySelector(".boot-sequence"));
    let frame = 0;
    const replay = () => {
      if (!inView || bootIntroActive) return;
      setIsAnimating(false);
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => setIsAnimating(true));
    };
    const onBootReveal = () => {
      bootIntroActive = false;
      replay();
    };
    window.addEventListener("pramanix:home-mark-reveal", onBootReveal);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) setIsAnimating(false);
      else replay();
    }, { threshold: 0.25 });
    visibilityObserver.observe(stage);

    let bootObserver: MutationObserver | null = null;
    if (bootIntroActive) bootObserver = new MutationObserver(() => {
      if (document.querySelector(".boot-sequence") || !bootIntroActive) return;
      bootIntroActive = false;
      replay();
      bootObserver?.disconnect();
    });
    bootObserver?.observe(document.body, { childList: true, subtree: true });

    return () => {
      visibilityObserver.disconnect();
      bootObserver?.disconnect();
      window.removeEventListener("pramanix:home-mark-reveal", onBootReveal);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={stageRef} className={`hero-mark-stage${isAnimating ? " is-animating" : ""}`} aria-label="Pramanix Labs emblem">
      <BrandMarkAssembly />
      <p><span className="mark-scroll-cue">SCROLL TO ALIGN</span><ParticleWordmark /></p>
      <span className="hero-align-rail" aria-hidden="true" />
    </div>
  );
}
