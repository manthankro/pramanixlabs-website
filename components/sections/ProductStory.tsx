"use client";

import { useEffect, useRef, useState } from "react";
import type { ProductParticleSceneProps } from "./ProductParticleScene";
import type { Tier } from "@/components/webgl/utils/useGPUTier";

type Project = { code: string; name: string; category: string; status: string; description: string; tags: string[]; href?: string };
function ProjectSymbol({ index }: { index: number }) {
  if (index === 0) return <svg className="product-static-symbol" viewBox="0 0 512 512" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="24"><path d="M112 160h288M112 256h224M112 352h176"/><path d="M336 224v128M288 288h96" stroke="#19C3E6"/></g></svg>;
  return (
    <svg className="product-static-symbol" viewBox="0 0 512 512" aria-hidden="true">
      {index === 1 && <g fill="none" stroke="currentColor" strokeWidth="24"><rect x="112" y="112" width="288" height="58" rx="3"/><rect x="146" y="220" width="254" height="58" rx="3"/><rect x="112" y="328" width="288" height="58" rx="3"/><path d="M112 112v274" stroke="#19C3E6"/></g>}
      {index === 2 && <g fill="none" stroke="currentColor" strokeWidth="24" strokeLinejoin="round"><path d="m256 92 142 56v115c0 94-60 151-142 195-82-44-142-101-142-195V148z"/><path d="M256 242v100" stroke="#19C3E6"/><circle cx="256" cy="224" r="18" fill="#19C3E6" stroke="none"/></g>}
      {index === 3 && <g fill="none" stroke="currentColor" strokeWidth="22" strokeLinecap="round"><path d="M166 168h180l-90 88-90 88h180M166 168v176m180-176v176"/><g fill="#19C3E6" stroke="none"><circle cx="166" cy="168" r="28"/><circle cx="346" cy="168" r="28"/><circle cx="256" cy="256" r="28"/><circle cx="166" cy="344" r="28"/><circle cx="346" cy="344" r="28"/></g></g>}
    </svg>
  );
}

function useProductMode() {
  const [mode, setMode] = useState<"pinned" | "static">("static");
  const [tier, setTier] = useState<Tier>("none");
  useEffect(() => {
    const update = () => {
      const nextTier = document.documentElement.dataset.webglTier as Tier | undefined;
      setTier(nextTier ?? "none");
      const narrow = window.matchMedia("(max-width: 900px)").matches;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setMode(!narrow && !coarse && !reduced && (nextTier === "high" || nextTier === "mid") ? "pinned" : "static");
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-webgl-tier"] });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const width = window.matchMedia("(max-width: 900px)");
    const pointer = window.matchMedia("(pointer: coarse)");
    motion.addEventListener("change", update);
    width.addEventListener("change", update);
    pointer.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      width.removeEventListener("change", update);
      pointer.removeEventListener("change", update);
    };
  }, []);
  return { mode, tier };
}

export function ProductStory({ items }: { items: Project[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null!);
  const progress = useRef({ value: 0 });
  const [active, setActive] = useState(0);
  const [ParticleScene, setParticleScene] = useState<React.ComponentType<ProductParticleSceneProps> | null>(null);
  const { mode, tier } = useProductMode();
  const count = tier === "high" ? 20_000 : 8_000;

  useEffect(() => {
    if (mode !== "pinned" || ParticleScene) return;
    let cancelled = false;
    void import("./ProductParticleScene").then((module) => {
      if (!cancelled) setParticleScene(() => module.ProductParticleScene);
    });
    return () => { cancelled = true; };
  }, [mode, ParticleScene]);

  useEffect(() => {
    if (mode !== "pinned" || !sectionRef.current || !stageRef.current) return;
    const progressState = progress.current;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsapModule, triggerModule]) => {
      if (cancelled || !sectionRef.current) return;
      const gsap = gsapModule.gsap;
      const ScrollTrigger = triggerModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      const updateActive = () => {
        const section = sectionRef.current;
        if (!section) return;
        const range = Math.max(1, section.offsetHeight - window.innerHeight);
        const sectionProgress = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / range));
        setActive(Math.min(items.length - 1, Math.floor(sectionProgress * items.length)));
      };
      const tween = gsap.to(progressState, {
        value: items.length,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
        },
      });
      window.addEventListener("scroll", updateActive, { passive: true });
      updateActive();
      ScrollTrigger.update();
      dispose = () => {
        window.removeEventListener("scroll", updateActive);
        tween.scrollTrigger?.kill();
        tween.kill();
        progressState.value = 0;
      };
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [items.length, mode]);

  return (
    <div
      ref={sectionRef}
      className={`product-story product-story-${mode}`}
      data-testid="product-morph"
      data-mode={mode}
      data-active-index={active}
    >
      <div className="product-story-pin">
        <div className="product-story-copy">
          {items.map((project, index) => {
            const selected = active === index;
            return (
              <article
                className={`product-story-step${selected ? " is-active" : ""}`}
                aria-hidden={mode === "pinned" ? !selected : undefined}
                inert={mode === "pinned" ? !selected : undefined}
                key={project.code}
              >
                <span className="mono-label">{project.code} / {project.category.toUpperCase()}</span>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <div className="product-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <div className="product-story-actions">
                  <span className="status-label">{project.status.toUpperCase()}</span>
                  {project.href && <a href={project.href} target="_blank" rel="noreferrer">View repository ↗</a>}
                </div>
                <div className="product-mobile-art" aria-hidden="true"><ProjectSymbol index={index + 1} /></div>
              </article>
            );
          })}
        </div>
        <div ref={stageRef} className="product-story-stage" data-webgl-active data-particle-budget={mode === "pinned" ? count : 0}>
          <div className="product-stage-art" role="img" aria-label="Abstract particles transition from the Pramanix mark into three project studies">
            {mode === "pinned" && ParticleScene
              ? <ParticleScene track={stageRef} progress={progress} tier={tier} count={count} />
              : <ProjectSymbol index={active + 1} />}
            <span className="stage-caption">PRAMANIX LABS / PRODUCT STUDY 0{active + 1}</span>
          </div>
          <div className="product-progress" role="group" aria-label={`Product progress: ${active + 1} of ${items.length}`}>
            {items.map((project, index) => <span key={project.code} className={active === index ? "active" : ""} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
