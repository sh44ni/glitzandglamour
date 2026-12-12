# Local implementation and gate results

Implemented on local branch `codex/crm-local`, based on `192013c64f8d9eda62507747bd275b37b6a0cece`. No deployment, push, DNS edit, production migration, production customer-data copy or real notification send was performed. The final local verification was carried out on December 11, 2026, Asia/Karachi; evidence timestamps are UTC.

The original production gate criteria remain in [gates.json](gates.json). Their local equivalents are recorded separately. A local pass is not production acceptance.

| Phase | Local implementation | Verification |
| --- | --- | --- |
| P0 | Route and consumer inventory; synthetic backup/restore baseline | 106 baseline route files and 166 HTTP methods inventoried; fixture restored |
| P1 | Separate web/core workspaces generated from canonical source | Independent production-mode builds; website boundary excludes database and provider implementations |
| P2 | Four-account provisioning, sessions/challenges, immutable audit/activity, versions and outbox schema | Four migration files rehearsed against the original synthetic dump; resulting schema matches; non-owner ledger modification denied; forced audit failure rolls back the business change |
| P3 | Pingram security sender/template adapter, encrypted durable delivery jobs, retry/expiry/unknown states and local mailbox | Exact security From, encrypted payloads, expiry/supersession, worker lease and failure cases tested without external sends |
| P4 | Verified-code setup and recovery, Argon2id passwords, host-only staff sessions, CSRF, persistent limits and revocation | All four accounts tested; challenge races, replay, expiry, wrong browser/purpose, legacy cookies and session invalidation checked |
| P5 | Server-derived staff identity, DEV badge, record history, Activity filters/CSV/timezones, optimistic versions and durable keyed submissions | Two independent browsers exercise a real success/conflict; deleted-record history remains; audit/outbox failures roll back; notification jobs and overlapping workers checked |
| P6 | Exact-host staff boundaries, separate local origins, private runtime role, local startup and review mailbox | Copied cookies on website/API hosts, forwarded-host spoofing, legacy auth, wrong Origin and missing CSRF fail; all four setup paths available |
| P7 | Public-data facade and gateway, direct uploads, private image ownership, managed banner, backend templates/PDFs, signed revalidation, preview isolation, local customer cookie mode and website hosting configuration | Local verification passed; 14 proof summaries and five browser consent cases are assembled in `artifacts/crm-local/g7.json` |

The user-facing review instructions are in [LOCAL-REVIEW.md](LOCAL-REVIEW.md). The startup command is `npm run crm:local`; `node tools/crm/local.cjs --production` serves the already built applications locally. Neither command publishes a site. Existing custom local passwords are preserved on ordinary startup.

## Evidence

Evidence is intentionally local and gitignored under `artifacts/crm-local`. It contains synthetic fixtures, screenshots and sanitized gate summaries. The mailbox is also gitignored and holds local test codes. Do not publish that directory.

* `g0.json` through `g6.json`: phase-local evidence; `g7.json` assembles the final locally feasible checks.
* `p7-route-coverage.json`: all 166 original HTTP methods retained, including review management reads/deletion; named guards checked on staff routes.
* `p7-migrations.json`, `p7-contracts.json`: original synthetic restore plus all four migration files; 43 versioned models with audit/version triggers, preview isolation, signed request integrity and bounded gateway bodies.
* `p5-browser.json`: two named browser sessions, DEV identity, trusted CSRF/version interception, stale edit conflict, record-history drawer, desktop/mobile layout and no browser errors.
* `p7-staff-reads.json`: protected CRM reads using the non-owner runtime role, including version snapshots for shared gallery reads used by CRM editors.
* `p7-http.json`: real HTTP customer sign-in and isolated profile, host-only fixture customer cookies, booking replay, transactional consent rollback and competing booking requests.
* `p7-media.json`, `p7-upload-browser.json`: a real 26,214,400-byte input; browser CORS/direct transfer; private owner reads; compatibility URLs; grant replay, expiry, wrong origin, invalid image and size rejection.
* `p7-kitty.json`: provider failure preserves transcripts, recovery and takeover work, saved booking survives a later provider failure, lost-response retry retains guest ownership and does not duplicate the turn, and the overall time budget stops additional provider rounds. Provider responses are controlled fixtures.
* `p7-cache.json`: a CMS edit queues invalidation and the signed refresh updates rendered content; 137 events paginate without omissions/duplicates; ledger timestamps use millisecond precision to match JavaScript cursors.
* `p7-files.json`: all four contract templates are available from core's own working directory, actual Chrome PDF generation works, and local PDF/HTML storage reads back correctly. New contract snapshots use content-derived filenames so a rolled-back edit cannot overwrite the currently referenced snapshot.
* `p7-seo.json`: 69 canonical pages and sitemap entries, 95 preserved aliases, permanent apex canonical handling, callback exceptions and real 404 controls for browser/Googlebot agents.
* `measurement-browser.json`: browser visit/SPA/consent regressions with external collectors replaced by test responses.
* `p7-setup-browser.json`: actual setup and forgot-password screens, verification before password selection, local worker/mailbox delivery, login with the chosen password and the four-account Security screen.

Core and website production builds and TypeScript checks pass locally. Focused lint on the new implementation passes; it reports one logo `<img>` advisory. The framework also reports the existing middleware naming/configuration deprecation. No type or build checks were disabled. Full-repository legacy lint cleanup is not claimed by these results.

## Review state and remaining production work

After verification, the four synthetic accounts are returned to `PENDING_SETUP` and test sessions are revoked. Choose any specified email, retrieve its code from the local mailbox and create your own local password. This changes no production password. The reset helper refuses to overwrite an unexpected custom local password.

The local storage fixture is disk-backed because the MinIO container pull was unavailable. Actual MinIO privacy/compatibility, real Gmail/iCloud receipt and domain authentication, TLS/DNS, Vercel preview infrastructure, provider OAuth/mobile/Wallet callbacks, real signed contract flows and production notification outcomes remain rollout checks. The production customer-cookie switch is deliberately gated on callback registration and the existing-session migration decision. See [ROLLOUT-PREFLIGHT.md](ROLLOUT-PREFLIGHT.md).

P8 cutover and P9 observation have not run. No production readiness or observation result is inferred from synthetic evidence.

## December 11 local interface refinement

Activity is pinned at the bottom of the desktop sidebar, immediately above Sign Out, with Account Security above it. Mobile keeps the existing Dashboard/Bookings/Calendar/Clients shortcuts and lists both tools at the end of its menu.

Both tools now share the CRM's Poppins typography, glass cards, subtle white borders, pink accents, buttons and status badges through `AdminPageChrome` and `admin-tools.css`. Record history uses the existing `AdminModal` rather than a separate drawer design. Events, changed fields, statuses and device names use readable labels; technical references remain available in collapsed details. Activity supports human-language action searches and grouped area filters. Account Security distinguishes the current browser and excludes expired sessions from its device count.

The local core build, TypeScript, focused lint, presentation/search checks and production-mode desktop/mobile browser checks passed. Evidence is in `artifacts/crm-local/ui-admin-tools.json` and the `ui-*` verification logs. Screenshots are stored there as `activity-restyled-desktop.png`, `activity-restyled-mobile.png`, `security-restyled-desktop.png` and `security-restyled-mobile.png`. A temporary local UI-check session was revoked after verification. Existing user passwords, account setup and real browser sessions were preserved. These changes were not deployed.
