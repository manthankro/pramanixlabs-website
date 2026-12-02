"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { View } from "@react-three/drei";
import { Logo } from "@/components/brand/Logo";
import type { LiquidPointer } from "@/components/sections/LiquidShader";

const LiquidShader = dynamic(() => import("@/components/sections/LiquidShader").then((module) => module.LiquidShader), {
  ssr: false,
  loading: () => null,
});

export function HeroLiquid() {
  const ref = useRef<HTMLDivElement>(null!);
  const [renderMode, setRenderMode] = useState<"static" | "static-low" | "webgl">("static");
  const pointer = useRef<LiquidPointer>({ x: 0.5, y: 0.5, velocityX: 0, velocityY: 0, active: false });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const updateMode = () => {
      const tier = document.documentElement.dataset.webglTier;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const nextMode = !reducedMotion && (tier === "high" || tier === "mid") ? "webgl" : tier === "low" ? "static-low" : "static";
      node.dataset.renderMode = nextMode;
      setRenderMode(nextMode);
    };
    updateMode();

    const observer = new MutationObserver(updateMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-webgl-tier"] });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    motion.addEventListener("change", updateMode);

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = node.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const nextX = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
      const nextY = Math.min(1, Math.max(0, 1 - (event.clientY - bounds.top) / bounds.height));
      const current = pointer.current;
      const elapsed = Math.max(8, event.timeStamp - (current.time ?? event.timeStamp));
      current.velocityX = (nextX - current.x) / elapsed;
      current.velocityY = (nextY - current.y) / elapsed;
      current.x = nextX;
      current.y = nextY;
      current.time = event.timeStamp;
      current.active = true;
      node.style.setProperty("--mx", `${nextX * 100}%`);
      node.style.setProperty("--my", `${(1 - nextY) * 100}%`);
    };
    const leave = () => {
      pointer.current.active = false;
      pointer.current.velocityX = 0;
      pointer.current.velocityY = 0;
      node.style.setProperty("--mx", "50%");
      node.style.setProperty("--my", "50%");
    };

    node.addEventListener("pointermove", move, { passive: true });
    node.addEventListener("pointerleave", leave, { passive: true });
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updateMode);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className="hero-art hero-liquid" data-webgl-active data-render-mode="static" data-testid="hero-liquid" aria-hidden="true">
      <div className="liquid-top" />
      {renderMode === "webgl" && (
        <View track={ref} className="hero-webgl-view">
          <LiquidShader pointer={pointer} />
        </View>
      )}
      <div className="liquid-bottom">
        <div className="liquid-blueprint-grid" />
        <Logo className="liquid-logo" variant="reverse" />
      </div>
      <div className="liquid-seam" />
      <div className="liquid-fallback-hint" />
    </div>
  );
}
