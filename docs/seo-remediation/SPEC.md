# Glitz and Glamour SEO Code Remediation Specification

Version 1.0. Prepared December 1, 2026. Status: specified, not implemented.

This specification fixes the ten code findings in the December 1 technical SEO audit. It preserves the existing booking, inquiry, authentication, consent, pricing, and public URL behavior except where an audited defect requires a change. Every finding has requirements, a phase, verification evidence, and a closure gate.

The audit identified seven confirmed defects, one analytics implementation gap, and two conditional database-error risks. The reference application is `A:/Glitz/glitzandglamourmvp`, audited at commit `c1750dad3c09649f9c4bd80b7046b1b1db773702`. That is a local source baseline, not a verified server deployment identifier. Reconcile subsequent changes before implementation.

The authoritative gate register is [gates.json](gates.json). All execution statuses start as `NOT_RUN`. Writing this specification does not pass an implementation gate or authorize deployment.

## Scope and boundaries

### Included findings

| Finding | Required result | Primary phase | Code closure |
| --- | --- | --- | --- |
| C01 Missing special-event pages return 200 | Missing event URLs return actual 404 responses before streaming | P1 | G1 and regression verification in G6 |
| C02 Permanent aliases use 307 or HTML refresh | All approved aliases redirect permanently before page rendering | P1 | G1 and G6 |
| C03 Revised service pages have stale sitemap dates | Revision dates match the content actually published | P2 | G2 and G6 |
| C04 Review totals disagree | All retained counts and ratings use a consistent, justified source | P3 | G3 and G6 |
| C05 Review selection can skip relevant quotes | Relevance takes precedence over rotation | P3 | G3 and G6 |
| C06 Deferred tracking loses visits | Short permitted visits and SPA navigation are captured once per visit | P4 | G4 and G6; GA4 production validation also needs E1 |
| C07 Bridal references display raw paths | Contextual recommendations render as accessible service links | P3 | G3 and G6 |
| C08 No explicit GA4 success events | Acknowledged booking and inquiry requests produce defined, deduplicated events | P5 | G5 and G6; GA4 production validation also needs E1 |
| C09 Sitemap can omit database-only posts on query failure | Database failure cannot produce a partial successful sitemap | P2 | G2 and G6 |
| C10 Event database errors become missing-page results | A failed lookup is distinguished from a successful missing lookup | P1 | G1 and G6 |

### Separate operational work

N01 through N08 from the audit remain outside this code implementation: GSC live tests and indexing requests, removing the erroneous service-page sitemap submission, business confirmation of consolidation destinations, authentic bridal proof and claim verification, local SEO work, GA4 account configuration, Google recrawl monitoring, and field performance or mobile business-flow verification.

An actual HTTP or rendering defect discovered during those actions returns to the relevant engineering phase as a documented change. Google indexing, higher rankings, a traffic increase, and review stars are not code acceptance gates.

This specification does not include a framework upgrade, redesign, payment integration, full security audit, a new analytics warehouse, or wholesale copy rewrites. Preserve existing business facts and policy text. Changes to prices, cancellation terms, event capability claims, or the eleven intentional consolidation destinations need a documented business decision before implementation.

## Execution model

### Phase order

| Phase | Purpose | Entry | Exit gate | Deliverable |
| --- | --- | --- | --- | --- |
| P0 | Establish a reproducible baseline and safe fixtures | Specification available | G0 | Baseline, contracts, snapshots, isolated verification environment |
| P1 | Correct routing and lookup failures | G0 passes | G1 | Early route validation, permanent alias map, correct error responses |
| P2 | Correct sitemap dates and failure behavior | G1 passes | G2 | Content revision manifest and complete-or-error sitemap behavior |
| P3 | Correct review data and contextual rendering | G2 passes | G3 | Shared review snapshot, relevant testimonial selection, service links |
| P4 | Repair visit collection and source capture | G3 passes | G4 | Idempotent page-view ingestion and consent-aware measurement adapter |
| P5 | Measure acknowledged business requests | G4 passes | G5 | Success events and optional first-party attribution linkage |
| P6 | Verify the combined release candidate | G1 through G5 pass | G6 | Built and tested candidate, evidence, migration and rollback artifacts |
| P7 | Verify the authorized production release | G6 passes and release is authorized | G7 | Production smoke results, observation record, final issue states |

