# Phase 0 — Existing website audit

**Source of truth:** `Pramanix-Website-Playbook.pdf`, Chapters 01, 05, 06, 07, 08 and 09.  
**Repository baseline:** `main` at the time this audit branch was created.  
**Production URL:** https://pramanixlabs-website.vercel.app/

## Scope and evidence

The repository source and live homepage text/DOM were inspected. Existing copy was extracted to [old-copy.md](./old-copy.md). The live page is accessible in the connected browser and its page content was reviewed. However, the available browser read interface does not expose screenshots or viewport resizing, so the required 1440px and 390px visual captures have **not** been completed. Lighthouse desktop/mobile measurements and axe results are also pending; no scores or visual observations have been fabricated.

The user's supplied URL is the same production URL recorded above. Use it as the source for the baseline review, not as a request to create a different website.

## Findings against the playbook

### Critical — rendering and architecture
1. The current app is a Vite client-rendered React SPA (`src/main.tsx`, `src/App.tsx`), not the playbook's Next.js App Router with server-rendered route content. The homepage depends on JavaScript to render; the `noscript` fallback in `index.html` is only a small contact message, not the complete site.
2. The requested route map is not implemented. The router currently distinguishes only `/` and `/admin`; product, agents, services, work, about, contact and legal routes are not separate pages.
3. The current build scripts use npm/Vite and do not provide the playbook's requested Next.js, Tailwind v4, GSAP/ScrollTrigger, Lenis, Motion, MDX, Playwright, axe or Lighthouse CI foundation. Do not silently claim these are present.

### High — signature visual effects and interaction
4. Hero uses a CSS grid, radial glow and orbit decoration. It does not implement the playbook's liquid cursor reveal with a top photographic/architectural layer and cyan blueprint layer.
5. Products are static cards. The first three entries use generic letter symbols (R/K/P); there is no pinned ~300vh sequence, four-shape Pramanix mark → Sentinel → Trace → Blackbox particle morph, copy crossfade or progress rail.
6. Agents are a static SVG network and four static workflow rows. There is no cursor-avoiding swarm, streaming terminal log or three scenario chips.
7. Services use a conventional grid. The playbook calls for a six-card CSS-3D cylinder carousel with drag/inertia, snapping, arrows and keyboard controls, plus mobile/reduced-motion grid fallback.
8. Work is a text list without case-study imagery or clip-path reveal. No client, problem or outcome claims should be invented to fill the gap.
9. Process uses three static columns rather than sticky horizontal steps with a cyan progress line, timelines and deliverables.
10. Footer has no hyperspace transition or full-width PRAMANIX wordmark.

### Medium — design system and navigation
11. The current header is fixed and translucent; the playbook specifies a 64px sticky navigation that hides on scroll down and returns on scroll up, with an accessible full-screen mobile overlay and a products mega-menu.
12. The current brand mark is drawn inline in `src/components/Brand.tsx`. Before changing it, compare it to the exact approved logo geometry in Chapter 06 and the genuine supplied logo asset. Do not approximate or regenerate the logo.
13. The current font setup uses Manrope, Instrument Serif and DM Mono. The playbook calls for Instrument Serif, Geist and Geist Mono. The color tokens are close to the playbook's dark direction, but the logo teal and bright screen cyan must remain distinct and restrained.

### Content integrity
14. Existing project records include accurate status distinctions and no client metrics or testimonials. Keep that honesty. The playbook says product details for Sentinel, Trace and Blackbox must remain clearly marked TODO until real one-line promises, features and statuses are supplied.
15. The existing proof section correctly avoids fabricated numbers. Keep proof as principles or explicit TODOs until verified project, uptime or automation figures are supplied.
16. The existing contact form is connected to Supabase when configured and falls back to an email draft otherwise. Preserve that behaviour and privacy boundaries during any migration; do not replace it with a fake success state.

### Follow-up source inspection (2026-12-01)
17. The current data file lists Restovra, KavachScan, Pramanix AI, SECOND LIFE ID, and Pramanix Shelf / Reading Room. Sentinel, Trace and Blackbox are not present in the inspected portfolio data. This is a product-roadmap clarification, not permission to rename existing products or invent three new ones.
18. `vercel.json` currently sets `script-src 'self'`, while `docs/SECURITY.md` and `docs/DEPLOYMENT.md` describe loading Three.js from cdnjs and Tailwind from cdn.tailwindcss.com. If those CDN resources are still requested by the production experience, this CSP will block them. Verify actual production requests and console violations before editing the policy; do not broaden CSP blindly.
19. `src/components/InquiryForm.tsx` contains a `#privacy` link. The inspected homepage component does not define a matching privacy section. Verify whether a separate route or embedded privacy content handles this before changing the link.
20. The current form's fallback is a prefilled `mailto:` draft and explicitly tells the visitor to press Send in their email app. Preserve this accurate disclosure if the Supabase integration is migrated.

## Required implementation sequence

Follow the PDF's Phase 0–12 sequence, one focused phase/PR at a time:
- Phase 0: visual screenshots at 1440px and 390px, Lighthouse (desktop/mobile), axe and screenshot archive. Page text/DOM review is complete; viewport screenshots, Lighthouse and axe remain pending because the current connected browser interface cannot provide those outputs.
- Phase 1: foundation and route/rendering architecture.
- Phase 2: accessible UI kit and styleguide.
- Phase 3: all nine static homepage sections, complete without WebGL.
- Phase 4: one persistent WebGL canvas and GPU/reduced-motion fallbacks.
- Phase 5: hero liquid reveal.
- Phase 6: product particle morph.
- Phase 7: agent swarm.
- Phase 8: services carousel, work, process and proof.
- Phase 9: footer hyperspace and contact.
- Phase 10: inner pages.
- Phase 11: hostile QA and hardening.
- Phase 12: performance and launch.

## Gate before Phase 1

The PDF says to review each Vercel preview on laptop and phone and approve before moving to the next phase. Keep the production branch untouched; each phase should be a focused previewable PR. The current repository's Vite/Supabase admin and inquiry integration need a migration plan before the framework foundation is replaced.

**Phase 0 remains open.** Do not report it complete until the 1440px/390px screenshots, Lighthouse reports and axe results are attached. The production URL was inaccessible from this session's web reader, and no local Playwright/Lighthouse/axe execution has been performed.
