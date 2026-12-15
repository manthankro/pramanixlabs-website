# Phase 2 — UI kit implementation plan

## Scope
- Complete reusable Button, Kicker, Card, Badge and Marquee primitives without changing homepage layout.
- Add labelled Input and Select fields with required, disabled, hint and validation-error semantics.
- Add an interactive Chip with an accessible pressed state.
- Add SplitReveal alongside the existing ClipReveal, Magnetic and Counter primitives.
- Add a responsive, noindex `/styleguide` gallery for tokens, typography, actions, status, cards, form states and motion.
- Add Playwright coverage for route metadata, keyboard-operable chip state, form semantics and axe.

## Risks and controls
- Keep the styleguide isolated from public navigation and exclude it from indexing.
- Preserve the existing dark visual system; no new product claims, invented data or generated brand mark.
- All motion must respect `prefers-reduced-motion`; controls must retain visible focus.
- Do not touch production `main`, the existing Supabase contact flow or WebGL implementation.

## Acceptance
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` pass on the phase branch.
- `/styleguide` renders and its axe test reports zero violations.
- Responsive layout works at desktop and mobile widths; owner preview review remains required before phase closure.
