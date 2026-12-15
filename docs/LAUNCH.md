# Phase 12 — launch readiness

This checklist records the local evidence for the current Next.js application. Production release remains gated on the owner confirming the canonical domain and completing authenticated Vercel and real-device checks.

The conversation calls this work Phase 12; the Master Pack names the final release work Gate 6 / implementation Phase 8. This checklist follows that final QA and launch scope.

The Master Pack requires the existing backend contracts and workflows to remain unchanged. The unshipped Phase 9 inquiry migration and Edge Function changes have been removed, and the authenticated inbox query and contact form now match the existing inquiry schema and endpoint contract.

The supplied split emblem is used with the `PRAMANIX LABS` wordmark in the header, footer, admin lockup and homepage hero. The supplied Pramanix AI artwork appears only on its product page; the portfolio's existing project records and statuses remain the source of truth. See [the asset register](./ASSETS.md).

The current local audit reports lint, typecheck, Webpack production build, link checks and route accessibility checks passing. The full browser suite was interrupted after 39 of 52 checks (38 passed, 1 skipped); run it again on the pushed candidate before treating the release gate as complete. `npm audit --omit=dev` reported zero known vulnerabilities after adding the npm lockfile.

## Local evidence

- [x] Production build completes with `npm run build -- --webpack`.
- [x] Security headers are defined for all Next.js routes in `next.config.ts`; development omits HSTS and allows its local WebSocket connection.
- [x] Homepage hero artwork preload is limited to `/`.
- [x] `npm run analyze:bundle` reports the scripts referenced by the production homepage and their compressed sizes.
- [x] Initial JavaScript target of 180 KiB gzip: **met**. The production homepage references 9 modern-browser script assets totaling 149.1 KiB gzip (each asset compressed separately). The 38.7 KiB gzip `nomodule` polyfill is reported separately because module-capable browsers do not download it.
- [x] Deferred scene and form code: Three.js/R3F scenes load only after a suitable desktop GPU tier and visibility checks; touch devices use static/2D fallbacks. GSAP/Lenis and Supabase client code load from their runtime effects or inquiry submission.
- [ ] Lighthouse performance ≥90 and accessibility, best practices, and SEO =100: not measured on an authenticated production preview.

## Before production

- [ ] Confirm the production domain, then update `src/lib/seo.ts`, Vercel domain settings, canonical metadata, sitemap, and Supabase `SITE_ORIGIN` together.
- [ ] Verify CSP, HSTS, console violations, canonical tags, sitemap, robots, social cards, and direct loading of every public route on the protected preview.
- [ ] Run desktop and mobile Lighthouse on the deployed preview; record LCP <2s, CLS <0.05, INP <200ms, and the playbook scores with the browser profile and test URL.
- [ ] Review 1440px and 390px layouts on a laptop and real phone. Check reduced motion, keyboard navigation, touch fallback, no-WebGL fallback, and contact submission.
- [ ] Configure Vercel Analytics and Speed Insights in the project account only after the owner approves the account-level setup and privacy disclosure.
- [ ] Re-run lint, typecheck, production build, and the full Playwright suite against the final candidate.

## Release boundary

No production deployment, DNS change, analytics account configuration, or production Supabase change was performed for Phase 12. The Vercel canonical URL currently remains the repository's placeholder in `src/lib/seo.ts`; do not advertise it as the confirmed production domain.