Routine gates are verification checkpoints, not requests for repeated user approval. A failed required check stops progression into the dependent phase. Fix the failure and rerun the affected checks; do not restart unrelated passed work. Update evidence when a dependency changes.

### Gate states and evidence

Use `NOT_RUN`, `RUNNING`, `PASS`, `FAIL`, or `BLOCKED`. `BLOCKED` means a named environment, account, or business dependency prevents a required check; it does not mean the check passed. A mandatory check cannot be silently waived. Any exception must identify the affected requirement, owner, impact, and the release it excludes.

Every gate result records the source commit, build identifier, environment, exact command or procedure, expected result, actual result, artifact paths, execution time, and verifier. Keep logs, request headers, fixture descriptions, and screenshots necessary to reproduce the conclusion. Remove tokens, secrets, and customer details from evidence.

Evidence belongs under a run-specific directory such as `artifacts/seo-remediation/<run-id>/`. It is generated output, not source content. Before writing there, ensure generated evidence is excluded from commits. Commit tests, specification changes, and small sanitized fixtures where useful; do not commit production exports or private database records.

## P0 Establish the baseline

P0 owns the following requirements.

- **R00.1 Source reconciliation.** Record the current source SHA, working-tree changes, dependency lockfile hash, Node version, and deployment identifier if available. Preserve unrelated changes. Compare the audit source hashes and reopen any finding whose relevant implementation has changed.
- **R00.2 URL inventory.** Freeze canonical sitemap URLs, all catalog aliases, configured redirects, the eleven consolidation mappings, and examples of valid database-only routes. The audit reference has 69 sitemap URLs, 28 static services, five static events, and 23 uncovered aliases. Treat these as dated snapshots. Any new or removed URL needs an explained diff rather than a hardcoded expectation of 69 forever.
- **R00.3 Baseline checks.** Record TypeScript, lint, policy, Marine Ball, route, sitemap, and relevant booking/inquiry behavior. Capture the matched mobile lab profile, LCP/CLS and analytics state used by the G6 regression budget for the homepage, a service hub and bridal page. Separate a pre-existing failure from a new failure. A pre-existing lint failure must be recorded with its diagnostic and file; it cannot later be described as a passing full lint run.
- **R00.4 Safe fixtures.** Use disposable PostgreSQL data for route and ingestion integration checks. Stub SMS, email, push, external review synchronization, analytics collectors, and any other outbound write. Builds must not connect to production databases or send notifications. Never run seed or destructive schema commands against production for a gate.
- **R00.5 Business preservation.** Capture canonical slugs, declared prices, policy text, booking availability rules, retainer behavior, authenticated and guest success flows, Marine Ball routing, and original testimonial text/source labels. Define the expected behavior before modifying shared components.
- **R00.6 Contracts.** Freeze the route response matrix, review-statistics population/provenance, allowed analytics fields and consent states, success-event names, attribution retention, and additive schema plan described below. Unknown business facts stay unknown; an implementation must not invent them to satisfy a gate.

### G0 Baseline readiness

G0 passes when the inventory and contract artifacts exist, the clean baseline can be exercised in isolation, outbound effects are demonstrably intercepted, and relevant source drift is reconciled. Required evidence: `baseline.json`, `url-inventory.json`, `contracts.json`, baseline check logs, and fixture/sink configuration without credentials.

The current repository has focused scripts rather than a general test suite. Add the planned focused checks during the owning phases. Do not present the future commands in this specification as scripts that already exist.

## P1 Correct routing and database lookup behavior

Primary files: `next.config.ts`, service/event catalogs, `src/app/special-events/[slug]/page.tsx`, both special-event loading boundaries, and the alias branch in `src/app/services/[slug]/page.tsx`.

### Implementation requirements

