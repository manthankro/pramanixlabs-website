"use client";

import { useEffect } from "react";

export function ScrollMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsapModule, triggerModule]) => {
      if (cancelled) return;
      const gsap = gsapModule.gsap;
      const ScrollTrigger = triggerModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        const manifesto = document.querySelector<HTMLElement>(".manifesto-section");
        if (manifesto) {
          const words = gsap.utils.toArray<HTMLElement>(".manifesto-word", manifesto);
          gsap.fromTo(words, { y: 18, color: "#b8b8b8" }, {
            y: 0, color: "#f2f2f2", duration: 0.72, ease: "power3.out", stagger: 0.065,
            scrollTrigger: { trigger: manifesto, start: "top 82%", toggleActions: "play reverse play reverse" },
          });
          gsap.fromTo(manifesto.querySelector(".eyebrow"), { x: -14 }, {
            x: 0, duration: 0.5, ease: "power3.out",
            scrollTrigger: { trigger: manifesto, start: "top 84%", toggleActions: "play reverse play reverse" },
          });
          gsap.fromTo(manifesto.querySelector(".manifesto-foot"), { y: 10 }, {
            y: 0, duration: 0.55, delay: 0.18, ease: "power3.out",
            scrollTrigger: { trigger: manifesto, start: "top 80%", toggleActions: "play reverse play reverse" },
          });
        }

        gsap.fromTo(".nav-scroll-progress", { scaleX: 0 }, {
          scaleX: 1, ease: "none", scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: true },
        });
        gsap.fromTo(".nav-links a", { y: -8 }, {
          y: 0, duration: 0.48, stagger: 0.045, delay: 0.06, clearProps: "transform", ease: "power2.out",
        });

        const terminalCode = document.querySelector<HTMLElement>(".hero-copy .eyebrow code");
        if (terminalCode) {
          gsap.fromTo(terminalCode, { x: -8, opacity: 0 }, {
            x: 0, opacity: 1, duration: 0.32, delay: 0.1, ease: "power2.out", clearProps: "transform,opacity",
          });
        }

        gsap.utils.toArray<HTMLElement>(".section-heading").forEach((heading) => {
          const eyebrow = heading.querySelector(".section-eyebrow, .eyebrow");
          const title = heading.querySelector("h2");
          const lead = heading.querySelector("p");
          const timeline = gsap.timeline({ scrollTrigger: { trigger: heading, start: "top 84%", toggleActions: "play reverse play reverse" } });
          if (eyebrow) timeline.fromTo(eyebrow, { x: -18 }, { x: 0, duration: 0.42, ease: "power2.out" }, 0);
          if (title) timeline.fromTo(title, { y: 20, rotateX: -8 }, { y: 0, rotateX: 0, duration: 0.68, ease: "power3.out" }, 0.04);
          if (lead) timeline.fromTo(lead, { x: 18 }, { x: 0, duration: 0.52, ease: "power2.out" }, 0.12);
        });

        gsap.utils.toArray<HTMLElement>(".project-directory, .service-directory-list").forEach((group) => {
          gsap.fromTo(group.children, { x: -14 }, {
            x: 0, duration: 0.46, stagger: 0.075, ease: "power2.out",
            scrollTrigger: { trigger: group, start: "top 82%", toggleActions: "play reverse play reverse" },
          });
        });
        gsap.utils.toArray<HTMLElement>(".intake-panel").forEach((panel) => {
          gsap.fromTo(panel, { y: 26, rotateX: 4 }, {
            y: 0, rotateX: 0, duration: 0.7, stagger: 0.12, ease: "power3.out",
            scrollTrigger: { trigger: ".intake-console", start: "top 82%", toggleActions: "play reverse play reverse" },
          });
        });
        const ctaThread = document.querySelector<HTMLElement>(".cta-cyan-thread");
        const finalCta = document.querySelector<HTMLElement>(".final-cta");
        if (ctaThread && finalCta) {
          gsap.fromTo(ctaThread, { scaleX: 0.08, opacity: 0.2 }, {
            scaleX: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: finalCta, start: "top 84%", end: "top 24%", scrub: true },
          });
        }
        const processProgress = document.querySelector<HTMLElement>(".process-progress");
        const processTrack = document.querySelector<HTMLElement>(".process-track");
        if (processProgress && processTrack) {
          gsap.fromTo(processProgress, { scaleX: 0 }, {
            scaleX: 1, ease: "none", scrollTrigger: { trigger: processTrack, start: "top 72%", end: "bottom 55%", scrub: true },
          });
        }
        gsap.fromTo(".footer-hyperspace", { opacity: 0, scaleY: 0.2 }, {
          opacity: 1, scaleY: 1, ease: "none", scrollTrigger: { trigger: ".site-footer", start: "top 90%", end: "top 35%", scrub: true },
        });
        gsap.utils.toArray<HTMLElement>(".work-card, .work-showcase-card").forEach((card) => {
          gsap.fromTo(card, { clipPath: "inset(12% 8% 12% 8%)" }, {
            clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: card, start: "top 88%", end: "top 44%", scrub: true },
          });
        });
      });

      const refresh = () => ScrollTrigger.refresh();
      document.fonts.ready.then(() => { if (!cancelled) refresh(); });
      window.addEventListener("load", refresh);
      dispose = () => { window.removeEventListener("load", refresh); context.revert(); };
    }).catch((error: unknown) => {
      if (!cancelled) console.error("Scroll motion could not be initialized.", error);
    });

    return () => { cancelled = true; dispose?.(); };
  }, []);

  return null;
}
