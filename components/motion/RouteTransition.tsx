"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

export function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const previousPath = useRef<string | null>(null);
  const previousIndex = useRef<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    const stateIndex = window.history.state?.idx;
    const currentIndex = typeof stateIndex === "number" ? stateIndex : null;
    const wasBack = currentIndex !== null && previousIndex.current !== null && currentIndex < previousIndex.current;
    // A repeated pathname means the effect ran twice on the same page (development Strict Mode),
    // not a route change. A slide there would shift the layout on first load.
    const firstRoute = previousPath.current === null || previousPath.current === pathname;
    previousPath.current = pathname;
    previousIndex.current = currentIndex;
    if (firstRoute || !node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let kill: (() => void) | undefined;
    void import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      const tween = gsap.fromTo(node, { autoAlpha: 0.92, x: wasBack ? -14 : 14 }, { autoAlpha: 1, x: 0, duration: 0.36, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      kill = () => tween.kill();
    });
    return () => { cancelled = true; kill?.(); };
  }, [pathname]);

  return <div ref={ref} className="route-transition" key={pathname}>{children}</div>;
}
