"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function ScrollMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const manifesto = document.querySelector(".manifesto-copy");
      const words = gsap.utils.toArray<HTMLElement>(".manifesto-word");

      // Keep every word readable before and during the reveal. Animate color,
      // not opacity: low-opacity text fails WCAG contrast checks on page load.
      if (manifesto && words.length) {
        gsap.fromTo(
          words,
          { color: "#92959A" },
          {
            color: "#F2F1ED",
            ease: "none",
            stagger: 0.08,
            scrollTrigger: {
              trigger: manifesto,
              start: "top 78%",
              end: "bottom 38%",
              scrub: true,
            },
          },
        );
      }

      const processTrack = document.querySelector(".process-track");
      const processProgress = document.querySelector(".process-progress");
      if (processTrack && processProgress) {
        gsap.fromTo(
          processProgress,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: processTrack,
              start: "top 72%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );
      }

      const footer = document.querySelector(".site-footer");
      const footerHyperspace = document.querySelector(".footer-hyperspace");
      if (footer && footerHyperspace) {
        gsap.fromTo(
          footerHyperspace,
          { opacity: 0, scaleY: 0.2 },
          {
            opacity: 1,
            scaleY: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: footer,
              start: "top 90%",
              end: "top 35%",
              scrub: true,
            },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>(".work-card").forEach((card) => {
        gsap.fromTo(
          card,
          { clipPath: "inset(12% 8% 12% 8%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top 85%",
              end: "top 25%",
              scrub: true,
            },
          },
        );
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  return null;
}
