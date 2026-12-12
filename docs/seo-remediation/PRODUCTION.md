# Production deployment record

## Current maintenance release — 3 December 2026

The PROJEKTS credit links were updated and deployed at 12:32 PKT (07:32 UTC), source 9b16335dde407e0d81552f15dd7e4fcbafd8593a, build 6MwUEYC1zNJF1MMGfCQIc. The active PM2 glitz directory is /var/www/glitz-releases/20261203-9b16335dde40. Only SiteFooter.tsx and chat/ChatComposer.tsx changed in the application. No database migration or dependency change was needed.

Both links use utm_source=glitzandglamours.com, utm_medium=referral and utm_campaign=powered_by. The footer uses utm_content=footer; the chatbot uses utm_content=chatbot. Both destinations returned HTTP 200 with all parameters preserved. Mobile and desktop checks passed on the private and public release, including the opened chatbot; existing target/rel attributes were preserved.

The previous release e50a5b4a242c407041cab88db8c6052b66345dde remains available. Dependencies are shared with its immutable node_modules directory after checking an identical lockfile, so retain the 1 December release directory. The rollback command for this maintenance release is:

```sh
ssh root@187.127.253.49 'node /var/www/glitz-releases/20261203-9b16335dde40/.deploy/release.cjs rollback'
```

The original SEO release completed its required observation window before this maintenance update: 47.92 hours reviewed, no 5xx responses, 425 successful tracking responses, one booking-create 201 and one inquiry acknowledgement 200. These are observed responses, not proof that every possible flow was exercised. E1 account acceptance remains pending; explicit GA4 mode and new external lead emission remain disabled.

Evidence: artifacts/utm-links-2026-12-03/production-release.json, canary-browser.json, production-browser.json and original-release-48h-observation.json.

## Original SEO deployment — 1 December 2026

Deployed 1 December 2026 at 12:30 PKT (07:30 UTC). Site: https://www.glitzandglamours.com/

- Source: e50a5b4a242c407041cab88db8c6052b66345dde, branch codex/seo-remediation, pushed to the existing GitHub repository. Application source is unchanged from the G0-G6-qualified candidate; the deployment commit also packages the reviewed additive SQL.
- Production build: 9Am59rP3nKcsLMiQNC_UM; built on the VPS with the existing lockfile, full TypeScript checking and actual production environment. No fixture build or data was deployed.
- Runtime: PM2 glitz, port 3002, working directory /var/www/glitz-releases/20261201-e50a5b4a242c. Other managed applications retained their original processes.
- Database: existing local PostgreSQL glitzdb, version 16.15. Four nullable columns added; no backfill or destructive migration. Verified custom-format backup: /var/backups/glitz/20261201-e50a5b4a242c/glitzdb.dump, 1489987 bytes, SHA256 75a60ad90a2e518478d6a08c188e9aea4663d903738cfe428b8bc0e84a3f302b. Backup remains protected on the server; customer data was not downloaded.
- Existing production environment, certificates, upload storage and wallet-banner file were preserved. Keep /var/www/glitz intact: the new release shares its environment/certificates/data/scripts/banner through symlinks, and it retains the previous compatible application.
- nginx keeps the normal canonical/auth routing and port 3002. Public static assets from both releases are retained under /var/www/glitz-shared/next-static for already-open pages. App-specific nginx logs and timestamped PM2 logs support observation.

## Verification

Live checks passed for 69 canonical pages, 95 aliases, 11 consolidations, six mobile/desktop browser cases, sitemap completeness, missing-event 404, review hydration, contextual links, booking/inquiry validation and both www/non-www auth-provider endpoints. No customer booking or inquiry records were created. One tagged internal analytics row (release-verification/internal) proved start/duration/retry idempotency and duration 6. No external GA event was sent by that API test.

The initial post-cutover review at 2026-12-01T07:36:42.466Z found no 5xx responses. Observed traffic was predominantly release checks; this does not establish that every customer flow ran in production. New explicit GA4 mode and lead emission remain disabled (mode legacy, lead flag 0) until E1.

Two early switch attempts were automatically aborted by safety checks. The first checked before nginx reload had settled; the second exposed a public-asset directory traversal-permission issue. Readiness now waits for the public build identity, and shared static permissions were checked as the nginx worker user before the successful switch. The scoped log recorded 39 failed synthetic build-manifest probes before the successful cutover and zero other static failures in that window. These checks are preserved in the evidence; no claim of unobserved zero-impact behavior is made.

## Observation gate

The original SEO release G7 observation has now passed; see the maintenance update above for the completed review. The following records the original observation setup. Observation begins 2026-12-01T07:30:22.684Z. The earliest complete 24-hour review is 2026-12-02T07:30:22.684Z (2 December 2026, 12:30 PKT). Existing access/error logs, rotated access logs and timestamped PM2 logs are available. Read a sanitized aggregate snapshot with:

```sh
ssh root@187.127.253.49 'node /var/www/glitz-releases/20261201-e50a5b4a242c/.deploy/remote-observe.cjs'
```

This historical command was used before the maintenance release; it intentionally verifies the original runtime directory and is no longer the current runtime health command. No scheduled monitor or notification was created. It checks the tagged QA row and aggregates operational logs without copying customer records. E1 still requires actual GA4 account/stream/history/DebugView/key-event evidence. N01-N08 remain separate.

## Historical SEO release rollback

Previous source: c1750dad3c09649f9c4bd80b7046b1b1db773702; previous build: g_ec7jHY6Kv-n8cmFGSqg; original directory: /var/www/glitz. A protected rollback script and original process/nginx metadata are retained with the release:

```sh
ssh root@187.127.253.49 'node /var/www/glitz-releases/20261201-e50a5b4a242c/.deploy/deploy-switch.cjs rollback'
```

The rollback warms the previous app on a private port, switches traffic, restores the original PM2 application on 3002 and saves process state. Retain the four additive nullable columns; do not run a destructive down migration. Preserve shared files, the original directory and backup. Recheck the live smoke matrix after rollback and reopen affected gates.

Raw evidence is in artifacts/seo-remediation/2026-12-01: production-deployment.json, production-smoke.json, production-initial-observation.json, production-ingestion.json, deployed-version.json, feature-state.json, observation-24h.json and G7-result.json.
