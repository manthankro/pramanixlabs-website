# Phase 6 plan — product particle morph

## Scope

- Replace the CSS particle vignette with one GPU particle scene hosted in the existing persistent R3F `View.Port` canvas.
- Morph from the supplied Pramanix mark into three abstract, non-branded forms paired with the actual Restovra, KavachScan and Pramanix AI records. Keep all project copy sourced from `src/data/content.ts`.
- Scrub the morph and three-tick progress with GSAP ScrollTrigger on desktop; keep copy server-rendered and readable.
- Use 20,000 particles on high tier, 8,000 on mid tier, and a static reduced-motion/low-tier/mobile treatment. Dispose geometry/materials and pause with the shared offscreen canvas.
- Add Playwright coverage for project content, progress, reverse scrolling and static mobile/reduced-motion behavior.

## Source mismatch

The PDF specifies Sentinel, Trace and Blackbox, while the current branch contains Restovra, KavachScan and Pramanix AI. `docs/PHASE-STATUS.md` and `docs/PLAYBOOK.md` explicitly prohibit replacing current project truth with those older product names. This phase will use the three current records and abstract geometry only; it will not imply official product marks or invent product copy.

## Risks and gates

- ScrollTrigger and the existing Lenis smooth-scroll integration must remain synchronized and reverse cleanly.
- Particle work must stay in one draw call and be skipped for mobile, low/none tier and reduced motion.
- No preview, mobile hardware, frame-time or CPU-budget gate is claimed until those are manually reviewed.
