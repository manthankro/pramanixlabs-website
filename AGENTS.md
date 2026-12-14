# Pramanix Labs website — source of truth
Follow docs/PLAYBOOK.md exactly. One phase per PR; do not invent. Follow the supplied PramanixLabs Brand and Website Master Pack: use core ink #080B10, paper #F2F1ED, signal teal #00BFCB, light text #E8EEF5 and steel #68717D; use an accessible lighter steel for small text when the base token fails contrast. The owner later supplied the split emblem as the PramanixLabs company logo and asked to use it on this website; this explicit correction supersedes the pack's older text-only parent wordmark note. Keep project names, descriptions and statuses aligned with `src/data/content.ts`; do not invent portfolio entries from the PDF's reference artwork. Typography Instrument Serif, Geist, Geist Mono. No stock tech clichés, purple gradients, blanket glassmorphism or emoji.

Non-negotiables: preserve Supabase, schema, migrations, RLS, auth, storage, Edge Function contracts and inquiry/admin workflows; do not change backend behavior without explicit approval. Server-render all text; one persistent WebGL Canvas; touch/low-GPU/reduced-motion/no-WebGL fallbacks; animate only transform/opacity/clip-path/filter; semantic landmarks, one h1, skip link, visible focus, keyboard controls, alt text and aria-live; never fabricate clients, metrics, testimonials or product features. Targets: LCP <2s, CLS <.05, INP <200ms, initial JS <180KB gz, Lighthouse performance >=90 and a11y/best-practices/SEO=100. Run the repository's npm lint, typecheck, build and test scripts. One phase per PR; review preview before next phase.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
