# SEO remediation release procedure

Status: deployed to production; immediate smoke passed. The original SEO release observation gate has passed; actual GA4 account acceptance remains pending. See PRODUCTION.md for the actual release, backup, runtime configuration and rollback procedure.

The isolated `.next` build contains disposable fixture content and a mock analytics stream. It is a validation artifact, not a production deployment artifact. The hosting provider must rebuild the tested source using the authorized production database and configuration. Never copy the fixture build to production.

## Deployment configuration

Preserve existing production business, authentication and notification configuration. Never copy the isolated test environment, fixture database, dummy secrets, notification sink, or `G-SEOLOCAL01` into a deployment. The test wrapper deliberately creates a separate environment rather than reading production secrets.

Until account gate E1 passes, keep `NEXT_PUBLIC_GA4_MODE=legacy` (the existing account page-view mechanism) or `off`, and leave `NEXT_PUBLIC_GA4_LEADS_ENABLED` unset or `0`. `NEXT_PUBLIC_GA_ID` can select a verified stream; its source fallback is the existing stream. Explicit/manual mode and new external lead emission are tested against mocks only. They are not production-accepted. Public flags require a new build.

## Ordered release steps

1. Review the candidate diff and G0–G6 evidence. Identify the production hosting project, database and previous compatible application artifact. Record authorization for the release; implementation alone does not assert that a deployment occurred.
2. Take the normal database backup/restore point. Confirm the current schema baseline and the four added columns. Through the authorized database deployment mechanism, apply `prisma/sql/20261201_01_page_view_entry_context.sql`, then `prisma/sql/20261201_02_lead_attribution.sql`. Both use nullable, additive `ADD COLUMN IF NOT EXISTS`. No backfill, initial schema migration or destructive command is needed.
3. Record schema inspection evidence, then deploy the tested application source with the lockfile and generated Prisma client. Keep the external flags above disabled pending E1. Record the actual deployed source/build and configuration independently of the local build.
4. Within 30 minutes, run the smoke matrix below. Do not create unsolicited live customer bookings or inquiries. Use an explicitly designated test procedure if production acknowledgement testing is authorized.
5. Observe at least 24 hours of operational evidence before passing G7. Review route 5xx, sitemap failures or shortened successful responses, tracking validation/error rates, business acknowledgement errors and duplicate lead enqueues. Low traffic does not prove an unexercised flow works.

## Smoke matrix

- Canonical service, category, event and blog URLs return 200 with correct canonical/no unintended noindex. A new nonexistent special-event slug returns HTTP404 before streaming; a database lookup error must not be converted to a normal 200/404.
- All 23 audited aliases and the preserved consolidation inventory redirect permanently to the approved canonical destination. Check representative query-string retention and auth redirect exemptions.
- Sitemap is complete for the production published inventory, includes accurate source lastmod values, and contains no alias or unpublished URLs. Compare production inventory, rather than expecting the fixture-only blog set.
- Home/reviews show a consistent stored-review snapshot, unknown statistics are omitted, and root business markup contains no self-serving aggregateRating. Bridal overview/timeline/FAQ links are readable and focusable.
- Booking/inquiry screens retain policies, pricing and acknowledgement wording. Permitted short visits are recorded once; denial/revocation suppresses collection. Confirm live ingestion without exposing payloads or visitor IDs in public reports.
- E1, before external enablement: verify the intended property/stream, consent contract, initial/SPA page views, automatic history page views disabled in explicit mode, both acknowledged lead types, receipt deduplication, and request-based key-event definitions in DebugView.

## Rollback

Previous source: `c1750dad3c09649f9c4bd80b7046b1b1db773702`. The original production-style artifact passes disposable-database booking/inquiry checks after the additive changes. Use the hosting provider's actual previous deployment artifact in production and record its identifier; the local baseline is not a claim about the currently deployed artifact.

Disable external measurement first for analytics-only regressions (`NEXT_PUBLIC_GA4_MODE=off`, lead flag `0`, rebuild). If routes, sitemap, private data handling or business success regress, redeploy the previous compatible application artifact. Retain the four nullable columns and any collected data. Do not run a down migration that drops them.

Preserve failing logs, rerun the smoke matrix and reopen the owning phase and dependent gates. A rollback is not a passing remediation gate. G7 and E1 remain pending until their own deployment/account evidence exists.

## Local reproduction

The isolated PostgreSQL fixture is on `127.0.0.1:55432/glitz_seo_fixture`. Never use production with the seed or fault-injection scripts. The checked-in tools enforce that fixture target. Start production-style candidate/fault servers on ports3211/3212 using `tools/seo-remediation/server.cjs` and the isolated preview worktree. Run the six `check:seo:*`/`check:analytics:*` scripts in package.json. `check:seo:release` runs the focused suites and intentionally changes only disposable fixture publication/table state for sitemap fault testing, restoring it in finally blocks. Read the corresponding logs under the ignored artifacts directory.

Full lint has a pre-existing diagnostic baseline. Qualification requires no new diagnostics and reports existing failures explicitly. It does not disable application lint rules. CommonJS tooling uses the appropriate module-format exception in ESLint.
