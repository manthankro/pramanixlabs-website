# Phase 11 plan — Hostile QA

## Scope

- Add Chromium regressions for viewport/orientation changes, rapid reverse scrolling, route history, page visibility, repeated route mounting, JavaScript-off content, reduced motion, and WebGL context loss/restore when the browser supports the extension.
- Run the complete route axe suite and record all reproducible findings in `docs/BUGS.md` with severity, evidence and status.
- Inventory local browser/device availability and keep unsupported browser, phone, 200% browser zoom and 10-minute memory checks clearly marked for hands-on follow-up.

## Risks

- WebGL context loss and `document.visibilityState` vary by browser/GPU. Tests must skip only when the feature is genuinely unavailable and report that condition.
- Do not claim Firefox, Safari, Edge or physical-device coverage from Chromium emulation.
- Do not run artificial 10-minute waits as a substitute for profiling; use a repeat-mount stress check and list the real-duration profile as a manual gate.

## Completion evidence

- Lint, typecheck, production build and Playwright pass on the installed Chromium runtime.
- `docs/BUGS.md` contains current automated results and remaining device/browser gates.
