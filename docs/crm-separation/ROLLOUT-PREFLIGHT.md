# Remaining rollout gates

All examples here are review material. Do not execute them as part of local review.

## Application configuration

Create a business-owned Vercel project with repository root directory `apps/web`, including files outside that root. Use its committed Vercel build/install commands. The build view is generated from root `src`. The website build requires a reachable published-data backend; a failed uncached sitemap lookup deliberately fails the build rather than publishing an incomplete sitemap. Keep `CRM_API_ORIGIN`, `CRM_ORIGIN_SECRET`, `CRM_WEB_ORIGIN`, `NEXT_PUBLIC_CRM_ORIGIN`, canonical site URLs and `CRM_REVALIDATE_SECRET` server-side where applicable. Never add database, SMTP/Pingram, Anthropic, signing certificates, Google service-account or MinIO credentials to the website project. Gateway duration is 110 seconds with an application timeout of 100 seconds; verify the selected commercial plan supports that limit before rollout.

For previews, use a separate backend and synthetic database. Set `CRM_PREVIEW_ISOLATED=1` and `CRM_PREVIEW_API_HOST_ALLOWLIST` to that exact non-production host and port. Production hosts and the recorded production IP are rejected in preview even if listed. Use different origin and revalidation credentials. Keep Vercel preview access protected.

Core runs `apps/core` on a private Node port. Run exactly one supervised `tools/crm/worker-service.ts` entry point using the installed tsx CLI and protected environment. It owns daily review-sync scheduling through a database dedupe key; the Vercel cron was removed. Keep existing VPS scheduling disabled only during the reviewed rollout when that worker becomes the owner. Set `CRM_ASSET_DIR` to persistent private storage outside releases and back it up. The four CRM security secrets must be independent random values of at least 32 bytes. Preserve existing provider credentials only in core/worker. `CRM_EMAIL_TRANSPORT=sink` and `CRM_LOCAL_MODE=1` are exclusively for a validated disposable local database, never production.

## Customer cookies and callbacks

`CRM_CUSTOMER_COOKIE_MODE=host` enables the new host-only customer session cookie; local fixtures use this mode automatically. The default production mode preserves the old cookie/callback contract until the provider registrations and existing-session migration have been tested. Register and verify www Google/Apple redirect URIs before enabling host mode. Keep the old apex callback path forwarded without a canonical redirect while in-flight sign-ins drain. Plan an explicit reauthentication window or a reviewed one-time legacy-session exchange before narrowing existing parent-domain cookies. Clear the old cookie at its original Domain and Path after migration. Do not flip this flag simply because the DNS is ready. CRM session cookies already use a different host-only name and never accept customer tokens in either mode.

## Media migration

New uploads use five-minute single-use grants and private owner metadata. A file up to 25 MiB bypasses the website function body limit and is re-encoded by core. Local tests use file storage because the MinIO image pull was unavailable; verify actual production S3 writes, reads, timeouts, CORS and bucket privacy separately. Public image access requires a reference from published marketing content. Staff access requires a named CRM session; customer/guest access requires ownership. Existing anonymous files without reliable ownership must be inventoried before rollout. Do not silently assign them to guessed owners. Restore known ownership from booking/chat/profile references where justified; document any unavoidable guest re-upload path. Existing `/images/...` URLs forward to the protected image route. Keep raw MinIO ports private and remove any public bucket policy or Nginx alias that bypasses these checks.

## Database, email and infrastructure

Rehearse the four additive SQL files in order on a protected backup, compare schema and trigger coverage, provision exactly the four allowed accounts, and use separate migration/runtime roles. Runtime must lack UPDATE/DELETE/TRUNCATE on both ledgers, schema ownership and migration privileges. Verify backup restoration including managed assets. The local `db push` installer is intentionally restricted to the synthetic fixture and is not the production migration procedure.

Confirm Pingram permits `noreply-security@glitzandglamours.com`, domain authentication is aligned, and approved Gmail/iCloud inboxes actually receive setup and reset messages. API acceptance and local sink delivery do not prove inbox delivery. Reconcile UNKNOWN outbox deliveries before any manual resend.

Reconfirm VPS address and certificates before adding `A admin → 187.127.253.49` and `A api → 187.127.253.49`, initially TTL 300. Verify Nginx exact Host routing, private upstreams, trusted forwarding headers, no staff API on public hosts, HTTPS/HSTS and renewal. Website apex/www records must come from the selected Vercel project. Leave MX, unrelated TXT and unrelated services unchanged.

The real rollout still needs provider OAuth/mobile exchange, signed Apple Wallet/APN and Google Wallet, contract PDF/signature links, real provider notification outcomes, Vercel preview E2E, a fallback/rollback drill and 48-hour observation. G8/G9 have not been run locally and cannot be passed by fixture evidence.

The modern VPS website fallback uses this same `apps/web` build as a separate private Node process, with gateway configuration pointing to `apps/core`. Keep its matching release and canonical public-host routing ready before website cutover. Do not use the former root monolith as the fallback: its middleware now belongs to the core boundary. Certificates and actual fallback routing must be verified during rollout.
