# Kitty local evaluation

## Calendar and booking

The guarded local regression suite covers Pacific time and daylight-saving boundaries, 7 PM closing, blocked days, manual blocks, occupied and adjacent appointments, additional services, moved schedules, missing service/duration and stale or mismatched dates. Fixtures in this suite are rolled back.

The separate disposable database evaluation exercises the chat route and an actual local website booking endpoint. It covers explicit review and consent, rejection/correction, pending status, duplicate request replay, a blocked client, simultaneous website and Kitty requests for one slot, service/date corrections, missing services, multiple-service handoff and provider outage transcript retention. It also walks from a displayed slot through contact details and explicit confirmation. The concurrency check asserts that exactly one channel reports a saved request and exactly one booking exists.

## Conversation

Synthetic application checks cover broad service discovery, known service prices, event-price distinction, invented prices and slots, Spanish availability clarification, accepted payments, inaccessible photos and human handoff. Handoff means a request was queued; it does not establish that a person has read it.

Five synthetic requests were also sent directly to the configured provider using its existing protected key. They created no CRM conversation or booking. The provider returned a short greeting, selected the service lookup for a service-price question, selected the event tool for a prom-price question, selected the human-transfer tool when asked for a person, and asked for the missing service before a calendar check.

Before narrowing the tool definitions, the five requests used approximately 4,513–4,523 input tokens each. The same cases with contextual tool selection used approximately 3,750–3,760 input tokens each, about 17% fewer in this small sample. Individual provider response times varied around 0.6–1.6 seconds; this is not an end-to-end latency benchmark or a guarantee of production performance. Application diagnostics record counts and duration without message text or contact details.

These checks do not establish correctness for every possible phrasing, prove notification delivery, or replace the remaining interface, staging and production release checks.

## Interface

Local browser tests exercised the welcome, time selector, pending booking card, long conversation, handoff, error and attachment states at desktop and two mobile widths. They checked keyboard entry, escape/focus restoration, restart-dialog focus containment, reduced motion and the browser accessibility tree. This is automated accessibility coverage, not a full assistive-technology certification.
