"use client";

import { useEffect, useRef, useState } from "react";
import type { NotFoundViewProps } from "./NotFoundView";


export function NotFoundPhysics() {
  const ref = useRef<HTMLDivElement>(null!);
  const [enabled, setEnabled] = useState(false);
  const [SceneView, setSceneView] = useState<React.ComponentType<NotFoundViewProps> | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => {
      const tier = document.documentElement.dataset.webglTier;
      const allowed = !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        !window.matchMedia("(pointer: coarse)").matches && (tier === "high" || tier === "mid");
      setEnabled(allowed);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-webgl-tier"] });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: coarse)");
    motion.addEventListener("change", update);
    pointer.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      pointer.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled || SceneView) return;
    let cancelled = false;
    void import("./NotFoundView").then((module) => {
      if (!cancelled) setSceneView(() => module.NotFoundView);
    });
    return () => { cancelled = true; };
  }, [enabled, SceneView]);

  return <div ref={ref} className="not-found-art" data-webgl-active aria-hidden="true">
    <div className="not-found-static" />
    {enabled && SceneView && <SceneView track={ref} />}
  </div>;
}
