# Pramanix Labs Website Playbook

**Canonical source:** the user-supplied *Pramanix-Website-Playbook.pdf* (Edition 01, Dec 2026). This file is a working implementation brief. If a detail here differs from the PDF, the PDF wins. Do not invent product claims, client results, metrics, testimonials, screenshots or integrations.

## North star

**Precision you can see.** Every visual effect should reveal the system beneath the surface: surface to system, logo to code, product to internals. The Pramanix mark is two mirrored battlement-like halves held apart by one precise teal line; that line is the recurring site motif.

The site should combine Vercel's typographic confidence, Apple's pacing and product focus, Lusion's craft in only a few moments, and Linear's clarity in product UI. Avoid generic SaaS templates, purple gradients, blanket glassmorphism, stock tech clichés, emoji icons and effects that have no message.

## Non-negotiable design rules

1. One idea per viewport.
2. Typography is the hero: desktop display headlines generally 72–160px, tight tracking.
3. Near-black, off-white and one restrained cyan accent. Cyan should occupy less than 5% of pixels.
4. Motion must reveal, guide or provide feedback. Remove decorative-only animation.
5. Maximum 2–3 WebGL moments; quiet sections make them matter.
6. All copy must remain readable without effects, with JavaScript disabled and under reduced motion.
7. Target 60fps on a mid-range laptop; render the hero text immediately.

### Tokens

| Token | Value |
|---|---|
| Background | `#06070A` |
| Surface | `#0D0F14` |
| Elevated | `#14171E` |
| Line | `#1A1D24` |
| Strong line | `#2A2E37` |
| Text | `#F2F1ED` |
| Secondary text | `#B9BCC3` |
| Muted text | `#8A8F98` or lighter |
| Logo teal | `#007B93` |
| Dark-site accent | `#19C3E6` |
| Warm glow (optional) | `#E8B46A` at 10–25% opacity |
| Error | `#FF5A5F` |

Use logo teal for the mark, light surfaces and print. Use bright cyan for dark-site lines, focus rings, glows and one highlighted word. Body text on near-black must meet WCAG AA contrast.

### Typography and layout

- Instrument Serif for display; Geist for UI/body; Geist Mono for labels and code.
- Load with `next/font`.
- Desktop: 12 columns, 24px gutters, max width 1440px, 64px outer margin. Mobile: 4 columns, 16px gutters, 20px outer margin.
- 4px base grid. Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256px.
- Section gaps: 192–256px desktop, 96–128px mobile.
- Radius: 0 full-bleed media, 12px cards, 999px pills/buttons. Prefer 1px hairlines over muddy shadows.
- Motion: 150ms fast, 400ms base, 900ms slow, 1400ms cinematic; ease-out-expo `cubic-bezier(.16,1,.3,1)`; ease-in-out-quart `cubic-bezier(.76,0,.24,1)`; stagger 40–80ms.
- Animate only transform, opacity, clip-path and filter. Never animate layout properties.

### Logo

Use the exact supplied geometry, not a generated substitute. The SVG construction in Chapter 06 uses viewBox `148 96 216 320` with two mirrored paths and an 8×320 center line. Preserve both halves and the center line; never recolour, separate, move, remove, stretch, rotate, outline or add gradients/glow to the halves. Clear space is one prong height (~18% mark height); minimum screen height 24px; below 32px keep the line at least 1.5px.

## Sitemap

- `/` Home
- `/products` overview
- `/products/sentinel`, `/products/trace`, `/products/blackbox` product template
- `/agents`
- `/services`
- `/work`, `/work/[slug]` (MDX case studies)
- `/about`
- `/journal` (optional v1)
- `/contact`
- `/legal/privacy`, `/legal/terms`
- custom 404 with the physics effect

## Homepage blueprint

