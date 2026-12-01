"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("./SceneCanvas").then((module) => module.SceneCanvas), {
  ssr: false,
  loading: () => null,
});

export function WebGLStage() {
  const [ready, setReady] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("debug") === "1",
  );

  useEffect(() => {
    if (ready) return;

    let first = 0;
    let second = 0;
    const idle = window.requestIdleCallback?.(() => setReady(true), { timeout: 1800 });

    if (idle === undefined) {
      first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setReady(true));
      });
    }

    return () => {
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [ready]);

  return ready ? <Scene /> : null;
}