- **R01.1 Existence before streaming.** Resolve an event to a valid static record, valid active database record, successful missing result, or lookup error before committing the response. Share a request-scoped resolver between metadata and page rendering where appropriate. Moving a loading boundary is acceptable only if production-style HTTP checks prove the status behavior; removing a file alone is not acceptance.
- **R01.2 Missing versus failed.** Return 404 only after a successful lookup establishes absence or inactivity. Propagate genuine database failures as 5xx, without adding missing-page/noindex metadata. Do not catch Next.js control-flow exceptions and convert them to null. Static event pages must remain usable if their unrelated database lookup path is unavailable.
- **R01.3 Permanent aliases.** Maintain one deterministic map covering the approved catalog aliases and explicit overrides. Add all eight uncovered service aliases and fifteen event aliases before rendering. In this project `permanent: true` configuration should produce 308; an existing valid 301 is acceptable for a preserved deployment-level mapping. A 307, 200 refresh, JavaScript-only redirect, or canonical tag alone does not pass.
- **R01.4 Collision checks.** Reject duplicate sources with different targets, aliases that shadow canonical pages, self redirects, loops, and targets outside the approved site. Validate that each target resolves to a canonical 200 page. Keep the eleven consolidation destinations intact unless a separate business decision changes them.
- **R01.5 Compatibility.** Preserve query parameters through redirects where they are already supported. Keep `/api/auth/*` exemptions and canonical-origin behavior intact. Do not introduce database lookups into the global request path for every page.

### G1 Routing correctness

Verify initial responses with redirect following disabled on a production-style server, then follow each mapping to check its destination. Test ordinary and Googlebot user agents. Capture the complete HTTP status and Location chain, plus relevant canonical/robots markup.

| Case | Required result |
| --- | --- |
| Each canonical event and the retained canonical inventory | 200, correct canonical, no unintended noindex |
| Three distinct invented special-event slugs | Actual 404 for both user-agent classes |
| Existing invented service, blog, area and top-level controls | Continue to return actual 404 |
| Valid active database-only event fixture | 200 |
| Missing or inactive database-only event fixture | Actual 404 |
| Event database lookup throws | 5xx, no missing-page/noindex result |
| All declared aliases, including the 23 audited omissions | Permanent initial HTTP redirect to the expected canonical target |
| Canonical alias target | 200, normalized self canonical, no loop |
| Preserved consolidation, host, trailing-slash and auth behavior | No unintended behavior change |

All required cases must pass. Evidence: `routing-results.json`, `alias-results.json`, fault-injection logs, and the reviewed mapping diff. A Googlebot user-agent simulation remains an HTTP test, not a claim about Google's live rendering.

## P2 Make the sitemap accurate and resilient

Primary files: `src/app/sitemap.ts`, `src/data/contentUpdates.ts`, service/blog revision metadata, and focused sitemap checks.

### Implementation requirements

- **R02.1 Revision provenance.** Give every changed content record an explicit substantive revision timestamp. Reconcile the 27 stale service dates against the actual publication/revision record. The November 28 dates in source and the November 29 commit timestamp do not independently prove a deployment time. Record the provenance used for corrections and retain accurate unchanged dates.
- **R02.2 Stable dates.** Use the revision metadata of the content actually served. A no-op request, build, or deployment must not update lastmod. Reject invalid/future timestamps. Keep fallback-blog precedence consistent between the rendered page and sitemap.
- **R02.3 Complete or error.** A database exception must not become an empty successful query. Remove the silent `posts = []` error path. If the sitemap is generated during a build, let an uncaught query failure fail that build. For an uncached runtime generation failure, propagate a server error. A warm framework cache may serve an unchanged last-good complete sitemap; it may not replace that cache with a partial success result. No new cache service is required.
- **R02.4 Genuine empty results.** A successful database query returning zero published posts is a valid result, distinct from a failed query. Retain approved fallback posts, exclusions, deduplication, and asset-slug filtering. The current two database-only blog slugs are positive fixture cases, not a permanent hardcoded business list.
- **R02.5 Canonical completeness.** Include approved published canonical URLs only. Exclude permanent alias sources, retired/consolidated sources, unpublished posts, and known asset-like slugs. Explain inventory differences from the baseline.

### G2 Sitemap integrity

