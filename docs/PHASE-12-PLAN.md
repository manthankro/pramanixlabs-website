# Phase 12 plan — Performance and launch readiness

Per the supplied Master Pack, this work maps to its final QA/launch gate (Gate 6 and implementation Phase 8). The conversation's Phase 12 label is retained for continuity.

## Scope

- Audit the current Next.js production build, static asset budget, route bundle output, and response headers.
- Apply framework-level security headers for the Next app, retaining only the source-specific allowances the app needs.
- Add a repeatable bundle-size report and launch checklist with Lighthouse, screenshots, domain, analytics and security verification fields.
- Preload only the homepage hero asset if the current render path uses it as a first-view visual.
- Run lint, typecheck, production build, full Playwright and response-header checks.

## Guardrails

- Do not deploy, change DNS/domains, configure account-level analytics, or claim Lighthouse/device targets without a real deployment and browser profile.
- Keep the known production hostname configuration explicit until the owner confirms the custom canonical domain.
- Do not add CSP allowances for unused third-party scripts or fonts.

## Completion evidence

- Local production build and route tests pass; bundle report records raw and compressed JavaScript sizes.
- `docs/LAUNCH.md` records observed local results and leaves unmeasured production/device values open.
