# Playbook implementation status

Checked: 2026-12-01  
Branch: playbook/phase-2-ui-kit  
Production: main remains untouched.  
Phase 1 preview: latest deployment for commit 99a5b71 is READY; GitHub quality workflow run 46691800052 passed. Owner device review is still pending.  
Phase 2: implementation underway on an isolated branch; see docs/PHASE-2-PLAN.md.

A component existing in the branch is not a completed phase: every PDF DONE WHEN gate must pass, including preview/device review where specified.

| Phase | PDF deliverable | Current evidence | Gate |
|---|---|---|---|
| 0 Audit | screenshots at 1440/390, Lighthouse desktop/mobile, axe, copy inventory, audit report | docs/AUDIT.md and docs/old-copy.md exist; source and live DOM reviewed; screenshot archive and Lighthouse reports absent; axe only currently runs on homepage in branch CI | Open |
| 1 Foundation | Next App Router, strict TS, pnpm, Tailwind v4, fonts/tokens, layout/nav/footer, smooth scroll, metadata/SEO, all routes, Playwright + axe + CI green | Latest phase-1 commit has a READY Vercel preview and passing npm-based CI. Device review remains pending. The branch uses npm/package-lock rather than the PDF's pnpm/pnpm-lock requirement; this deviation must be reconciled or explicitly accepted. | Preview ready; owner review and package-manager compliance open |
| 2 UI kit | all Chapter 06 components and /styleguide noindex; all states; axe + keyboard | Added reusable Input/Select fields, interactive Chip, SplitReveal, responsive noindex /styleguide gallery, component refinements and Playwright/axe coverage. CI and Vercel preview validation pending. | In progress |
| 3 Static homepage | all 9 server-rendered sections, static media, no-WebGL/JS-off quality, mobile polished, Lighthouse mobile ≥95 | Homepage sections are server-composed; real content and static artwork exist. No-JS verification and mobile Lighthouse ≥95 report absent. Work imagery is stylised UI artwork rather than verified case-study evidence | Partial |
| 4 WebGL infrastructure | one persistent Canvas, View.Port, dynamic idle load, GPU tiering, performance degradation, offscreen pause, debug overlay | Shared Canvas, View.Port, dynamic load, GPU tier and debug overlay code exist. Tier switching, empty View test, resource cleanup/context loss and real device behavior not demonstrated | Partial |
| 5 Hero liquid reveal | ping-pong FBO trail, decay, velocity brush, noise/refraction, touch idle path, static low-tier fallback, 60fps and mobile validation | Hero component and shader exist, but inspected shader is a simple mouse-distance ripple/grid shader; no ping-pong FBO trail, velocity brush or noise/refraction pipeline. No paired supplied image assets verified | Not complete |
| 6 Product particle morph | mark → Sentinel → Trace → Blackbox, 20k/8k tier counts, pinned ~300vh, ScrollTrigger, crossfade, mobile static fallback | Current ProductStory uses three current project records, IntersectionObserver, 36 CSS particles and CSS emblems. It is not the specified four-shape WebGL particle morph. Sentinel/Trace/Blackbox copy and assets are not supplied in current project data | Not complete; product inputs blocked |
| 7 Agent swarm | 120–300 boids, task targets, cursor avoidance, handoff pulses, terminal log + 3 scenarios, WebGL/Canvas2D/SVG tiers, CPU budget | Agent demo uses 110 nodes on Canvas2D, cursor avoidance, scenario chips and simulated terminal text. It does not meet agent count, WebGL high tier, hand-off behavior, reduced-motion static SVG or CPU budget gate | Partial |
| 8 Services/work/process/proof | accessible six-card CSS-3D cylinder with drag/inertia/snap/wheel/keyboard; real work case studies; sticky process; truthful proof | Six-service carousel, work list, process and truthful proof section exist. Carousel lacks demonstrated wheel/inertia and screen-reader slide labels; work has no verified outcomes/images; process is three static columns | Partial |
| 9 Footer/contact | hyperspace tunnel, validated RHF+Zod server action, Resend, anti-spam, rate limiting, E2E success/validation/server-failure | Footer wordmark and CSS reveal exist. Contact uses existing Supabase Edge Function or mailto fallback; no Resend/server action/rate-limit/Turnstile evidence. Preserve current safe fallback until a secure migration is tested | Partial |
| 10 Inner pages | product detail template, MDX case studies, agents/services/about/404, transitions, per-route axe/metadata/OG/sitemap | Route stubs/pages exist for products, agents, services, work, about, contact, legal. Product/work detail pages are generic project summaries, not full playbook templates. MDX, View Transitions, per-route axe and unique OG images not verified | Partial |
| 11 QA/hardening | cross-browser/device matrix, JS-off, slow 3G, context loss, 10-min memory, 200% zoom, keyboard, VoiceOver, docs/BUGS.md zero high/medium issues | Playwright config currently runs Chromium desktop. Tests cover homepage, contact navigation, mobile menu and homepage axe. No docs/BUGS.md or broad device/browser matrix evidence | Not complete |
| 12 Performance/launch | asset optimization, bundle analysis, Lighthouse CI, analytics/Speed Insights, security headers, custom domain/redirects, launch report | Vercel config targets Next.js; no LHCI script/config or final docs/LAUNCH.md evidence; Vercel dashboard says Analytics and Speed Insights not enabled. Production custom domain and security settings need verification | Not complete |

## Phase 2 validation and remaining work

1. Run the full GitHub quality workflow on `playbook/phase-2-ui-kit`; fix lint, type, build, Playwright and axe failures before opening the preview for review.
2. Confirm the `/styleguide` Vercel preview at desktop and mobile sizes, including reduced-motion and keyboard use. Owner review is still required to close Phase 2.
3. Resolve the Phase 1 package-manager deviation: the PDF asks for pnpm, while the working branch currently uses npm because of the earlier Vercel registry compatibility failure. Do not claim exact Phase 1 spec compliance until this is addressed.

## Immediate blocker and next actions

1. The supplied Vercel log shows installation fails before compilation: pnpm 10.4.1 cannot fetch npm registry metadata and throws ERR_INVALID_THIS (Value of \"this\" must be of type URLSearchParams). This is consistent with a Node/pnpm runtime compatibility issue; the log does not prove the exact runtime version.
2. Added an explicit Node 22.x engine constraint to package.json to avoid Vercel selecting a newer incompatible runtime. This is a targeted compatibility fix, not yet verified until a fresh preview build completes.
3. The branch still has no pnpm-lock.yaml. Generate and commit it after a real pnpm install; keep CI/install reproducible and avoid claiming dependency integrity until frozen-lockfile install passes.
4. Once the preview is Ready, verify all routes and interactions at 1440px, 768px and 390px; capture screenshots; run the required Lighthouse and axe gates; have the owner review the preview on laptop and phone.
5. Only after Phase 1 passes its gate, begin Phase 2 as a focused phase PR. Continue in PDF order and do not skip acceptance gates.

## Integrity constraints

- Do not replace the real portfolio with Sentinel/Trace/Blackbox fiction. The playbook itself says to leave product promises/features/status as TODO until supplied.
- Do not fabricate case-study clients, metrics, testimonials, project images, email addresses, calendar links or analytics results.
- Preserve the existing Supabase inquiry function, admin protections, and honest mailto fallback until any replacement has passed security and end-to-end tests.
- Keep production main untouched until the phase preview has passed and the owner has reviewed it.
