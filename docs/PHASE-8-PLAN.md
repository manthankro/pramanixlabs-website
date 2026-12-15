# Phase 8 plan — services, work, process and proof

## Scope

Continue the existing Pramanix Labs homepage implementation using the checked-in playbook and truthful portfolio data. The supplied `pramanixlabs-frontend.zip` is a separate static placeholder starter; its README explicitly says the copy is placeholder and it has no relationship to the running Next.js site. It is reference material only and will not replace the existing app.

## Changes

- Upgrade the six-service explorer to a circular CSS 3D cylinder with pointer drag, release momentum, snapping, horizontal wheel input, arrows, dots and keyboard controls.
- Keep one service exposed to assistive technology at a time. Respect reduced-motion and provide a readable six-service list for mobile and JavaScript-disabled users.
- Make the three existing process steps remain visible as a horizontal sticky sequence on desktop, with a scroll-linked progress rule; retain the straightforward vertical list on mobile and reduced motion.
- Preserve the existing work descriptions and project statuses. Keep the proof section principle-based; do not add unverified outcomes, clients, metrics, logos or testimonials.
- Add focused browser regressions for carousel controls, accessible active-slide state, reduced-motion fallback and process layout.

## Files

- `components/ui/ServiceCarousel.tsx`
- `components/sections/HomeSections.tsx`
- `components/motion/ScrollMotion.tsx`
- `app/globals.css`
- `tests/phase-8.spec.ts`
- `docs/PHASE-8-PLAN.md`
- `docs/PHASE-STATUS.md`

## Risks and gates

- The local checkout contains existing uncommitted Phase 6/7 work. Leave those files and edits intact; do not stage, commit, merge or deploy them.
- The actual Apper builder connector is not available in this session, so an Apper project preview cannot be inspected or built here. This local preview is a separate code snapshot and must not be represented as an Apper preview.
- The playbook's manual phone/Lighthouse review and real case-study evidence remain separate acceptance gates. No claims or media will be invented to fill them.
