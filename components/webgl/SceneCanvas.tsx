"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Preload, View } from "@react-three/drei";
import { TierContext } from "./TierContext";
import { lowerTier, raiseTier, type Tier } from "./utils/useGPUTier";

type Stats = { fps: number; calls: number };

function CanvasVisibility() {
  const setFrameloop = useThree((state) => state.setFrameloop);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-webgl-active]"));
    const visibleTargets = new Set<Element>();
    let pageVisible = document.visibilityState === "visible";
    let fallbackVisible = false;
    const updateLoop = () => setFrameloop(pageVisible && (fallbackVisible || visibleTargets.size > 0) ? "always" : "never");
    const onVisibilityChange = () => {
      pageVisible = document.visibilityState === "visible";
      updateLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!targets.length) {
      updateLoop();
      return () => document.removeEventListener("visibilitychange", onVisibilityChange);
    }
    if (!("IntersectionObserver" in window)) {
      fallbackVisible = true;
      updateLoop();
      return () => document.removeEventListener("visibilitychange", onVisibilityChange);
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleTargets.add(entry.target);
        else visibleTargets.delete(entry.target);
      }
      updateLoop();
    }, { rootMargin: "120px 0px" });
    targets.forEach((target) => observer.observe(target));
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [setFrameloop]);

  return null;
}

function SceneStats({ onUpdate }: { onUpdate: (stats: Stats) => void }) {
  const frames = useRef(0);
  const elapsed = useRef(0);
  useFrame(({ gl }, delta) => {
    frames.current += 1;
    elapsed.current += delta;
    if (elapsed.current >= 0.5) {
      onUpdate({ fps: Math.round(frames.current / elapsed.current), calls: gl.info.render.calls });
      frames.current = 0;
      elapsed.current = 0;
    }
  });
  return null;
}

export function SceneCanvas({ initialTier, onStats, onTierChange }: { initialTier: Tier; onStats: (stats: Stats) => void; onTierChange: (tier: Tier) => void }) {
  const [tier, setTier] = useState<Tier>(initialTier);
  const dpr: [number, number] = tier === "high" ? [1, 1.75] : tier === "mid" ? [1, 1.25] : [1, 1];

  const changeTier = useCallback((nextTier: Tier) => {
    if (nextTier === tier) return;
    setTier(nextTier);
    onTierChange(nextTier);
  }, [onTierChange, tier]);

  return (
    <TierContext.Provider value={tier}>
      <Canvas
        className="global-webgl-canvas"
        dpr={dpr}
        camera={{ position: [0, 0, 5], fov: 40 }}
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        fallback={null}
      >
        <CanvasVisibility />
        <PerformanceMonitor
          onDecline={() => changeTier(lowerTier(tier))}
          onIncline={() => changeTier(raiseTier(tier))}
          flipflops={3}
          onFallback={() => changeTier("low")}
        />
        <View.Port />
        <Preload all />
        <SceneStats onUpdate={onStats} />
      </Canvas>
    </TierContext.Provider>
  );
}
