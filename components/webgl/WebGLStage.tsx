"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Scene = dynamic(() => import("./SceneCanvas").then((module) => module.SceneCanvas), {
  ssr: false,
  loading: () => null,
});

type StageState = { ready: boolean; debug: boolean };

export function WebGLStage() {
  const [stage, setStage] = useState<StageState>({ ready: false, debug: false });

  useEffect(() => {
    const debug = new URLSearchParams(window.location.search).get("debug") === "1";
    const frame = window.requestAnimationFrame(() => {
      setStage({ ready: true, debug });
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  return stage.ready ? <Scene debug={stage.debug} /> : null;
}
