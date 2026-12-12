# Glitz and Glamour Website Separation and Multiuser CRM Specification

Version 1.0. Prepared December 10, 2026. Status: planning only. Application changes, account provisioning, email sends, deployments, and DNS changes are not authorized by this document.

Move the public website to a Git-connected Vercel project while keeping the CRM and operational backend on the VPS. Replace shared administrator access with exactly four named accounts. Give every supported CRM change an attributable history entry and provide a separate Activity screen for business, security, and system events.

The recommended design uses two applications in the same repository and one production database. The public website calls the VPS backend over HTTPS; the database, Pingram credentials, AI credentials, signing certificates, files, and background workers remain on the VPS. This limits the migration without creating a second customer database or a second booking system.

The execution register is [gates.json](gates.json). Every gate starts as `NOT_RUN`. Research for this specification does not pass an implementation gate. Execution must stop at a failed gate and record its evidence before proceeding.

## Verified starting state

The inspected source and running production release are `192013c64f8d9eda62507747bd275b37b6a0cece`, on branch `codex/seo-remediation`. Implementation must reconcile any subsequent changes before using this baseline.

| Area | Observed condition | Required consequence |
| --- | --- | --- |
| Hosting | Public apex and www resolve to VPS IPv4 `187.127.253.49`. DNS nameservers are `ns1.dns-parking.com` and `ns2.dns-parking.com`. | Keep the DNS provider initially; change individual records in a controlled cutover. |
| New hostnames | No A/AAAA answer was returned for admin or api during inspection. | Add explicit VPS records after preparing HTTPS and host routing. |
| Production services | PM2 `glitz` runs the December 10 Kitty repair release; Nginx forwards the application to private port 3002. | Preserve the Kitty repair, public URL behavior, and unrelated VPS applications. |
| Data and storage | PostgreSQL `glitzdb` and MinIO are reached through localhost; MinIO uses port 9000. | Vercel must not try to reach its own localhost for these services. |
| Admin login | `src/app/api/admin/auth/route.ts` compares a shared environment password and issues an identity-free admin JWT. | Replace the login and every validator; adding an email field to the form is insufficient. |
| Existing admin table | One production AdminUser row exists and is outside the requested four-email list. The live login does not use individual AdminUser passwords. | Preserve the old row as disabled legacy data; it must not become an authorized fifth account. |
| Auth guards | `src/lib/adminAuth.ts`, middleware, and the analytics helper independently verify the old cookie. | Consolidate authorization and remove every legacy acceptance path. |
| Route inventory | The inspected source contains 105 API route files, including 48 under `/api/admin`. | Inventory HTTP methods and server actions as well as filenames; 48 files is a starting checklist, not proof of complete coverage. |
| Public rendering | Home, reviews, service, and blog server pages import Prisma directly. | Replace these reads with backend data adapters before building the website independently. |
| Customer authentication | NextAuth currently shares customer cookies across `.glitzandglamours.com`; Apple/apex callback exemptions are deliberate. | Keep customer authentication separate from CRM authentication and test exact callback hosts. |
| Existing history | Staff notes, contracts, health forms, and blocks have separate logs with incomplete staff identity. Some history is removable or cascades with its parent. | Preserve original records and introduce a canonical audit ledger with stable identity. |
| Email | Pingram is configured; the production default From is `info@glitzandglamours.com`. The installed SDK is 0.1.7. | Add a dedicated security-email adapter and verify its sender without changing booking-email defaults. |
| Notification logs | The current logger is booking-linked and silently ignores foreign-key failures. Customer OTP subjects contain the code. | Security delivery records must work without a booking and must not persist codes in subjects, logs, or general activity. |
| Files and jobs | Wallet signing uses local certificates, the wallet banner is mutable on disk, and `vercel.json` schedules review sync daily at 08:00 UTC. | Keep signing and workers on the VPS; give mutable assets stable storage; designate exactly one scheduler. |
| Repository layout | `.gitignore` currently ignores `apps/`; an existing local Flutter application is present there. | Explicitly track new web/core workspaces while preserving mobile files and excluding generated output and credentials. |

Relevant source: `src/middleware.ts`, `src/auth.config.ts`, `src/auth.ts`, `src/lib/adminAuth.ts`, `src/lib/notify.ts`, `src/lib/notifLogger.ts`, `src/lib/pingramClient.ts`, `src/lib/chatTools.ts`, and `prisma/schema.prisma`.

## Hosting and application boundaries

### Production ownership

| Surface | Host and platform | Responsibilities |
| --- | --- | --- |
| Public website | `www.glitzandglamours.com`, Vercel | Public pages, rendering, static assets, SEO, public browser UI, and the small website revalidation endpoint. |
| Public apex | `glitzandglamours.com`, Vercel | Preserve the chosen www canonical behavior and explicitly supported customer-auth callback paths. |
| CRM | `admin.glitzandglamours.com`, VPS | Named staff login, setup/recovery, CRM pages, same-origin CRM APIs, record histories, and Activity. |
| Backend origin | `api.glitzandglamours.com`, VPS | Allowlisted public/customer APIs, server rendering data APIs, controlled upload intake, mobile compatibility, and signed integration endpoints. No CRM UI or administrator APIs on this host. |
| Operational services | VPS private interfaces | PostgreSQL, MinIO, workers, signing certificates, AI integrations, notification dispatch, and scheduler. |