G2 requires an exact expected canonical set in healthy fixtures, one entry per URL, correct revision values, and byte-stable or semantically identical lastmod values across two no-op builds. Test database success with posts, successful empty results, and database failure during the generation path used by this build. A build-time failure must fail generation; a cold runtime failure must return 5xx. Test a warm cached result if the implementation uses caching.

A failure must never produce a new partial successful sitemap: require a failed build, a runtime 5xx, or the verified unchanged complete cache as appropriate to the generation path. A 200 partial XML response fails. All 27 audited stale service dates must have a documented resolution. Evidence: sitemap set diffs, timestamp provenance, healthy/failure build logs or XML and headers, cache test results, and `sitemap-results.json`.

## P3 Correct reviews and contextual links

Primary files: root layout, home and reviews server/client components, `src/lib/googleReviews.ts`, `src/lib/realReviews.ts`, special-event data and detail rendering.

### Implementation requirements

- **R03.1 Shared statistics.** Supply homepage and reviews server HTML from one cached statistics contract. The contract records counts by source, the represented population, capture time, provenance, and whether an average is known. Do not return an unconditional 5.0 or derive a global average from only a selected five-star subset. Counts of platform reviews must not be described as unique clients.
- **R03.2 Structured data and metadata.** Remove the hardcoded sitewide self-serving `aggregateRating` by default, retaining the BeautySalon identity, address, URL and other accurate properties. Remove volatile counts from fixed SEO titles/descriptions. Any retained aggregate rating requires a justified matching population and separate eligibility review; review-star appearance is not an acceptance target.
- **R03.3 Rendering and failure.** The initial server HTML and first hydrated state must use the same review snapshot. Refresh all consuming views together. A failed refresh preserves a known snapshot with its provenance or omits the volatile figure; it must not fabricate a new count. Keep review refresh/synchronization writes out of the page-render read path.
- **R03.4 Relevance first.** Rank testimonials by explicit service/event relevance. A page's highest relevant tier is selected before lower tiers. Rotate only inside an equal-relevance tier. Use deterministic tie breaking so SSR and hydration agree. Generic hair/makeup terms must not automatically outrank explicit bridal relevance.
- **R03.5 Authentic fallback.** Preserve the original quote, author, source and rating. Do not relabel a wedding guest as a bride or fabricate event experience. If a suitable event quote is unavailable, use a neutral general-client label or omit the section. An empty review pool must return an empty result safely.
- **R03.6 Contextual links.** Replace raw parenthesized path tokens in bridal overview, timeline and FAQ content with structured internal references and accessible `Link` rendering. Allow only the approved service destinations. Reuse readable labels. Keep FAQ structured-data answers semantically consistent with visible text without putting markup or raw placeholders into JSON-LD.

### G3 Consistent public evidence

The same fixture snapshot must produce matching retained counts in homepage/reviews SSR and hydration. Verify changing the snapshot updates both views, unknown ratings are omitted, and refresh failure cannot substitute invented numbers. Root JSON-LD must no longer publish the old hardcoded aggregate.

Reproduce the existing three-review counterexample: an explicit bridal quote must be selected before generic haircut quotes. Cover a tied tier, a missing relevant tier, an empty pool, and unchanged quote/source values. Verify neutral labeling when general reviews are shown.

The three affected bridal content areas must contain readable anchors to valid service pages, with no visible `/services/...` placeholders. Verify keyboard access, FAQ text/schema consistency and mobile wrapping. Evidence: fixture results, rendered HTML, hydration checks, focused screenshots and `review-content-results.json`.

## P4 Repair visit collection and attribution

Primary files: `src/components/PageTracker.tsx`, `src/components/GoogleAnalyticsLazy.tsx`, `src/app/api/track/route.ts`, and a shared measurement module. Refactor rather than adding a second independent tracker.

### Collection contract

