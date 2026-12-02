# Pramanix website playbook status

Checked: 2026-12-02 against the supplied December 2026 PDF and the Phase 5 source branch. Production `main` remains untouched. PRs #21–27 remain open and draft.

## Acceptance gaps

| Phase | Current evidence | Still needed before the PDF gate is closed |
|---|---|---|
| 0 — Audit | `docs/AUDIT.md` and `docs/old-copy.md` exist. | Archive 1440px and 390px screenshots, desktop/mobile Lighthouse reports, and an axe report. No code change is part of the audit phase. |
| 1 — Foundation | Next App Router, routes, tokens, nav/footer, metadata, sitemap, JSON-LD, Playwright and CI exist. | Reconcile the PDF's pnpm requirement with the repo's npm packageManager and install workflow; no tracked lockfile currently exists. Complete owner laptop/phone preview review. |
| 2 — UI kit | Reusable UI components and noindex `/styleguide` exist; tests are present. | Record keyboard/axe and layout-shift acceptance evidence on the preview at desktop and mobile sizes. |
| 3 — Static home | Nine sections, server-rendered text and JavaScript-off test exist. | Produce the specified static media, phone review, and mobile Lighthouse score of at least 95. Existing work cards are not verified case studies. |
| 4 — WebGL infrastructure | Shared R3F Canvas, `View.Port`, tier detection, degradation, visibility pause and debug overlay exist; CI passed for the phase branch. | Demonstrate empty-View behavior, tier switching, cleanup/context recovery and real-device performance. |
| 5 — Hero reveal | Phase 5 implementation and Playwright regressions exist; PR #26 checks passed. | Review the protected preview on a laptop and real phone; measure 60fps on a mid-range laptop and confirm no LCP regression and iOS/Android behavior. |
| 6 — Product morph | Draft PR #27 is stacked on Phase 5. Latest commit `54cb66c` passed clean install, lint, typecheck, production build and all 23 Playwright tests, including live tier-degradation, static-layout and reverse-scroll regressions. | Review forward/reverse scrolling, pin boundaries and readability on laptop and real phone; confirm real-device performance. The PDF's Sentinel/Trace/Blackbox names conflict with current Restovra/KavachScan/Pramanix AI records; do not replace current records absent owner direction. |
| 7 — Agent swarm | Phase 7 implementation and automated regressions are in progress on a branch stacked on Phase 6. The Agents scene uses 180 task-targeted agents; desktop high tier uses the shared R3F Canvas, mid/low tiers use a bounded Canvas2D renderer, and touch/reduced-motion/no-WebGL uses a server-rendered static SVG. Three keyboard-accessible scenarios update the labeled simulated hand-off log. | Run the complete quality suite and inspect the protected preview. Measure CPU below 15% while visible and verify 0% while offscreen on a mid-range laptop; confirm real-phone presentation. Keep PR draft and unmerged. |
| 8 — Services/work/process/proof | Six services, project list, process and deliberately truthful proof section exist. | Complete carousel input/semantics and sticky process; supply real case-study images, verified outcomes and any genuine testimonials before adding them. |
| 9 — Footer/contact | Footer and existing Supabase inquiry flow exist. | Implement and test the specified secure form/security path and hyperspace effect only when its delivery provider, verified sending domain, anti-spam setup and rate-limit service are configured. Preserve current Supabase handling until then. |
| 10 — Inner pages | Product, work, agents, services, about, contact and legal routes exist. | Complete page templates and route-by-route axe, unique metadata/OG and sitemap verification. Product features and case-study material need verified source copy. |
| 11 — Hostile QA | Chromium desktop Playwright coverage exists. | Complete cross-browser/device, slow-network, context-loss, memory, zoom, keyboard and VoiceOver matrix; track findings in `docs/BUGS.md`; close all high/medium issues. |
| 12 — Performance/launch | Vercel project config and basic headers/redirects exist. | Optimize assets, add bundle/Lighthouse reporting and Analytics/Speed Insights, verify security headers and custom domain, and write `docs/LAUNCH.md`. No production changes are authorized. |

## External inputs and manual gates

- The preview is protected by Vercel Authentication. An authenticated fetch works, but browser-only laptop/phone review and a real phone remain owner-side gates.
- No verified client case studies, outcome metrics, testimonials, team portraits, product logo files, or product copy for Sentinel/Trace/Blackbox were found in the current repository.
- Sending-domain/provider secrets, rate-limit/anti-spam credentials, Vercel Analytics/Speed Insights settings, custom-domain status, and production security settings require account configuration and must not be guessed or placed in client code.
- A draft PR can trigger the repository's Vercel preview integration. That is a preview only; no production deploy or `main` write is allowed.

## Integrity rules

- Follow the PDF when it does not conflict with the current repository's verified product truth or this user's explicit scope. The repo's `AGENTS.md` and working playbook prohibit inventing products, claims, results, images, testimonials or integrations.
- Keep all changes stacked from the preceding playbook phase; keep each phase PR open and draft.
- Do not mark a phase complete until its PDF gate is evidenced. Do not treat CI as proof of phone review, Lighthouse scores, real-device frame rate or external account setup.
