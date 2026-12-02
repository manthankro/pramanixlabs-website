# Phase 7 plan — agent swarm

Implement the playbook's agent-workflow scene as a visible, clearly labeled simulation: 180 task-targeted agents, pointer avoidance, pulsing hand-offs, and three accessible scenario controls. Use a single persistent-canvas R3F view on capable desktop devices, a bounded Canvas2D renderer on lower tiers, and a static SVG fallback for touch, reduced motion, and unavailable WebGL. Keep the scenario log server-rendered, announce only scenario changes, and stop all animation while the scene is offscreen.

Files: `components/sections/AgentSwarm.tsx`, `app/globals.css`, `tests/agent-swarm.spec.ts`, `tests/no-js-homepage.spec.ts`, `docs/PHASE-STATUS.md`.

Risks: avoid competing with the shared WebGL canvas, preserve the current honest simulation labeling, and keep mobile/keyboard users on readable static content. Verification: lint, typecheck, production build, Playwright, reduced-motion/mobile/no-JS regressions. Real-device CPU measurements remain a manual gate.
