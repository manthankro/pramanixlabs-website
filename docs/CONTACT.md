# Contact form deployment

The public form submits to the Supabase Edge Function `submit-inquiry`. The function validates the request, checks the exact `SITE_ORIGIN` allowlist, ignores honeypot submissions, limits each hashed IP to five submissions per 15 minutes, and writes to the private `inquiries` table. It keeps the inquiry stored when optional email notification is unavailable.

## Public site variables

Set these at build time in the Next.js site environment:

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: public anon key. It is safe to expose when table RLS is configured correctly.

When either public setting is absent, the site offers a prefilled email draft and says clearly that the visitor must send it themselves.

## Edge Function secrets

Set in Supabase Function secrets only:

- `SITE_ORIGIN`: comma-separated exact origins, including scheme and any nonstandard port, for example `https://pramanixlabs.com,https://www.pramanixlabs.com`.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`: Supabase runtime credentials. Never add the service role key to site variables.
- `RESEND_API_KEY`, `INQUIRY_RECIPIENT`, and `INQUIRY_FROM`: optional notification delivery settings. Configure a verified sender domain before setting `INQUIRY_FROM`.

## Deployment order

1. Keep the existing `inquiries` schema and `submit-inquiry` Edge Function unchanged.
2. Set the exact production and preview origins in `SITE_ORIGIN` as needed. Keep production origins explicit.
3. Set the two public site variables and rebuild the site.
4. Submit one controlled test inquiry and confirm the existing fields appear in the inbox. If Resend is configured, confirm delivery and reply-to behavior.

Do not announce a form submission as received unless the Edge Function returns success. A notification provider failure does not remove a successfully stored inquiry.
