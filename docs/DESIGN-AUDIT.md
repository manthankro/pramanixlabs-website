# PramanixLabs design and repository audit

**Reviewed:** 14 December 2026
**Scope:** Current Next.js site, shared content, visual system, primary navigation, homepage flow and repository hygiene.

## What the repository contains

- The live site is built with the Next.js App Router under `app/`.
- Shared company, service and product details are in `src/data/content.ts`; product states and descriptions should remain grounded in that catalog.
- The homepage is composed from sections in `components/sections/` and shares the global styling in `app/globals.css`.
- The contact form supports the configured Supabase path and its existing email fallback. The site must not claim a submission succeeded unless the active path confirms it.
- Older Vite-era code and shared helpers remain under `src/`. Some are still referenced, so removing that tree requires a dependency audit first.

## Strongest design material to preserve

- The compact Pramanix Labs mark and black, white, graphite and cyan identity.
- The restrained mono labels, large editorial typography, precise rules and subtle dot-grid surface.
- The clear product and service catalog, with each initiative's actual status.
- Purposeful motion, reduced-motion handling and the explanatory label on conceptual hardware artwork.
- Honest trust language: no invented usage figures, testimonials or production claims.

## Refinements applied

- Added the Agents section to the main navigation so all five major homepage destinations are discoverable on desktop and mobile.
- Removed duplicated numeric prefixes from the mobile navigation; each link now has one readable label.
- Aligned navigation and section indexes across Systems, Agents, Capabilities, Labs, Process, Proof and Hub.
- Kept the homepage's dark system canvas continuous through manifesto and proof sections, with higher-contrast copy and the existing cyan accent.
- Added a compact-width navigation breakpoint so the menu does not crowd the brand or calls to action.

## Repository risks and follow-up

- The global stylesheet has grown through appended phase overrides. Consolidate duplicate rules into the original component sections in a dedicated cleanup after visual behavior is captured.
- Legacy Vite files, untracked duplicate route files, and `tmp/` / `output/` content are present. Their ownership and references are unclear; they were not deleted as part of a visual audit.
- The repository does not have a tracked root package lockfile. Confirm the team's package-manager choice before generating one.
- A local build can verify compilation and types, but real-device behavior, accessibility tooling, and Lighthouse performance need separate checks before launch.

## Design direction

Treat the site as a precise engineering studio, not a generic AI startup template: lead with a clear point of view, explain real systems and services, distinguish shipped work from concepts, and give visitors a direct path to the right contact route. Use animation to clarify the systems story while keeping navigation, content and forms usable without it.

## Reference adaptation: Kenis Building Resources

The supplied `/resources` page uses a terminal-like directory index: black canvas, quiet path labels, generous spacing, thin outlined rows, and expandable entries. The page favors immediate scanning and lets visitors open detail only when they need it. I applied those interface patterns to Pramanix Labs while keeping the studio's own content and cyan logo accent:

- Section eyebrows now expose directory paths such as `> ls systems/` and `> ls capabilities/`.
- Services and portfolio entries use native expandable rows with visible status, then reveal descriptions, tags and available repository/contact links.
- The header, hero, content surfaces and footer share a sparse monochrome terminal-inspired treatment. Cyan remains a small brand accent.
- The existing product study, agent simulation, product records, contact flow, reduced-motion behavior and secondary routes remain in the repository.

The reference's directory-listing interaction informed this design; its third-party resource text, tool recommendations and website links were not copied into the Pramanix Labs site.