Normal browser requests remain same-origin: website JavaScript requests `https://www.glitzandglamours.com/api/...`; explicit Vercel forwarding rules send approved requests to the backend origin. Staff browsers use only the admin host for staff requests. This avoids making cross-domain cookie sharing the basis of CRM access.

Vercel supports external-origin rewrites. Use explicit routing precedence, an origin credential injected by trusted Vercel configuration, and no-store responses on authenticated APIs. Vercel currently documents a 120-second external rewrite timeout, so backend request deadlines must fit below it. [Vercel external rewrites](https://vercel.com/docs/routing/rewrites), [Vercel limits](https://vercel.com/docs/limits).

### Repository shape

```text
apps/web             Public Next.js website deployed by Vercel from Git
apps/core            VPS Next.js CRM and operational API application
packages/contracts   Shared request and response schemas and public types
packages/domain      Server-only business services used by core and workers
tools                Checks, route inventories, migration and release tooling
docs/crm-separation  Specification, gate register, and later execution evidence
```

Use one reviewed dependency lock and explicit workspace build commands. Keep existing mobile directories intact. The web application must neither import server-only domain modules nor require PostgreSQL, MinIO, Pingram, Anthropic, admin-session, or certificate secrets to build or render.

The VPS core is a single backend application with separate host permissions, not a collection of new microservices. Its worker runs as a separately supervised process so background work is independent of HTTP requests. Nginx permits only the correct route classes on each hostname. Core and worker communicate with the same database over private interfaces.

### Route and ingress rules

The route inventory must classify each method, body limit, authorization mechanism, cache policy, timeout, and side effect. Keep the existing public `/api/...`, `/images/...`, mobile, Wallet, and contract-signing URLs working through explicit compatibility mappings.

1. The website forwards only approved public/customer API paths. `/api/admin/*`, staff setup/reset endpoints, internal jobs, and CRM exports are denied before public forwarding rules can match.
2. The backend accepts website-origin traffic only with the injected origin credential. Strip or overwrite client-supplied trust headers. Treat that credential as transport authorization; customer or guest authorization is still required for the resource.
3. Direct mobile requests use their existing scoped bearer authentication on explicitly designated routes. A mobile customer token never grants staff access.
4. Direct upload intake uses a short-lived, size-limited grant. Provider callbacks use the provider's verified signature or supported authentication. Neither exception opens other routes on the API hostname.
5. Admin APIs require a current named CRM session on the admin host. Supplying a valid CRM cookie on www or api must not expose staff data.
6. Forwarded host, scheme, and client IP are accepted only from trusted ingress. Canonical origins are configured allowlists; arbitrary Host or forwarded headers cannot control reset links, redirects, audit attribution, or rate limits.
7. Remove wildcard CORS from staff routes. Enforce exact-origin checks and CSRF tokens on cookie-authenticated mutations, including login and account changes. Same-site subdomains are not an origin-security boundary.

Use host-only `__Host-gg_crm_session` cookies: Secure, HttpOnly, Path=/, no Domain attribute, and SameSite=Lax with explicit CSRF protection. Customer cookies must never satisfy CRM guards. Restrict customer cookie scope to the public site through a separately tested migration; do not break the current Apple/apex callback behavior merely to narrow the cookies.

## Four authorized accounts

| Email | CRM access | Badge |
| --- | --- | --- |
| `spitz760@gmail.com` | Full | Standard |
| `glitzandglamourstaff@gmail.com` | Full | Standard |
| `jojanylavalle@icloud.com` | Full | Standard |
| `imzeeshankhann@gmail.com` | Full | DEV |

These are the complete allowlist. Canonicalize email with trim and lowercase, then compare the exact result. Do not expand Gmail dots, plus aliases, domains, or similar-looking addresses. Account setup and password reset must not create accounts for other addresses. Existing customer accounts with these emails remain separate customer identities and do not automatically gain CRM access.

All four accounts have equal business permissions across the existing CRM modules, settings, histories, and Activity. The DEV badge is presentation metadata on the specified account, not an authorization shortcut. Display it in the account menu, staff presence, and activity actor presentation. Preserve immutable actor identity even if a display name changes.

There is no open CRM registration, generic staff-invite button, or UI that can turn a fifth email into an administrator. A future allowlist change requires an explicit requirements change and an audited release. Allowed accounts can be disabled, and sessions can be revoked, with recent password confirmation and last-active-account safeguards. Routine deletion of staff identities or audit records is not provided.

The staff mailbox identifies the `glitzandglamourstaff@gmail.com` account. If several people share that mailbox/password, the system cannot identify which physical person used it. Accurate per-person attribution requires separate personal accounts; the initial release must honor the requested four-account limit.

## Account setup and recovery

### Initial setup

Each allowed account starts as `PENDING_SETUP` with no usable password. Provisioning is idempotent and never resets an already active account.

1. Open `https://admin.glitzandglamours.com/setup` and enter the allowed email.
2. Request a verification code sent from `noreply-security@glitzandglamours.com`.
3. Enter the code in that setup flow. Successful verification issues a short-lived, restricted password-setup grant.
4. Choose and confirm a password. Consume the grant, save the password hash, set verified/active timestamps, and append the setup-completed audit event in one transaction.
5. Redirect to `/login`. No shared or temporary password is emailed or assigned by the developer.

An active account cannot use setup to replace its password. The setup page directs eligible existing users to normal login/recovery without exposing account existence to unauthenticated callers.

### Login and sessions

Login takes email and password. Each accepted request resolves an active allowlisted AdminUser and creates a revocable opaque session. The backend returns the current actor identity to the CRM; authorization never trusts an email, agent name, role, or developer flag sent in a mutation body.

Proposed session defaults are a 30-minute idle limit and an eight-hour absolute limit. An explicit Remember this device option may use a 24-hour idle limit and a 14-day absolute limit. Sensitive operations require password confirmation within the preceding 15 minutes under either policy. Rate-limit session refresh writes and rotate session credentials after authentication or privilege-state changes. Revoke a session on logout and support logout of all devices.

Use Argon2id with parameters benchmarked on the VPS, at least the current OWASP baseline. Proposed password policy: 15 to 128 characters, passphrases allowed, no silent trimming/truncation, password-manager paste supported, and common/breached password rejection. Existing customer/mobile password hashing need not change as part of the staff-account migration. [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

### Forgotten password

The login page always exposes Forgot password. The flow is email → verification code → new password and confirmation → login. Reset challenges and setup challenges have different purposes and cannot be interchanged.

On successful reset, change the password, consume the grant, invalidate all existing CRM sessions and outstanding account challenges, append the security event, and queue a password-changed notification. The user then logs in normally. Do not automatically create a full session from a password-reset token.

Use consistent public responses for known and unknown emails, cryptographically random single-use codes, expiry, and bounded verification attempts. These recovery controls follow the [OWASP password recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html).

### Challenge controls

Proposed defaults: eight-digit codes, ten-minute expiry, five verification attempts per challenge, a 60-second resend cooldown, and five sends per account per hour. Login throttling starts at five failed attempts per account per 15 minutes, with a separate network limit and progressive backoff. Tune these defaults against real staff network usage in staging; never let one shared salon IP permanently lock out every account.

Store a keyed digest of the code, with a server-only pepper, rather than a searchable plaintext code. Bind a challenge to its purpose, account, and opaque browser flow. A resend invalidates older challenges. Successful verification yields a single-use five-minute password grant, not an administrator session. Consume attempts and grants atomically to prevent races and replay.

Use persistent database-backed challenge limits and session state, not the current process-local rate-limit Map. A restart or an additional worker must not reset protection. Unknown-email requests must not trigger mail or create pending users.

Setup/reset email verification is the requested authentication flow. Passkeys or authenticator-app MFA can be a later, separately scoped enhancement; this specification does not require an email code for every routine login.

## Security email through Pingram

Use the existing Pingram account and key through `buildPingram`, with a dedicated security-mail adapter. Keep existing booking and marketing sender defaults intact.

| Field | Required behavior |
| --- | --- |
| From address | `noreply-security@glitzandglamours.com` |
| Sender name | Glitz & Glamour Security |
| Event types | `crm_setup_code`, `crm_password_reset_code`, `crm_password_changed`, and `crm_security_alert` |
| Subject | Generic and purpose-specific; never include the OTP or a reset credential |
| Links | Fixed configured HTTPS admin origin; no request-header-derived domain |
| Content | Clear purpose, expiry, request time, and what to do if unsolicited; HTML and plain-text versions |
| Delivery record | Challenge/account reference, template type, provider tracking ID, queued/accepted/delivered/failed state, timestamps, and redacted error code |
| Tracking | Disable marketing click/open tracking where supported for security messages; no secrets in analytics URLs |

The current installed Pingram SDK uses `send` and `email.senderEmail`; current public docs also describe a newer email API. Implement against the locked installed SDK and verify the From override in a contract test. Do not silently upgrade the notification stack during CRM migration.

Security email logs must not depend on a Booking foreign key. The existing booking-linked logger can swallow those failures and is unsuitable unchanged. Do not store the OTP in notification subjects, general Activity, request logs, tracing payloads, or error dumps.

Create a durable delivery job in the same transaction as the challenge or password change. If a worker needs the code later, encrypt that short-lived payload with a separate VPS-only key, restrict access, and remove the payload after dispatch or expiry. The challenge table still stores only the verification digest. Failed sends must not activate accounts. An expired or superseded queued code must not be dispatched.

Provider acceptance is not proof of inbox delivery. Record provider outcomes and authenticated delivery callbacks if supported, deduplicate callbacks, and test Gmail and iCloud receipt. Queue outages, bounces, suppression, quota exhaustion, unverified sender, and provider soft failures must appear as actionable redacted activity. Avoid automatic duplicate sends after an ambiguous provider timeout unless provider idempotency or reconciliation establishes the result.

The exact sender must be authorized by the Pingram account's verified domain. Reuse valid existing authentication records and add only the values issued by that account. [Pingram email](https://www.pingram.io/docs/email/overview), [Pingram domain verification](https://www.pingram.io/docs/email/domain-verification).

## Audit history and the separate Activity screen

### Record history

Every supported CRM record gets a History tab with the actor, action, changed fields, before/after values where appropriate, action date/time, and request reference. A booking history includes status changes, rescheduling, edits, assigned services, notes, communication requests, and destructive actions. Reordering galleries or services records the old and new ordering.

Staff notes remain editable business content according to current permissions. Editing or deleting a note creates a durable audit event containing the permitted change detail; removing a note cannot erase its audit history.

### Global Activity

Provide `/activity` as a separate CRM screen with filters for time range, account, module, action, entity, source, outcome, and severity. Group related operations by request/operation ID, link to the affected record, and support cursor pagination and filtered export. Export creation and download are themselves logged.

The Activity screen combines the canonical mutation ledger with operational/security events. A business mutation appears once globally, linked to its record history. Do not independently construct conflicting business descriptions in two log tables.

| Event family | Examples |
| --- | --- |
| Staff access | Setup requested/completed, login success/failure, logout, session revocation, reset request/completion, account disabled |
| Booking and client | Created, status changed, rescheduled, note added/edited/deleted, customer details changed, block applied/lifted, sensitive data exported |
| Chat | Human takeover/release, staff reply, conversation label/deletion, AI failure and recovery indicators; full transcript text stays in the transcript |
| Content | Service/pricing change, blog publish/edit, slider/gallery change or reorder, special-event content change, wallet-banner change |
| Contracts and consent | Invite generated/sent, client signature, admin finalization, void/archive/restore, consent events; preserve existing contract records |
| Integrations | Security/booking email and SMS queued, accepted, delivered or failed; campaign requested/completed; Wallet/push operations |
| Background operations | Review synchronization, scheduled job start/success/failure, retries, deployment version, failed revalidation, queue backlog |

### Event contract and attribution

Mutation events contain event ID, schema version, DB-assigned UTC timestamp, action, entity type/ID, actor type, actor AdminUser ID when applicable, actor email/name snapshot, source, outcome, request/operation ID, redacted field patch, previous/new entity version, and permitted request metadata. Record deletion must not cascade-delete the generic ledger; retain a minimal entity reference and permitted snapshot.

Actor types distinguish STAFF, CUSTOMER, GUEST, KITTY, SYSTEM_JOB, and EXTERNAL_PROVIDER. Staff identity comes only from the validated server session. A staff-triggered job preserves its initiating user and records later worker events as system execution linked to that operation. Remove client-controlled staff attribution such as the chat takeover `agentName`; derive the displayed identity server-side.

Use a DB transaction for the domain change, audit event, and any outbox message. If the mutation audit insert fails, roll back the CRM change and return a clear retryable failure. A failed request is recorded as a failure event, not a completed business change. Notification delivery failure after commit does not undo the booking or report it as unsaved. All writers, including public/mobile APIs, Kitty and background jobs, use the shared domain operation so they advance entity versions and preserve the same history rules. No-op requests do not manufacture a field-change event.

An application DB role can insert/read the audit ledger but cannot update or delete its rows. Migrations/retention use a separate privileged role. Preserve actor rows with disablement rather than deletion. Use off-VPS audit backups and integrity manifests; application-level append-only controls do not make the database immune to an operator with root privileges.

Never log passwords, codes, reset grants, cookies, session credentials, API keys, or entire health/transcript payloads. Audit sensitive reads/exports using field/category references and masked summaries. Escape log content in the UI and protect CSV exports against formula injection. These boundaries follow [OWASP logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).

### Dates and time zones

New audit/security timestamp columns use PostgreSQL `timestamptz` with explicit UTC storage conventions and database defaults. Synchronize the VPS clock. Order a record's changes using its committed version; use timestamp plus stable ID for global pagination. Browser clocks never assign authoritative event time.

Default the studio view to `America/Los_Angeles`, with seconds and the applicable PST/PDT label. Offer the user's local zone, including `Asia/Karachi`, and UTC. Exports include ISO 8601 UTC and the selected display zone. Show absolute dates as well as relative text; relative text alone is insufficient.

Appointment dates/times are separate business fields interpreted in the studio time zone. Changing the viewer's time zone must not shift a booked salon appointment. Verify legacy timestamp interpretation before conversion; do not blindly reinterpret timestamp-without-time-zone data.

Proposed retention: 24 months of searchable mutation history, 90 days of high-volume operational/security detail, and an approved archive policy. Do not enable automatic deletion until the owner agrees the retention schedule. Preserve existing legal/consent/contract records under their existing requirements.

### Legacy records

Keep existing history timestamps and available actor/IP fields. Label unidentified actions `Legacy admin — identity unavailable`. Import only reconstructable facts with provenance and an idempotent legacy source key. Do not assign past shared-password changes to any of the four emails. Previously unsaved Kitty messages cannot be reconstructed from the database.

## Proposed data model and API changes

| Model | Purpose and required fields |
| --- | --- |
| AdminUser extension | Exact unique normalized email, display name, nullable passwordHash while pending, status, verified/password-set timestamps, DEV badge metadata, auth version, and last successful login |
| AdminSession | Hashed opaque token, account ID, creation/last-seen/idle/absolute expiry, revocation, and permitted device metadata |
| AdminAuthChallenge | Account/opaque public flow reference, purpose, keyed code digest, expiry, atomic attempt count, consumed/superseded status, and request reference |
| AdminPasswordGrant | Single-use restricted verification grant, challenge/account/purpose binding, expiry, and consumption timestamp; may share challenge storage with a distinct typed state |
| AuditEvent | Append-only committed business changes and immutable actor/entity references |
| ActivityEvent | Security/system outcomes with correlation to the audit event or operation; unique source IDs prevent duplicate feed entries |
| NotificationDelivery | Security and other non-booking delivery state without a mandatory Booking relation |
| OutboxJob | Durable queued work, encrypted sensitive payload when necessary, retry/lease state, expiry, deduplication key, initiating actor and operation reference |
| IdempotencyRecord | Scoped operation key, request digest, durable result/status, expiry; reuse with a different payload is rejected |
| Entity versions | Integer version on concurrently editable records and ordered collections, updated with compare-and-swap or equivalent transaction protection |

Use additive reviewed migrations. Preserve existing user/customer IDs, booking IDs, chat IDs, notes, contract evidence, and all existing relationships. Never run the legacy seed against production: it contains a default-password fallback. Replace account provisioning with a dedicated idempotent four-account operation.

Proposed admin endpoints are `/api/admin/auth/login`, `/logout`, `/me`, `/sessions`, `/setup/request`, `/setup/verify`, `/setup/complete`, `/password/request`, `/password/verify`, and `/password/complete`. Audit endpoints provide record history, global Activity, and logged exports. All existing business endpoints must use one identity-returning authorization service rather than separate boolean cookie helpers. The final inventory defines the exact allowed methods and schemas.

## Concurrent use and reliable operations

Multiple staff must be able to work at the same time without silently overwriting one another. Return an entity version with editable data and require that version when saving. If another user changed it, return 409 with a refresh/compare path; do not invent a merged booking status or silently replace the newer record.

Apply this to booking edits/status changes, calendars, customer details, service pricing, content, ordered galleries/sliders, and chat takeover. Staff presence and conflict notices show authenticated account names. Takeover is an atomic claim; a second agent sees the current owner and must explicitly take over, with an audit record.

Availability checks and changes must preserve the existing capacity policy. Test two users competing for the same remaining confirmed appointment capacity inside the relevant transaction/lock. Pending requests retain the documented business behavior; this migration must not silently redefine them as confirmed reservations.

Use durable operation IDs for booking submissions, chat turns that can create bookings, campaigns, and external sends. Retrying the same committed operation returns its stored result. An ambiguous timeout displays a status/reconciliation path, not an instruction to submit a second booking. Workers use leases, bounded retries, backoff, dead-letter visibility, and provider idempotency where supported. Do not promise exactly-once delivery from a provider that cannot enforce it.

The existing Kitty repair remains a regression requirement: save visitor input before AI calls, return the retained conversation reference on failure, and acknowledge an already-created pending booking even if the later AI call fails. Bound a chat turn to a proposed 90-second overall server deadline, below the external proxy limit; stop additional tool rounds near the deadline and return a truthful result. Test the deadline against slow provider calls and real tool execution.

## Public website migration requirements

### Rendering and data freshness

Replace public Prisma imports with typed read APIs returning only published public data. Home, reviews, service details, blogs, sitemap/metadata, and dynamic special-event content must retain their current rendering behavior and SEO protections. A backend timeout must not be treated as proof that a valid page does not exist.

Use bounded fetches, cached published data, and signed revalidation when CRM content changes. The website's local `/api/revalidate` endpoint is an explicit exception to backend forwarding and validates its own secret/signature and requested tags. Never cache authenticated customer responses, staff responses, session checks, chat requests, availability decisions, or booking mutations as public content.

### Uploads and files

The current guest upload flow accepts files up to 25 MB. Vercel Functions have a default 4.5 MB payload limit; a newer opt-in 20 MiB request-body beta still does not establish support for this full upload flow. Route file bytes directly to controlled VPS HTTPS intake using a scoped upload grant, then return a compatible asset reference. Test actual 25 MB inputs, image validation, size/dimension limits, expiry, and rejection of unauthorized uploads. [Vercel payload guidance](https://vercel.com/docs/errors/function_payload_too_large).

Keep MinIO private and preserve `/images/...` and approved `/api/images/...` compatibility URLs. Separate public marketing assets from private client notes, health documents, and restricted inspiration files. Authorize private access or issue short-lived resource URLs; an unguessable object name alone is insufficient. Preserve the canonical upload-reference format expected by Kitty and transform only delivery URLs where necessary.

Move the mutable loyalty banner to durable backend/object storage with a versioned URL. A CRM banner change must not depend on writing to the Vercel website filesystem. Keep wallet certificates, APNs keys, contract rendering, and PDF generation on the VPS; verify historical pass-update URLs and existing contract links.

### Customer login and integrations

Keep customer NextAuth and mobile authentication on the backend behind the public site's same-origin API mapping. Public server rendering resolves customer identity through an authenticated backend session adapter instead of importing Prisma-backed `auth()` into the Vercel app.

Configure canonical public URLs explicitly and test Google, Apple, email/password, mobile exchange/refresh, sign-out, and existing sessions. Register any new www OAuth redirect URI before switching new flows to it. Keep legacy callback URIs operational while in-flight logins drain. Migrate parent-domain cookies to a new host-only public cookie name without creating duplicate-cookie ambiguity. CRM guards must reject all customer tokens throughout the transition.

Inventory scheduled jobs, provider callbacks, Android/iOS consumers, Wallet callbacks, public health/consent forms, review links, and contract-signing links. Preserve existing externally distributed URLs through forwarding where required. Use one scheduler on the VPS initially; remove duplicate execution from the Vercel cron configuration for that job. Require job authentication without trusting a user-supplied localhost Host header.

Review PWA/service-worker scope and caching so old clients do not keep obsolete API routing, cached staff content, or duplicate write queues. Preserve published canonicals, sitemap entries, redirects, robots behavior, consent behavior, and the previous SEO gates. Admin pages use authentication plus `X-Robots-Tag: noindex, nofollow, noarchive` and private/no-store responses.

### Git and environment configuration

Connect the specific repository to Vercel with root/build settings for `apps/web`. Select a reviewed production branch containing the current Kitty and SEO fixes; do not assume an uninspected main branch is current. Require pull-request checks before production promotion. Ordinary website pushes deploy website code only; database migrations and VPS core releases remain separate gated operations.

Use a commercial Vercel plan, normally Pro, because this is a business website. Verify current entitlements and cost controls before activation. [Vercel fair-use rules](https://vercel.com/docs/limits/fair-use-guidelines).

Vercel receives only public configuration and server-only website-to-backend/revalidation credentials. VPS core receives operational secrets; workers receive only the subset needed for their tasks. New environment examples contain names and placeholders only. Preview deployments use staging backend/data/email sinks and must not inherit production admin access or production customer writes. Do not allow arbitrary `*.vercel.app` origins on production upload or authentication routes.

## DNS records and HTTPS

### Records for the VPS separation

At the current authoritative DNS provider, add these exact records when the host-routing and HTTPS preparation gate permits it:

| Type | Name | Value | TTL | Purpose |
| --- | --- | --- | --- | --- |
| A | `admin` | `187.127.253.49` | 300 seconds | CRM on the VPS |
| A | `api` | `187.127.253.49` | 300 seconds | Website backend origin on the VPS |

These are host labels within `glitzandglamours.com`. Do not point admin or api at the apex with a CNAME: once the apex moves to Vercel, that would move these hostnames too. Do not add an IPv6 AAAA record unless the VPS address, listener, firewall, and certificate path are verified. If a DNS/CDN proxy is introduced later, validate its limits and trusted-header behavior separately; initial records should resolve directly to the VPS.

No `media` hostname is required by this design. Existing image paths are preserved through the backend origin.

### Website records at cutover

| Type | Name | Value | TTL | Timing |
| --- | --- | --- | --- | --- |
| A or provider-supported apex alias | `@` | Exact value assigned by the Vercel project's Domains screen | 300 seconds initially | Only after G7 and production preflight |
| CNAME | `www` | Exact CNAME target assigned by the Vercel project's Domains screen | 300 seconds initially | Only after G7 and production preflight |
| TXT | As requested by Vercel | Exact ownership-verification value, if required | Provider-supported | During project/domain verification |

The project-specific Vercel values are pending; do not submit the explanatory text above as a DNS value. Replace conflicting old website A/AAAA/CNAME records at cutover, rather than adding a CNAME beside an existing www A record. Retain a copy of the original apex/www VPS records for rollback. Vercel explicitly instructs users to use the records assigned to their project. [Vercel custom domains](https://vercel.com/docs/domains/set-up-custom-domain).

Keep the present nameservers, MX records, Google verification TXT, and unrelated subdomains unchanged. The current apex SPF permits Hostinger and the current DMARC policy is `p=none`; neither is evidence that the new sender is already verified in Pingram.

### Security sender records

`noreply-security` is an email local part, not a DNS hostname requiring its own A record. In Pingram, verify `glitzandglamours.com` for the exact sending account and inspect any already verified configuration. Add the issued DKIM TXT/CNAME records and any required verification, SPF, or return-path records at the exact names supplied there.

Do not invent a DKIM selector, public key, verification token, or bounce-host target. Keep one SPF policy per applicable hostname; merge required mechanisms where the same hostname is shared, instead of publishing a second SPF record. Preserve the existing business mailbox MX records; only add a dedicated return-path MX if Pingram specifically requires it at that dedicated name. Test SPF/DKIM and DMARC alignment in actual Gmail and iCloud message headers before enabling setup mail. Tightening the root DMARC enforcement policy is a separate mail-readiness change.

### HTTPS readiness

Create separate Nginx host routing for admin and api; retain existing website routing until cutover. Issue valid certificates for the new hostnames and test renewal. The current site sends HSTS with includeSubDomains, so the new hostnames must be treated as HTTPS-required from their first advertised use. Prefer pre-issued DNS-validated certificates where supported; otherwise prepare ACME handling before publishing A records and finish issuance before distributing links.

Check inherited CAA policy and IPv6 behavior explicitly; they were not established by the initial DNS inspection. No public service ports other than intended HTTPS/ACME ingress should be introduced. PostgreSQL, MinIO administration, Redis if later used, and PM2 listeners remain private.

## Phases and release gates

| Phase | Work and deliverables | Gate required before continuing |
| --- | --- | --- |
| P0 Baseline and contracts | Complete method-level route/consumer/auth inventory; confirm source/live SHA, DNS export, certificates, current booking capacity rules, secrets ownership, and data classification. Restore a backup into an isolated DB and record the result. Finalize transport, callback, and retention decisions. | G0: Inventory has an owner for every route, file dependency, job, and consumer; rollback baseline and restore are demonstrated. |
| P1 Workspace and staging | Establish web/core/contracts boundaries and staging infrastructure with safe fixtures and provider sinks. Extract shared domain operations without changing behavior. Add import checks and independent builds. | G1: Independent builds succeed; web has no direct DB/operational-secret dependency; staging cannot mutate production or send real customer notifications. |
| P2 Schema and event foundation | Add staff states/sessions/challenges, audit/activity, delivery/outbox, idempotency and entity versions. Create exact four pending accounts and mark unlisted legacy staff disabled in the controlled migration. Implement transaction/event primitives. | G2: Migration and compatible rollback are rehearsed on a restored fixture; account seeding is idempotent; DB denies app-level audit update/delete; forced audit failure rolls back the corresponding mutation. |
| P3 Security email | Build the locked-SDK security adapter, exact sender override, delivery jobs and redacted delivery tracking. Prepare DNS authentication and templates. | G3: Gmail and iCloud sender/authentication checks pass; provider failures do not activate users; expired/superseded codes are not sent; no codes or credentials appear in application logs. |
| P4 Named authentication | Implement setup, login, recovery, session revocation, persistent limits and CSRF protections. Replace old middleware/helpers and shared-password paths. | G4: All four identities pass the complete setup/login/reset test matrix; a fifth identity, customer token, old JWT, consumed/expired code, or wrong-purpose grant is rejected. Reset immediately invalidates old sessions. |
| P5 History and concurrent work | Instrument every inventoried CRM mutation, sensitive read/export, job and integration. Add per-record History, global Activity, filters/exports, time zones and DEV presentation. Add conflicts, idempotency and job reliability. | G5: Method-level coverage is complete; concurrent editors get correct success/conflict results; attribution cannot be forged; business changes, audit and outbox commit together; history survives business-record deletion. |
| P6 CRM production separation | Provision HTTPS and admin/api DNS in the controlled window. Deploy core with named auth and audit; bootstrap independent staff access; move staff navigation to the admin host. Keep the public website on the VPS during this phase. | G6: At least two independently controlled allowlisted accounts, including a studio account, complete real setup/login; all four setup paths are available; no legacy login or public-host admin API remains usable; business smoke checks and exact-host cookie isolation pass. |
| P7 Vercel website preview | Convert public server reads, customer session handling, large uploads, mutable files, callbacks, cache/revalidation and compatibility URLs. Configure Git builds, preview isolation and commercial-plan limits. Prepare a modern VPS website fallback. | G7: Full public E2E, OAuth/mobile/Wallet/contract compatibility, real 25 MB upload, slow/failing Kitty, signed revalidation, SEO and consent checks pass in the intended deployment environment. Preview cannot access production customer data. |
| P8 Public website cutover | Verify project-assigned Vercel DNS, build SHA, backend compatibility and certificates; promote the reviewed web deployment and change only public website DNS. Monitor actual traffic and record request/operation references. | G8: Apex/www serve the expected Vercel release; admin/api remain on the VPS; real permitted smoke flows appear in CRM/activity; no cross-user cache/session leak, duplicate booking/job, lost transcript, or broken callback appears. |
| P9 Observation and handover | Observe 48 hours of normal operation; review queue/delivery/auth/audit health, cron uniqueness, backup restore and rollback drill. Hand over account, deployment, restore and retention runbooks. | G9: Evidence covers real operations and failure handling; no unresolved critical defects; rollback and restore targets meet the agreed operational objectives. Retire temporary public VPS fallback only after at least seven healthy days and a separate readiness check. |

For every gate, retain the tested SHA, environment, command/test identifiers, sanitized results, reviewer notes, and unresolved defects. A fixture test cannot be labeled a real inbox delivery or production browser test. Tests that could create bookings, campaigns, or messages use isolated fixtures unless a specific production verification is intentionally authorized at implementation time.

## Acceptance and failure tests

The implementation test plan must include the following outcomes in addition to normal build, type, lint, and existing policy checks.

| Area | Required proof |
| --- | --- |
| All four accounts | Correct badge/access for each; setup code before password selection; existing active accounts cannot be reset through setup; no fifth account or stale seeded identity gains access. |
| Challenges | Wrong, expired, replayed, superseded, cross-account, cross-browser-flow, and wrong-purpose codes/grants fail; concurrent consumption yields one success; process restart does not reset limits. |
| Sessions | Logout, password reset, disablement and revoke-all invalidate live sessions; old shared-password JWTs fail; customer and mobile tokens cannot impersonate staff. |
| Email | Exact From and production template received at approved Gmail/iCloud inboxes; soft failures, quota, bounce, suppression, unknown delivery and retries are correctly classified. |
| Attribution | Forged actor fields cannot change attribution; a DEV badge cannot be self-assigned; worker follow-up preserves the initiating account reference. |
| Transactionality | Force audit and outbox failures; no corresponding partial business update commits. Fail external delivery after commit; the saved booking remains acknowledged and the failure is visible. |
| Concurrency | Two staff editing the same record/order/takeover generate correct version checks and histories; no silent overwrite or duplicate side effect. |
| Audit durability | Edit/delete business notes and delete an eligible business record; corresponding canonical audit evidence remains. App DB credentials cannot edit/delete ledger rows. |
| Dates | Correct UTC storage, LA winter/summer offsets, Karachi display, and a DST boundary; appointment local times remain unchanged. |
| Cross-host security | www/api cannot expose staff APIs even with a copied valid cookie; wrong Origin/CSRF fails; hostile forwarded-host/IP values do not alter links or identity. |
| Public regression | Booking, availability, Kitty, takeover, upload, profile, login, loyalty/Wallet, reviews, inquiry, health/consent, contracts, images, SEO and analytics consent all retain expected behavior. |
| Migration limits | A 25 MB upload succeeds through the designed direct path; overly large/invalid files fail. A slow chat stays within the proxy deadline and preserves input and any committed booking acknowledgement. |
| Deployment | Production branch includes current fixes; previews use staging; only one scheduler runs; signed revalidation updates published pages; old distributed links still work. |

## Cutover and rollback procedure

### CRM cutover first

1. Finish P0–P5 in staging. Record verified backups, the current release, DNS export and compatibility contracts.
2. Prepare the admin/api Nginx hosts and certificates, then add the two VPS A records at the controlled readiness point. Leave apex/www on the VPS.
3. Apply only the reviewed additive database migration using the release process. Deploy core with named auth/auditing to its private listener and verify the new hosts.
4. Hold legacy CRM writes during the short identity cutover. Bootstrap at least two independent allowed accounts through their own inboxes; do not ask users to share passwords or codes with the implementer. Other allowed accounts may remain pending until their owners onboard.
5. Enable the named CRM and enforce the allowlist everywhere. Disable old shared-password authentication and invalidate old administrator cookies. Redirect legacy staff page URLs to the new CRM, but reject old public administrator API requests rather than redirecting mutation requests.
6. Establish this modern, audited backend release as the rollback baseline for the later website move. Keep the public site working on the VPS until G6 passes.

### Website cutover second

1. Finish G7 against Vercel preview/staging. Verify that the new website and VPS backend support the same API contract version.
2. Add the website domains to the Vercel project, record their actual required DNS values, verify ownership/certificates and preflight their host behavior. Lower public-record TTL ahead of the change with enough time for the previous TTL to expire.
3. Deploy/promote the approved web commit from the configured production branch. Change only apex/www records to the assigned Vercel values. Keep admin/api, mail and nameservers unchanged.
4. Verify DNS from multiple resolvers and end-to-end behavior through the real public domains. Use request IDs to confirm that accepted test actions reach the same production data and appear under the correct actor/source.
5. Continue the observation gate. Do not remove the fallback website or alter the database schema destructively during propagation and observation.

### Rollback boundaries

Prefer restoring the previous healthy Vercel web deployment for a website-code failure. For a hosting/routing failure, restore apex/www to the verified VPS website fallback, with a valid public certificate and the same modern backend contract. Admin/api stay on the VPS in either case.

A CRM/core regression rolls back to the last release that already supports named accounts and audit storage. Do not re-enable the shared-password login as a routine rollback. Keep additive schema changes compatible with both modern releases. A website rollback must not restore an old database snapshot over new bookings.

If audit attribution, staff authorization, or committed-booking acknowledgement fails, pause the affected administrative action and use the modern backend rollback procedure. Diagnose whether the fault belongs to the website, transport, core, worker, or provider before changing unrelated infrastructure.

Proposed operational targets to confirm at G0: recoverable DB backups with an RPO of 15 minutes and an RTO of 60 minutes, using off-VPS backup/WAL storage if those targets are selected. Validate the actual restore time and data loss window; a scheduled backup file alone is not proof of recovery.

## Values and decisions to close before implementation gates

| Item | Proposed disposition |
| --- | --- |
| VPS IPv4 | Verified `187.127.253.49`; recheck before DNS changes. |
| Vercel project/team and production branch | Select the business-owned project, commercial plan, protected branch and exact root/build settings at G0/P7. |
| Vercel website DNS targets | Obtain exact project-assigned values; no generic hardcoded Vercel address in the runbook. |
| Pingram domain verification | Inspect the existing account's sender authorization and exact required records; prove Gmail/iCloud receipt at G3. |
| Staff display names | Each account can choose a display name after verification; authorization remains bound to the fixed email and ID. |
| Audit display zone | Default America/Los_Angeles; allow local/UTC viewing, including Asia/Karachi. |
| Retention and recovery targets | Use proposed defaults for planning; confirm before automatic purging or operational commitments. |
| Certificate issuance and CAA | Check current policy, renewal method, expiry and the fallback certificate before DNS publication. |

Only planning documents were created for this request. The future execution must begin by reconciling this specification with the then-current repository, production release, DNS, and provider configuration.