1. **Hero:** full viewport. Kicker “PRAMANIX LABS · PUNE”; serif headline “Intelligence, made provable.”; subline “An independent studio building AI agents, products and software that do real work.”; CTAs “Start a project” and “See our products ↓”. Architectural/photo top layer and cyan blueprint bottom layer; thin cyan scroll cue.
2. **Manifesto:** “We don't ship demos. We ship systems that run in the real world, measured, explained, and built to last.” 3–4 lines, 48–64px; word opacity scrubs from 15% to 100%.
3. **Products:** ~300vh pinned sequence on desktop. Left: product name, one-line promise, 3 features, Explore. Right: particles morph Pramanix mark → Sentinel → Trace → Blackbox; 3-tick progress rail; copy crossfades. Mobile: unpinned cards/static renders.
4. **Agents:** “Agents that work while you don't.” Swarm left, terminal log right, 3 use-case chips; cursor avoidance and hand-offs.
5. **Services:** “Build with us.” Six cards: AI Systems, SaaS Products, Web Apps, Mobile Apps, Custom Software, Automation. CSS-3D cylinder with drag, arrows and keyboard; grid fallback on mobile/reduced motion.
6. **Work:** 2–4 real case studies with client/type, problem, result metric and image. Clip-path reveal; “View” cursor disc. Never invent outcomes.
7. **Process:** Imagine → Build → Evolve; horizontal sticky steps, timelines/deliverables and cyan line drawing between steps.
8. **Proof:** real project counts, uptime, hours automated only; logo marquee; 1–2 genuine testimonials with names/photos. Until verified, use principles and explicit placeholders.
9. **CTA + footer:** “Let's build what's next.” Large email, Start a project and calendar link; sitemap/socials; “Pramanix Labs · Technology, built with purpose · Pune, India”; copyright; hyperspace transition; full-width PRAMANIX wordmark.

### Product detail template

Hero (logo/name/real one-line promise/status/CTA/device UI) → problem → 3–5 feature-tour steps → animated architecture diagram → specs/integrations → accessible FAQ → CTA and links to the other products. The PDF explicitly says to leave TODOs for each product's promise, three features and status until real copy is supplied.

### Case study template

Hero image → client/year/role/stack → Challenge → Approach (images) → Result (2–3 verified metrics) → genuine quote → next case study. Use MDX.

### Contact template

Split layout. Left: “Tell us what you're building.”, email and calendar link. Right: form with name, email, company, project type, budget range, timeline and message. Validate with Zod + React Hook Form; server action to Resend; Turnstile or honeypot; rate limiting; accessible success/error states that preserve input. Keep existing Supabase inquiry handling until a secure migration is verified; never fake a successful send.

## Effect budget

| # | Effect | Where | Decision |
|---|---|---|---|
| 01 | Liquid cursor reveal | Hero | Use |
| 02 | 3D flythrough | — | Skip v1 (high cost) |
| 03 | Click momentum / physics | 404 only | Use only there |
| 04 | Particle disintegration/morph | Products | Use |
| 05 | Genie scroll | — | Optional |
| 06 | 3D product flip | Product pages | Use on product template |
| 07 | Hyperspace tunnel | Footer CTA | Use |
| 08 | Clip-path reveal | Work/media | Use |
| 09 | CSS-3D cylinder carousel | Services | Use |
| 10 | Agent swarm | Agents | Use |

## Architecture and performance

- Next.js App Router, React 19, strict TypeScript, Tailwind v4 + CSS variables.
- Three.js + React Three Fiber + drei; one persistent fixed Canvas and `View.Port`; load with `next/dynamic({ssr:false})` after first paint/idle.
- GSAP + ScrollTrigger + SplitText / `@gsap/react`; Lenis on non-touch, non-reduced-motion devices; Motion for UI; MDX for case studies/journal.
- Forms: React Hook Form + Zod + server action + Resend. Analytics: Vercel Analytics + Speed Insights.
- Quality: ESLint, Prettier, Playwright, axe, Lighthouse CI.
- Every effect needs touch, low-GPU, reduced-motion and no-WebGL fallbacks. Pause offscreen scenes and dispose resources.
- LCP <2.0s, CLS <0.05, INP <200ms, initial JS <180KB gz; assets <2.5MB total, hero <600KB; 60fps laptop / 50+ mid Android; Lighthouse performance ≥90, accessibility/best-practices/SEO =100.
- All text is server-rendered HTML. The page must remain readable with JavaScript disabled.