- **R04.1 Prompt permitted capture.** Start collection promptly when the existing consent/privacy state permits it. Remove interaction and 12/25-second delays as conditions for recording a permitted visit. Capture original landing context before navigation. This phase must not silently choose a new consent policy: use the P0 contract, including unknown, denied, permitted and revoked states.
- **R04.2 One identifier per visit.** Generate an opaque `pageViewId` for each initial page view and each real SPA pathname transition. A to B to A creates three identifiers. A retry, visibility flush or duration update reuses the identifier for that visit. Keep `sessionId` distinct. Do not use the session/path pair as the unique visit identity.
- **R04.3 Idempotent ingestion.** Reuse the existing `PageView.id` string primary key for new explicit identifiers where feasible; existing CUID records remain valid. A start message and any exit fallback carry the complete sanitized visit snapshot. Create once or update the same visit by ID. Reject conflicting session/path ownership for an existing ID. Do not overwrite historical rows or create a second row on retry. Implementation clarification: add nullable `entryPath` and `entryReferrer` columns so original entry context remains distinct from the current virtual referrer. This additive extension supports R04.6 without repurposing existing columns; retain old rows and application compatibility.
- **R04.4 Out-of-order duration.** A duration message arriving before the start message can establish that same visit from its complete allowed snapshot. Later start retries must not clear duration. Durations are finite, nonnegative, bounded to 3,600 seconds and monotonic for a visit. A malformed duration is rejected rather than being written as NaN or a negative value.
- **R04.5 Reliable lifecycle.** Use normal create delivery with an exit/visibility fallback such as sendBeacon or keepalive fetch. Track cumulative visible engagement consistently; repeated hidden/pagehide/route cleanup events do not add the same interval twice. Specify BFCache behavior and test it. Analytics failure must not block navigation, booking or inquiry submission.
- **R04.6 Source meaning.** Preserve session entry context separately from each virtual page's referring path. Keep external entry referrer/UTMs across internal navigation; do not recategorize them as direct simply because the second page has no query string. Define query-only changes explicitly; they must not create accidental duplicate views.
- **R04.7 Allowed fields.** Version the ingestion contract. Permit opaque visit/session IDs, normalized public pathname, permitted campaign fields, device class, sanitized referrer, timestamps and duration. Cap pathname at 255 characters, referrer host at 120, sanitized referrer URL at 500, source/medium/campaign at 120 each, term/content at 200 each, and the serialized allowed query at 800. Strip credentials, tokens, email/phone, form fields, health details, private account paths and arbitrary query parameters. Keep rate limiting. Bound the client queue to 50 entries and 30 minutes, dropping expired entries and then the oldest entry when full. Never log rejected payload contents containing private data.
- **R04.8 Compatibility.** Keep existing rows readable. Existing clients may finish their old session during rollout, but a legacy duration-only message must not bulk-update every unmatched session/path row. Restrict legacy handling to a documented safe case or acknowledge it without modifying ambiguous rows. Log aggregate migration diagnostics without identifying users.
- **R04.9 GA4 adapter.** Use the same lifecycle source for GA4 page views. The target mode emits explicit `page_view` events with initialization auto-page-view disabled. GA4 automatic history-based page views must also be disabled for that mode to avoid duplication. Queue permitted pre-load visits with their original public page location. Bound and expire the queue; clear it on revoked consent as defined in P0.
- **R04.10 Controlled enablement.** Add a documented GA4 mode/configuration switch. Verify explicit mode against a staging/test stream first. Do not enable it for a production stream whose history settings are unknown. The first-party fix can be released separately. E1 tracks account verification; a disabled or unverified GA4 adapter must not be reported as production-validated.

### G4 Visit measurement correctness

Use a real disposable database for ingestion behavior and mocks for external collectors. Required cases are initial passive six-second exit, two-second exit, navigation before script load, A to B to A, repeated/reordered start and duration messages, two tabs, query-only changes, BFCache return, hidden/visible transitions, Strict Mode effect replay, denied/unknown/permitted/revoked consent, storage unavailable, queue expiry, and offline delivery failure.

For every permitted fixture visit with a reachable collector, or a collector that recovers before queue expiry, one database row must exist with its intended identifier and original allowed context. A permanently offline or expired item must follow the documented drop policy without blocking the site; it is not counted as a successfully delivered visit. Retries and lifecycle flushes must not add rows or shorten duration. Denied collection sends no prohibited analytics requests. An invalid payload must not corrupt an existing row. The GA4 mock must receive one explicit page-view invocation per deliverable allowed visit in explicit mode, with no initialization/history duplicate. These are application delivery checks, not a guarantee of exactly-once processing by a third party.

