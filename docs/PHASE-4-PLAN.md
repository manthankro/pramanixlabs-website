# Phase 4 — shared WebGL infrastructure

## Scope

- Keep one persistent React Three Fiber Canvas mounted through the root layout and route section-specific scenes through `View.Port`.
- Detect WebGL2 capability, reduced-motion preference, CPU cores and device memory before choosing a conservative tier.
- Release the temporary WebGL capability-probe context before the shared renderer starts.
- Degrade/increase the rendering tier through Drei's PerformanceMonitor; never exceed the detected tier's resource budget.
- Pause the shared render loop when no WebGL scene is in view or the document tab is hidden.
- Keep `TierContext` as the shared tier contract for scene components.
- Expose tier, FPS and draw-call diagnostics only with `?debug=1`, including a useful `NONE` state when WebGL is unavailable.

## Files

- `components/webgl/SceneCanvas.tsx`
- `components/webgl/utils/useGPUTier.ts`
- `app/globals.css`
- `tests/webgl.spec.ts`

## Verification

CI runs lint, typecheck, build, Playwright and axe. Playwright covers the opt-in diagnostics and reduced-motion fallback. Manual visual inspection and performance profiling remain required for the full playbook gate; no Vercel deployment is triggered while the deployment quota is exhausted.
