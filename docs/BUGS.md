# Phase 11 hostile QA findings

Checked: 2026-12-07. Checkout: local Phase 6 worktree with later phase changes retained.

## Open issues

| ID | Severity | Finding | Evidence | Status |
|---|---|---|---|---|
| QA-11-01 | Medium | Firefox/WebKit/Safari/Edge, real-phone, browser-level 200% zoom and 10-minute memory profiling remain unverified. The local Chromium test simulated 3G throttling; it does not replace a real network run. The available Playwright install includes Chromium only; no Firefox, WebKit/Safari, Edge, iOS or Android runtime is available here. | `npx playwright install --list` reported Chromium installations only. | Open: owner/device lab run required |
| QA-11-02 | Medium | The Phase 10 work route currently uses transparent project profiles rather than MDX case studies. No MDX compiler or verified client case-study content/assets exist in the checkout. | `docs/PHASE-10-PLAN.md`; repository inventory. | Open: source material required |

## Environment-limited checks

| ID | Severity | Finding | Evidence | Status |
|---|---|---|---|---|
| QA-11-03 | Medium | Headless tab switching did not change the first page's `document.visibilityState` from `visible`, and WebGL context loss/restore could not run because no shared WebGL renderer initialized. Renderer pause/resume on hidden tabs and context restoration still need a browser/GPU run that exposes those states. | Phase 11 visibility check observed `visible`; context test skipped when no canvas was initialized. | Open: real browser/GPU run required |

## Closed during this pass

- Automated Phase 11 Chromium subset: 7 passed, 1 skipped because the runtime did not initialize WebGL.
- Complete Chromium suite: 44 passed, 3 skipped (two Supabase submissions have no local public configuration; WebGL context restoration has no initialized canvas).
- Lint, TypeScript, and production build passed.
- Repeated viewport changes, scroll reversal, back/forward, tab switching, touch viewport interaction, throttled 3G route loading, and repeated route mounting passed.