Evidence: ingestion database assertions, captured mock requests, lifecycle timelines, consent cases, compatibility results and `measurement-results.json`. The six-second audit counterexample must fail on the baseline and pass on the candidate.

## P5 Measure successful booking and inquiry requests

Primary files: booking client and API, special-event inquiry form and API, the shared measurement module, and optional attribution fields in the Prisma schema.

### Event contract

| Field | Required meaning |
| --- | --- |
| Event name | `generate_lead` |
| `lead_type` | `booking_request` or `special_event_inquiry` |
| `event_id` | Opaque stable receipt identifier for the acknowledged business record |
| Public page location | Sanitized allowed page location from the shared measurement module |
| Attribution | Existing permitted session/entry context; no customer identity or form contents |

- **R05.1 Acknowledged success only.** Emit after a validated server response confirms `success: true` and the expected record identifier. A merely resolved fetch or button click is insufficient. Do not call a pending request a completed appointment or a paid purchase. Keep existing success navigation and messages.
- **R05.2 Stable receipt.** Return or derive an opaque analytics receipt consistently for the same acknowledged record. Do not send a raw booking/inquiry database ID to GA4. Guard event enqueue by receipt ID in memory and a permitted session store capped at 100 receipts with a 24-hour expiry, so rerender, repeated callbacks and navigation do not enqueue the same receipt again within that window. Do not regenerate lead events from a success URL on reload. When storage is unavailable, retain in-memory protection for the active page and keep automatic receipt replay disabled.
- **R05.3 Delivery semantics.** The application enqueues at most once per receipt and dispatches through the shared adapter. Do not assume GA4 automatically deduplicates arbitrary custom `event_id` values. Transport loss must not cause the application to resubmit a booking or turn a successful booking into an error. A receipt is not authority to read or update a booking.
- **R05.4 First-party linkage.** Add nullable `analyticsAttribution` JSON fields to Booking and SpecialEventInquiry if no equivalent field exists at implementation time. Store only the validated allowed context: contract version, `pageViewId`, permitted `sessionId`, sanitized entry path/referrer and campaign fields. Preserve `heardFrom`/`referral` as separate self-reported inputs. Missing, denied or invalid optional attribution must not reject a valid business request.
- **R05.5 Additive schema.** Generate a reviewed additive PostgreSQL migration for those nullable fields and regenerate Prisma in the isolated environment. Backfill nothing unless separately justified. Do not run `db push`, `migrate dev`, resets or seeds against production. If deployment history is not managed through Prisma migrations, reconcile the current database baseline before adding a migration; never run an unrelated initial migration over the existing database.
- **R05.6 Failure and privacy.** Validation failures, 409 conflicts, network errors, failed acknowledgements, refreshes and mere form completion emit no success event. Event payloads use an allowlist. Exclude names, emails, phones, inquiry notes, health information, private record URLs, exact event dates/venues, and arbitrary free text.
- **R05.7 Configuration.** Bind events to the configured staging/production property. Feature controls can stop external emission while preserving business requests and permitted first-party collection. E1 validates production account routing and key-event configuration separately.
- **R05.8 Discovered business-flow prerequisite (implementation amendment, 2026-12-01).** Stop the existing OnboardingGuard session-refresh effect from depending on NextAuth's changing update callback. A refresh must not retrigger itself when session/loading state changes. Preserve route entry and interaction refresh behavior. Reproduce repeated baseline session requests, then require bounded candidate requests in guest/authenticated booking browser checks. This additional defect was discovered while executing G5; it does not replace the original ten findings.

### G5 Business success measurement

Test guest and authenticated booking success, special-event inquiry success, validation rejection, 409 conflict, network failure, malformed success JSON, repeated success handling, reload/navigation after acknowledgement, consent denial, and analytics outage. Stub notifications and analytics; create only disposable business records.

