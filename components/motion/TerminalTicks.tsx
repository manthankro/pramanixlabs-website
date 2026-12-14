"use client";

import { useEffect } from "react";

/** Marks each terminal prompt as arrived when its section first enters view. */
export function TerminalTicks() {
  useEffect(() => {
    const prompts = Array.from(document.querySelectorAll<HTMLElement>(".terminal-arrival"));
    if (!prompts.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      prompts.forEach((prompt) => prompt.classList.add("is-arrived"));
      return;
    }

    prompts.forEach((prompt) => {
      const box = prompt.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.85) prompt.classList.add("is-arrived");
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-arrived");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.4 });

    prompts.forEach((prompt) => {
      if (!prompt.classList.contains("is-arrived")) observer.observe(prompt);
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
