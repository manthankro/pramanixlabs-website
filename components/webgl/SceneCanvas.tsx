"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Preload, View } from "@react-three/drei";
import { TierContext } from "./TierContext";
import { detectTier, lowerTier, raiseTier, type Tier } from "./utils/useGPUTier";

type Stats = { fps: number; calls: number };

function CanvasVisibility() {
  const setFrameloop = useThree((state) => state.setFrameloop);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-webgl-active]"));
    const visibleTargets = new Set<Element>();
    let pageVisible = document.visibilityState === "visible";

    const updateLoop = () => {
      setFrameloop(pageVisible && visibleTargets.size > 0 ? "always" : "never");
    };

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
      visibleTargets.add(...[]);
      pageVisible = document.visibilityState === "visible";
      setFrameloop(pageVisible ? "always" : "never");
      return () => document.removeEventListener("visibilitychange", onVisibilityChange);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleTargets.add(entry.target);
          else visibleTargets.delete(entry.target);
        }
        updateLoop();
      },
      { rootMargin: "120px 0px" },
    );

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
      onUpdate({
        fps: Math.round(frames.current / elapsed.current),
        calls: gl.info.render.calls,
      });
      frames.current = 0;
      elapsed.current = 0;
    }
  });

  return null;
}

export function SceneCanvas() {
  const [tier, setTier] = useState<Tier>(() => detectTier());
  const [debug] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("debug") === "1",
  );
  const [stats, setStats] = useState<Stats>({ fps: 0, calls: 0 });
  const updateStats = useCallback((next: Stats) => setStats(next), []);

  useEffect(() => {
    document.documentElement.dataset.webglTier = tier;
    return () => {
      delete document.documentElement.dataset.webglTier;
    };
  }, [tier]);

  const dpr: [number, number] =
    tier === "high" ? [1, 1.75] : tier === "mid" ? [1, 1.25] : [1, 1];

  return (
    <>
      {tier !== "none" && (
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
              onDecline={() => setTier((current) => lowerTier(current))}
              onIncline={() => setTier((current) => raiseTier(current))}
              flipflops={3}
              onFallback={() => setTier("low")}
            />
            <View.Port />
            <Preload all />
            {debug && <SceneStats onUpdate={updateStats} />}
          </Canvas>
        </TierContext.Provider>
      )}
      {debug && (
        <output className="webgl-debug" data-testid="webgl-debug" aria-live="off">
          WEBGL / {tier.toUpperCase()} / {stats.fps} FPS / {stats.calls} CALLS
        </output>
      )}
    </>
  );
}