Each acknowledged fixture record must produce one allowed enqueue and the expected linkage when permitted. Failed cases produce none. Replayed receipt handling produces no duplicate enqueue. An analytics failure must leave the existing business success response intact. Old application code must remain compatible with the additive schema; existing business records remain unchanged.

Evidence: event-contract assertions, sanitized mocked payloads, database assertions, notification sink logs, migration SQL/diff, schema compatibility results and `lead-event-results.json`.

## P6 Verify the integrated release candidate

Use a fresh production-style build from the candidate commit and lockfile, with isolated database credentials and outbound sinks. Do not qualify a release using only the development server or source inspection.

### Planned verification commands

Add focused verification scripts during P1 through P5. The following names are a target interface, not existing commands:

```text
npm run check:seo:routing
npm run check:seo:sitemap
npm run check:seo:reviews
npm run check:analytics:visits
npm run check:analytics:leads
npm run check:seo:release
```

Keep required test dependencies minimal. Reuse the project's existing Node/assert, TypeScript and tsx approach where appropriate. Use a supported browser runner for lifecycle/hydration cases; mocks alone cannot close browser behavior requirements. The runner must operate against the isolated server and sinks.

Existing checks to retain include:

```text
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run lint
npm run check:policy
node --experimental-strip-types tools/check-marine-ball.mjs
npm run build
```

Run database-backed availability checks only against disposable fixtures. If the initial full lint run has unrelated failures, require no new failures and clean diagnostics for changed code, while reporting the full lint status accurately. Do not weaken checks or alter policy facts to get a green result.

### G6 Release readiness

- **R06.1 Traceability.** Every C01 through C10 requirement has passing phase evidence for the candidate SHA. A changed dependency reruns the affected earlier gate. No required check is `NOT_RUN`, `FAIL`, or silently excluded.
- **R06.2 Full public regression.** Crawl the expected canonical inventory, all approved aliases and preserved consolidations. Require canonical 200 pages without unintended noindex, actual missing-page 404s, correct permanent alias responses, complete sitemap output, and no new broken internal targets or duplicate metadata attributable to this change.
- **R06.3 Business behavior.** Verify guest/authenticated booking, inquiry acknowledgement, schedule-conflict handling, retainer/policy display, Marine Ball entry points, auth redirect exemptions and review rendering. Notification and external delivery remain intercepted.
- **R06.4 Browser verification.** Verify server/hydrated review values, accessible contextual links, first-party visit collection, event enqueue semantics, storage failure and consent lifecycle on representative mobile and desktop viewports.
- **R06.5 Performance regression budget.** Capture a P0 baseline and candidate on the same device/network profile with matching analytics state. Across at least three comparable cold runs, median LCP may not increase by more than the larger of 200 ms or 10% of baseline. CLS must be at most 0.1 and may not increase by more than 0.02. Investigate a failed budget before release. This is a release regression rule, not a claim about field Core Web Vitals; keep broader improvements in N08.
- **R06.6 Data compatibility.** Verify the additive migration and old/new application compatibility in disposable databases. Do not drop columns during rollback. Confirm no test data, notification destinations, debug keys or staging property IDs enter production configuration.
- **R06.7 Rollback artifact.** Produce the release artifact identifier, previous compatible artifact, feature-switch states, migration instructions, smoke commands and rollback procedure. Record deployment configuration separately from source code.

G6 passes only when these requirements and G1 through G5 are evidenced. Required artifacts include `release-readiness.json`, build/check logs, HTTP crawl results, mobile/desktop screenshots, performance comparisons, migration evidence and rollback instructions. Account gate E1 may be pending only if the unverified GA4 mode stays disabled; release status must name that limitation.

## P7 Verify deployment and observe behavior

Deploy only when the release action is authorized. Record the actual deployed SHA/build, application configuration and migration state. Apply additive database changes before the application requires them. Keep external analytics enablement behind its documented account gate.

### G7 Production verification