## Required 12-phase sequence

0. Audit the current live site: 1440px and 390px screenshots, Lighthouse desktop/mobile, axe, copy inventory, `docs/AUDIT.md`; do not change code during audit.
1. Foundation: Next.js App Router, strict TS, pnpm, Tailwind v4, fonts/tokens, layout, accessible nav/footer, smooth scroll, metadata, sitemap/robots/JSON-LD, OG image, Playwright + axe + CI. Gate: every route renders, keyboard nav works, CI green.
2. UI kit: Button, Kicker, Card, Badge, Marquee, fields/chips, SplitReveal, ClipReveal, Magnetic, Counter; `/styleguide` (noindex). Gate: axe passes, keyboard access, no layout shift.
3. Static home: all nine server-rendered sections, real copy, static AVIF posters, DOM motion only. Gate: no-WebGL/JS-off readable, mobile polished, Lighthouse mobile ≥95.
4. WebGL infrastructure: one persistent Canvas, View.Port, GPU tier detection, PerformanceMonitor degradation, in-view pause, TierContext, `?debug=1` FPS/tier/draw-call overlay. Gate: empty View renders cleanly and tier switching works.
5. Hero liquid reveal: half-resolution ping-pong FBO trail (~0.96 decay), velocity-stretched brush, noise-distorted mask/refraction; photo/architectural top and cyan blueprint bottom. Touch uses Lissajous idle; low/none uses static top image + CSS hint; HTML headline remains LCP. Gate: 60fps mid laptop, no LCP regression, iOS/Android works.
6. Product particle morph: sample 4 shapes (mark, Sentinel, Trace, Blackbox); 20k high / 8k mid, static low; pin ~300vh, scrub 3 morphs, crossfade copy and 3-tick rail. Gate: smooth both directions, no pin jank.
7. Agent swarm: 120–300 boids with task targets, cursor avoidance, pulsing hand-offs, terminal log and 3 scenario chips; WebGL high, Canvas2D mid/low, static SVG reduced-motion. Announce scenario changes only. Gate: CPU <15% mid laptop while visible, 0% offscreen.
8. Services carousel, work, process and proof: operable six-card cylinder (drag/inertia/snap/wheel/arrows/keyboard), accessible labels and mobile/reduced-motion grid; ClipReveal work, sticky process and truthful proof.
9. Footer hyperspace + contact: instanced tunnel on footer CTA; secure validated contact form, spam protection, rate limit, accessible states, documented env vars. Gate: Playwright success/validation/server-failure tests; no client secrets.
10. Inner pages: product device flip, MDX case studies, agents/services/about/404, page transitions with persistent Canvas. Gate: every route axe-clean, unique metadata/OG and sitemap.
11. Hostile QA: Chrome/Safari/Firefox/Edge, iOS Safari/Android Chrome; resize/orientation, rapid reverse scroll, back/forward, hidden tab, context loss/restore, 10-minute memory, slow 3G, JS off, 200% zoom, keyboard and VoiceOver. Track `docs/BUGS.md`; zero high/medium open issues.
12. Performance and launch: optimize GLB (Draco/Meshopt + KTX2), AVIF/WebP sizes, preload hero only, bundle analysis, Lighthouse preview, Analytics/Speed Insights, CSP/HSTS/referrer/permissions headers, custom domain/redirects, `docs/LAUNCH.md` with scores/screenshots.

## Operating rules

- One phase per PR/session. Review the Vercel preview on laptop and phone before moving to the next phase.
- Before each phase, write a short plan (files/components/risks). After: report changes, verification, 1440/768/390 screenshots and known issues.
- After every change run `pnpm lint && pnpm typecheck && pnpm build && pnpm test`. Never silence lint or use `any` to hide errors.
- Fix bugs from root cause and add regression tests. Do not claim a phase is done until its PDF “DONE WHEN” gate is met.
