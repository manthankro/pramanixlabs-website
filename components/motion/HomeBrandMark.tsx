"use client";

import { useEffect, useRef, useState } from "react";
import { BrandMarkAssembly } from "@/components/motion/BrandMarkAssembly";
import { ParticleWordmark } from "@/components/motion/ParticleWordmark";

export function HomeBrandMark() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);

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
    </div>
  );
}
