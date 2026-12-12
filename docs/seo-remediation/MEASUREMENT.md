# Measurement contract and release controls

First-party collection keeps the existing permitted-by-default policy. Explicit `gg_analytics_consent` states (`unknown`, `denied`, `revoked`) and GPC/DNT suppress collection. A consent manager can dispatch `glitz:analytics-consent` with `{detail: {state: 'permitted'}}` or another defined state. This is an adapter to existing preferences, not a new consent banner or policy decision.

`NEXT_PUBLIC_GA_ID` selects the GA4 stream (existing stream is the fallback). `NEXT_PUBLIC_GA4_MODE` is `legacy` by default, `off` disables the external adapter, and `explicit` emits one application page-view invocation per permitted pathname visit with `send_page_view: false`. `NEXT_PUBLIC_GA4_LEADS_ENABLED=1` enables acknowledged lead events; otherwise they remain disabled. Public flags are compiled at build time. Rebuild when changing them. Keep explicit mode and lead enablement disabled for production until E1 confirms account routing, history-page-view settings and DebugView.

Query-only changes retain the current visit. Each actual pathname transition creates a new opaque visit ID, including A → B → A. Private/unrecognized paths end the active public visit without creating another. Entry campaign/referrer remain separate from virtual-page referrers. Arbitrary query parameters never enter the contract.

Visible engagement is cumulative, floored to seconds and capped at 3,600. Hidden/pagehide snapshots pause engagement; pageshow/BFCache return resumes the same visit. Cleanup and retries never create another ID. Atomic PostgreSQL upserts handle exit-before-start, retain the greatest duration and reject conflicting session/path ownership.

The first-party queue holds at most 50 latest snapshots and expires after 30 minutes; full queues drop oldest entries. Failed delivery retries on navigation, another snapshot or an online signal. Permanent offline/expired entries are dropped. Storage failure uses in-memory state. Optional session storage recovers the queue across navigation; no business request is retried by analytics. The GA pre-load queue has the same size/expiry bounds. Revocation clears queued measurement and receipt state and disables the GA adapter. Already transmitted requests cannot be recalled.

Legacy start messages receive independent generated IDs with sanitized context. Ambiguous legacy duration-only messages return 202 without modifying rows. Existing CUID rows remain readable. Receipt deduplication is an application enqueue guard, not a promise of exactly-once GA4 processing.

Additive SQL is kept in `prisma/sql`, following this repository's existing deployment convention. Apply it before deploying code that reads the new columns. Do not apply unrelated initial migrations, reset the database, or drop columns during rollback. Production execution and E1 require their own recorded evidence.

The adapter retains bounded events until the script reports ready, then uses the documented Arguments command queue: https://developers.google.com/tag-platform/tag-manager/datalayer. Migration diagnostics contain only bounded outcome labels, minute windows and aggregate counts; no visitor identifiers or rejected payloads.

Explicit mode maps permitted UTMs to Google's campaign_source, campaign_medium, campaign_name, campaign_term and campaign_content configuration fields before dispatching each queued page view. See https://developers.google.com/analytics/devguides/collection/ga4/reference/config. First-party storage retains the versioned UTM field names.
