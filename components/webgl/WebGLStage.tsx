"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("./SceneCanvas").then((module) => module.SceneCanvas), {
  ssr: false,
  loading: () => null,
});

const subscribeToLocation = () => () => {};
const getDebugSnapshot = () =>
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("debug") === "1";
const getServerDebugSnapshot = () => false;

export function WebGLStage() {
  // useSyncExternalStore keeps SSR and hydration consistent, then reads the URL
  // snapshot on the client without setting state synchronously inside an effect.
  const debugEnabled = useSyncExternalStore(
    subscribeToLocation,
    getDebugSnapshot,
    getServerDebugSnapshot,
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (debugEnabled) return;

    let first = 0;
    let second = 0;
    const idle = window.requestIdleCallback?.(() => setReady(true), { timeout: 1800 });

    if (idle === undefined) {
      first = window.requestAnimationFrame(() => {
        second = window.requestAnimationFrame(() => setReady(true));
      });
    }

    return () => {
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
    };
  }, [debugEnabled]);

  return debugEnabled || ready ? <Scene /> : null;
}
