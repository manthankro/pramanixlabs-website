# Phase 0 — Live website audit

Date: 2026-12-20
Target: https://pramanixlabs-website.vercel.app/
Repository: https://github.com/manthankro/pramanixlabs-website
Branch: redesign/phase-0-audit

## Scope and method

Non-invasive first-pass review of the deployed homepage and repository's canonical design brief. No application code, backend, database, authentication, forms, or production settings were changed.

**Evidence limitation:** desktop/mobile screenshots, browser interaction checks, axe results, and Lighthouse desktop/mobile reports have not yet been captured. These remain open; do not infer visual defects or performance scores from text-only inspection.

## Existing strengths to preserve

- Current tagline: “Intelligence, made provable.”
- Real portfolio and candid statuses: Restovra (in development), KavachScan (controlled evaluation), Pramanix AI (public repository).
- Honest evidence boundaries and sample-data disclaimers.
- Existing project enquiry and email-draft beta/feedback flows.
- Existing sections for systems, agents, capabilities, work, process, proof, and contact.
- Existing navigation and footer links to products, agents, services, work, about, contact, social profiles, and legal pages.

## First-pass opportunities

1. Improve homepage pacing and hierarchy without deleting useful content.
2. Make the hero headline, concise positioning, and two primary actions the first clear focal point.
3. Simplify visible top-level navigation while retaining access to all current routes.
4. Give the three real products distinct presentation while preserving exact descriptions and statuses.
5. Keep proof/evidence boundaries prominent but visually quieter; never fabricate metrics, clients, testimonials, screenshots, or outcomes.
6. Preserve the existing enquiry behavior and its “review before sending” semantics.
7. Apply the exact split emblem and canonical tokens; use teal sparingly as a signature line.
8. Verify mobile reflow for labels, product cards, forms, navigation, and diagrams.

## Selected design direction

**Precision Technology** — Linear's interface clarity, Vercel's typographic confidence, and Apple's pacing/product focus, expressed through Pramanix's own split emblem and teal center line.

Follow AGENTS.md and docs/PLAYBOOK.md as the canonical design system. Do not create a parallel token system.

## Required evidence still outstanding

- [ ] Full-page desktop capture at 1440px
- [ ] Full-page mobile capture at 390px
- [ ] Tablet capture at 768px
- [ ] Lighthouse desktop report (Performance, Accessibility, Best Practices, SEO)
- [ ] Lighthouse mobile report (Performance, Accessibility, Best Practices, SEO)
- [ ] axe accessibility scan
- [ ] Keyboard-only navigation and form interaction checks
- [ ] Inventory of all routes and interactive behaviors
- [ ] Baseline scores and console/runtime errors

## Phase 0 gate

**Status: PARTIAL — content/structure review completed; visual, accessibility, and performance evidence pending.**

No implementation changes are included. Complete the outstanding evidence and review it before marking Phase 0 accepted or beginning Phase 1 in a separate PR.
