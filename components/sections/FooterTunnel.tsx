"use client";

import { useEffect, useRef, useState } from "react";
import type { FooterTunnelViewProps } from "./FooterTunnelView";

export function FooterTunnel() {
  const ref = useRef<HTMLDivElement>(null!);
  const [enabled, setEnabled] = useState(false);
  const [TunnelView, setTunnelView] = useState<React.ComponentType<FooterTunnelViewProps> | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => {
      const tier = document.documentElement.dataset.webglTier;
      const allowed = !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        !window.matchMedia("(pointer: coarse)").matches && (tier === "high" || tier === "mid");
      setEnabled(allowed);
      node.dataset.renderMode = allowed ? "webgl" : "static";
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
    if (!enabled || TunnelView) return;
    let cancelled = false;
    void import("./FooterTunnelView").then((module) => {
      if (!cancelled) setTunnelView(() => module.FooterTunnelView);
    });
    return () => { cancelled = true; };
  }, [enabled, TunnelView]);

  return (
    <div ref={ref} className="footer-tunnel" data-webgl-active data-render-mode="static" aria-hidden="true">
      {enabled && TunnelView && <TunnelView track={ref} />}
    </div>
  );
}
