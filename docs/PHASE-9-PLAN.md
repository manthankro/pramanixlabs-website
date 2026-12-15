# Phase 9 plan — Footer hyperspace and contact

## Scope

- Preserve the existing Supabase inquiry endpoint, hashed-IP rate limit, origin allowlist, honeypot, and service-role boundary.
- Keep submissions limited to the existing inquiry contract. Invite visitors to include organization and timing context in the project details message.
- Add the instanced footer tunnel as a view on the existing shared WebGL canvas. Keep the CSS footer effect as the fallback for low-tier, touch, and reduced-motion users.
- Add form state and regression coverage for validation, success, and server failure, plus setup notes for the existing deployment configuration.

## Safety and rollout

- Do not add or deploy database migrations or change the Edge Function as part of the frontend phase.
- Production submissions require `SITE_ORIGIN` to include the exact deployed site origin. Resend delivery is optional; stored inquiries remain available when sender configuration is absent.
- Keep all service-role and email provider credentials in Supabase Edge Function secrets. Only the anon key and project URL may be public.
- No production database, Edge Function, or email provider changes are performed by this phase implementation.

## Completion gate

- Lint, typecheck, production build, and Playwright checks pass.
- Contact validation and server failure preserve entered values and give accessible feedback; success is only announced after the endpoint confirms storage.
- Footer tunnel is instanced, uses the persistent canvas, and has a non-WebGL fallback.
