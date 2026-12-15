"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Props = { children: React.ReactNode; className?: string };

export function SplitReveal({ children, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        element,
        { clipPath: "inset(0 0 100% 0)", y: 18 },
        {
          clipPath: "inset(0 0 0% 0)",
          y: 0,
          duration: 0.9,
          ease: "power4.out",
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
        },
      );
    }, element);

    return () => context.revert();
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
