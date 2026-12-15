# Phase 3 — Static homepage

## Scope

Phase 3 keeps the existing Pramanix visual system and the responsive work from `fix/mobile-responsive-polish`. It does not redesign the site or introduce new product claims.

The current homepage is server-composed from nine sections: hero, manifesto, products, agents, services, work, process, proof and final contact CTA. This phase adds an explicit JavaScript-disabled regression test for that content contract.

## Files

- `tests/no-js-homepage.spec.ts` — launch Chromium with JavaScript disabled and verify the nine sections, primary headings and contact action remain available.
- `docs/PHASE-3-PLAN.md` — record phase scope and acceptance evidence.

## Risks and constraints

- Client components may enhance visuals and interactions, but the essential page copy and navigation must remain server-rendered.
- WebGL is decorative enhancement; it must not be required to read or navigate the page.
- Keep current portfolio labels honest. Do not invent product readiness, customer outcomes, metrics, testimonials or case studies.
- Preserve the existing Supabase contact submission and mailto fallback.
- Do not trigger Vercel deployments while the daily deployment quota is exhausted.

## Verification

Run the repository quality workflow: lint, typecheck, production build, Playwright and axe. The mobile viewport checks remain part of the suite.

The full playbook gate is not closed by CI alone. JavaScript-disabled behavior is tested in CI, but Lighthouse mobile >=95 and owner review of a fresh desktop/mobile preview remain outstanding while Vercel deployment quota is unavailable.
