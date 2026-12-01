"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("./SceneCanvas").then((module) => module.SceneCanvas), {
  ssr: false,
  loading: () => null,
});

export function WebGLStage() {
  // Keep the server and first client render identical; inspect the URL after hydration.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const debugEnabled = new URLSearchParams(window.location.search).get("debug") === "1";
    if (debugEnabled) {
      setReady(true);
      return;
    }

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
  }, []);

  return ready ? <Scene /> : null;
}
