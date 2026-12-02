"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { detectTier, type Tier } from "./utils/useGPUTier";

type Stats = { fps: number; calls: number };
const Scene = dynamic(() => import("./SceneCanvas").then((module) => module.SceneCanvas), {
  ssr: false,
  loading: () => null,
});

type StageState = { ready: boolean; debug: boolean; tier: Tier };

export function WebGLStage() {
  const [stage, setStage] = useState<StageState>({ ready: false, debug: false, tier: "none" });
  const [stats, setStats] = useState<Stats>({ fps: 0, calls: 0 });
  const updateStats = useCallback((next: Stats) => setStats(next), []);
  const updateTier = useCallback((tier: Tier) => {
    setStage((current) => current.tier === tier ? current : { ...current, tier });
  }, []);

  useEffect(() => {
    const debug = new URLSearchParams(window.location.search).get("debug") === "1";
    let tier: Tier = "none";
    try {
      tier = detectTier();
    } catch {
      // A failed or restricted GPU probe must not prevent the site diagnostics from mounting.
      tier = "none";
    }
    const frame = window.requestAnimationFrame(() => setStage({ ready: true, debug, tier }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!stage.ready) return;
    document.documentElement.dataset.webglTier = stage.tier;
    return () => { delete document.documentElement.dataset.webglTier; };
  }, [stage.ready, stage.tier]);

  return (
    <>
      {stage.ready && stage.tier !== "none" && (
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