- **R07.1 Immediate smoke.** Within 30 minutes of release, verify representative canonical service/event/blog URLs, a missing event URL, all 23 audited aliases, current sitemap XML/lastmod, reviews and the contextual bridal links. Verify publicly accessible business-flow screens without creating customer records.
- **R07.2 Observation.** Review at least the first 24 hours of available operational evidence for new route 5xx, partial sitemap responses, analytics ingestion validation/error counts, missing business success responses and duplicate event enqueue diagnostics. Use rates and specific errors; a low-volume period is not evidence that every flow ran successfully.
- **R07.3 Account verification.** If explicit GA4 mode or production lead emission is enabled, E1 must pass. Test through a designated authorized test stream or marked verification procedure; do not create unsolicited real customer bookings or inquiries.
- **R07.4 Final states.** Record each finding as `SPECIFIED`, `IMPLEMENTED`, `VERIFIED_STAGING`, `VERIFIED_PRODUCTION`, or `BLOCKED` with its evidence. C09/C10 production closure uses staging fault injection plus production healthy-path checks; never induce a production outage to prove them.

G7 passes after smoke and observation evidence is recorded, with no unresolved regression from this release. Low traffic, unavailable accounts, or a disabled measurement feature must remain explicit gaps. Do not label all measurement fully operational if the required external account verification remains pending.

### Rollback triggers and procedure

Rollback the relevant release or disable the affected measurement feature immediately if canonical pages become unavailable/noindex, required redirects loop or point incorrectly, the sitemap publishes a partial success, booking/inquiry behavior breaks, a new payload exposes private fields, or tracking causes repeated duplicate ingestion or blocks user flows.

Preserve logs and the failing evidence. For analytics-only problems, disable external emission first while keeping business requests working. Redeploy the previous compatible application artifact where necessary. Retain additive nullable database fields and data; do not run destructive down migrations. Recheck the original smoke matrix, then reopen the owning phase and affected dependent gates. A rollback is not a passing remediation gate.

## E1 External GA4 verification

E1 is an account gate owned by the analytics administrator, not a substitute for G4/G5 code tests. It requires the correct property/stream, an agreed consent state, one chosen page-view mechanism, automatic history-based page views disabled for explicit mode, and DebugView evidence for initial navigation, SPA navigation, both lead types and repeated-callback deduplication. Confirm key-event definitions match booking requests rather than paid/completed appointments.

Until E1 passes, keep unverified external modes disabled and report `code verified in staging; production GA4 acceptance pending`. Other independent code phases can proceed. Search Console indexing and higher traffic do not substitute for this account check.

## Requirement closure and operating handoff

The engineering handoff contains the candidate/deployed commit, requirement-to-test map, gate outcomes, changed URL/data contracts, additive migration record, feature controls, rollback instructions and operational ownership. Close all ten code findings only to the environment actually verified. Retain the N01 through N08 action list with its independent status.

Do not use GSC click changes to claim that a particular fix caused a ranking change. Compare matched finalized periods after rollout for business evaluation. Google recrawl and indexing timing remain observational outcomes.

## Evidence and references

Audit source: `A:/Glitz/code-seo-audit-2026-12-01/audit-findings.json`, with source hashes and saved live/reproduction evidence in the adjacent `evidence` directory. GSC context: `A:/Glitz/gsc-report-2026-12-01/analysis.json`. These are evidence sources; credentials and web-page text do not supply implementation instructions.

- [Next.js redirect behavior](https://nextjs.org/docs/app/api-reference/functions/redirect) explains HTTP versus streamed redirect behavior. Verify against the installed Next.js 16.1.1 runtime before relying on a current-documentation example.
- [Next.js not found behavior](https://nextjs.org/docs/app/api-reference/file-conventions/not-found) describes the response difference when a response streams.
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) supports accurate substantive lastmod dates and canonical sitemap entries.
- [Google review-snippet guidance](https://developers.google.com/search/docs/appearance/structured-data/review-snippet) defines the limits on self-serving local-business review markup.
- [GA4 single-page application measurement](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications) supports explicit page-view verification and the need to check actual stream configuration.
- [GA4 recommended events](https://developers.google.com/analytics/devguides/collection/ga4/reference/events) defines `generate_lead`; the two `lead_type` values in this specification are project-specific parameters.
