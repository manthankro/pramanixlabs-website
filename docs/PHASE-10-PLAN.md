# Phase 10 plan — Inner pages

## Scope

- Give every public route distinct title, description, canonical URL and Open Graph text; make sitemap and robots use the same canonical base and only index public routes.
- Add an accessible product detail flip that uses only current descriptions, tags and release states.
- Add the 404 physics moment as a tier-aware view on the persistent WebGL canvas, with a static fallback.
- Add an understated route-enter transition that respects reduced motion and leaves the shared canvas mounted.
- Add route-matrix, metadata, sitemap, interaction and axe coverage.

## Content boundary

- The checkout contains no MDX compiler, verified client case studies, outcome metrics, images or testimonials. Keep `/work/[slug]` clearly labelled as project profiles using the existing source-of-truth project records; do not invent case studies or install an unconfigured content pipeline.
- Preserve the current real project names and product status labels.

## Risks and completion gate

- Route transitions must not remount the WebGL canvas or animate layout; reduced-motion users receive no entrance animation.
- Product flip must be keyboard operable and expose state to assistive technology.
- Verify the full public route set for unique metadata, sitemap entries and axe issues. Production domain and source case-study assets remain owner supplied configuration/content.
