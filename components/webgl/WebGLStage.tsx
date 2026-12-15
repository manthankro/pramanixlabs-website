"use client";

import { useCallback, useEffect, useState } from "react";
import { detectTier, type Tier } from "./utils/useGPUTier";

type Stats = { fps: number; calls: number };
type SceneProps = Parameters<typeof import("./SceneCanvas").SceneCanvas>[0];

type StageState = { ready: boolean; debug: boolean; tier: Tier };

export function WebGLStage() {
  const [stage, setStage] = useState<StageState>({ ready: false, debug: false, tier: "none" });
  const [stats, setStats] = useState<Stats>({ fps: 0, calls: 0 });
  const [Scene, setScene] = useState<React.ComponentType<SceneProps> | null>(null);
  const updateStats = useCallback((next: Stats) => setStats(next), []);
  const updateTier = useCallback((tier: Tier) => {
    setStage((current) => current.tier === tier ? current : { ...current, tier });
  }, []);

  useEffect(() => {
    const debug = new URLSearchParams(window.location.search).get("debug") === "1";
    let tier: Tier = "none";
    try {
      tier = window.matchMedia("(pointer: coarse)").matches ? "none" : detectTier();
    } catch {
      // A failed or restricted GPU probe must not prevent the site diagnostics from mounting.
      tier = "none";
    }
    const frame = window.requestAnimationFrame(() => setStage({ ready: true, debug, tier }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!stage.ready || stage.tier === "none" || Scene) return;
    let cancelled = false;
    void import("./SceneCanvas").then((module) => {
      if (!cancelled && document.documentElement.dataset.webglTier === stage.tier) {
        setScene(() => module.SceneCanvas);
      }
    });
    return () => { cancelled = true; };
  }, [stage.ready, stage.tier, Scene]);

  useEffect(() => {
    if (!stage.ready) return;
    document.documentElement.dataset.webglTier = stage.tier;
    return () => { delete document.documentElement.dataset.webglTier; };
  }, [stage.ready, stage.tier]);

  return (
    <>
      {stage.ready && stage.tier !== "none" && Scene && (
        <Scene initialTier={stage.tier} onStats={updateStats} onTierChange={updateTier} />
      )}
      {stage.ready && stage.debug && (
        <output className="webgl-debug" data-testid="webgl-debug" aria-live="off">
          WEBGL / {stage.tier.toUpperCase()} / {stats.fps} FPS / {stats.calls} CALLS
        </output>
      )}
    </>
  );
}
