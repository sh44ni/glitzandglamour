# Hello Kitty 2.0 — agent accuracy, calendar and experience plan

Prepared December 15, 2026 for review. No application or production records were changed for this audit.

**Studio clarifications:** The studio closes at 7 PM and appointments should not run beyond closing. Other special events start around $185, while Marine Ball starts at $200. Square has no payment link yet and should appear as an icon in the footer.

## Outcome

Make Kitty concise, conversational and accurate, with reliable live-calendar checks, consistent facts, purposeful tool use and a Glitz-specific interface inspired by the supplied Projekts example. Preserve existing transcripts, bookings, image uploads, staff takeover and CRM workflows. The separate website footer task uses compact payment buttons. Kitty answers payment questions in ordinary conversation and does not need payment buttons.

## Audit

### Conflicting payment facts — affects Kitty and the website

The footer lists Venmo, Zelle and Square, while `src/lib/studioPolicies.ts` tells Kitty that Apple Pay is accepted and explicitly denies Venmo, Zelle and cards. The prompt and a tool consume these policy facts, so this conflict directly affects Kitty's answers. The footer currently displays account details in non-interactive chips.

The source search found 34 lines mentioning Apple Pay across ten files, including booking, service descriptions, policy, fallback blogs, Spanish and English translations, and Kitty policy facts. Published CMS content may contain additional occurrences. Signed agreement snapshots are historical records and need separate treatment.

Zelle generally uses the recipient's phone number or email in the customer's banking app. Square has no studio payment link at present and will be displayed as an icon. [Zelle guidance](https://www.zellepay.com/faq/what-if-person-i-am-sending-money-hasnt-enrolled-zelle)

### Long replies

A read-only production aggregate on December 15 found 242 conversation records, 171 with stored messages, and 437 assistant messages. Of the assistant messages, 103 exceeded 500 characters and 21 exceeded 1,000. Of 48 assistant responses immediately following user messages containing “service” or “services,” 38 exceeded 500 characters. This is a keyword-based sample, not a quality score.

The starter chip requests the full services and starting prices. `get_services` returns the entire active catalog when no category is provided. The system prompt embeds a large catalog, policies and event details, while allowing 1,024 response tokens. A short-answer instruction exists, but the tool result and final output are not constrained to the customer's question.

Panther's `website/lib/panther/prompt.ts` offers a useful contrast: one to three short sentences, one follow-up at a time and no unrequested service lists. Its Anthropic integration uses a smaller default response budget and separate tool outcomes. Kitty should adopt the useful conversational principles with its own salon facts and voice.

### Calendar and booking

The prompt instructs Kitty to call either `check_availability` or `get_blocked_dates`. A blocked-date check alone does not establish available start times. Tool use is requested through the prompt, and the final model text is not checked against the actual returned slots. The model receives free windows, occupied windows and slot lists together, which can be mixed up in its answer.

In a small privacy-redacted review of recent calendar replies, Kitty described the 7:00 PM slot as something to skip because the studio closes then, while telling the customer to select an available slot below. Another response said the calendar listed 7:00 PM but advised against it. This is a concrete text-versus-selector inconsistency. The transcript alone does not establish whether a customer selected or booked that slot.

If a service cannot be matched, the availability tool can continue without its duration. Its broad name matching can also select an unintended service. The shared availability calculation includes closing time as a possible start and does not explicitly ensure the service ends by closing. The studio has confirmed 7 PM is closing; the implementation will require appointments to finish by then.

The chat booking path checks availability before creation, but the chat route does not use the same serializable transaction boundary used by the website booking route. Concurrent submissions need a shared atomic reservation strategy. Existing date blocks, manual blocks, reservations, durations and pending booking acknowledgements must remain supported.

### Other accuracy risks

- **Conflicting tool instructions.** The system prompt directs Kitty to answer starting-price and special-event questions from embedded facts without tools. The `get_services` definition says to always use the database-backed tool instead of guessing prices. Different rules compete within one request, and embedded prices can become stale.
- **Wrong event matches.** `get_special_events` can map requests containing “prom,” “homecoming” or “gala” to `marine-ball`, and several distinct event words to the on-location category. A `find` result depends on the data ordering and matching clauses. Kitty can receive plausible, detailed information for the wrong event. Fix exact and alias matching, and ask a clarifying question when the event cannot be resolved confidently.
- **Conflicting event guidance.** The prompt directs special-event requests to an inquiry and says not to auto-book them, while the Marine Ball page describes a dedicated bookable in-studio service. Map each approved event offering to its real booking or inquiry path; do not apply a single blanket rule to every event.
- **Location ambiguity.** The system prompt names San Marcos as the studio location while later special-event guidance describes mobile services as based in Oceanside. Verify which wording is correct and describe the service area without inventing a separate studio.
- **Wrong follow-up after a calendar check.** Quick replies are chosen first by tool name. A `check_availability` call can yield “Book This Date” even when the requested date is unavailable and the widget shows an alternative date. Suggestions must be based on the structured outcome and its exact date.
- **Prompt-only booking prerequisites.** The prompt asks for requirements and explicit confirmation, but the tool schema requires only service, date, time, name and phone. The implementation cannot assume that the model actually obtained confirmation. Validate the state and consent server-side before creating a booking.
- Kitty's prompt and tool quote special-occasion hair and makeup around $185, while Marine Ball content shows $200. The studio confirmed these are different offerings. Represent the distinction consistently so Kitty uses the correct starting price for each.
- A database failure causes the service tool to fall back to static catalog data, which can be stale while appearing current.
- Studio facts are duplicated across the prompt, tools, site data, policies and CMS content. Updates can drift.
- Stored transcripts do not provide a complete durable record of tool inputs and results. They cannot establish how often a historical calendar claim lacked a tool check.
- The current model selection is hard-coded and ignores a different configured model. The prompt requests brevity and accuracy, but those requests alone are not guarantees.
- Of 242 conversation records, 71 had no stored messages during the aggregate review. That number alone does not establish why they are empty.

### Fine-tuning and what can be verified

The repository shows a hosted Anthropic model, a system prompt, tool schemas and a tool-calling loop. It does not establish that the model itself has been fine-tuned with Glitz data. The work should first correct the application instructions, facts, tool contracts, state and output validation, then measure actual conversations. Consider model or training changes only if evidence shows they are needed. Prompt improvements alone cannot guarantee that the calendar is checked or that an answer is correct.

The current request sends the client's message history to the provider and permits up to five tool rounds, each with the same full system prompt and tool definitions. A 1,024-token budget is available for each model response. Tool execution is sequential within a round; extra calls can add latency. The plan should measure call count, input/output size, response time and outcome for each intent, rather than arbitrarily removing tools or promising a particular speed. Preserve provider-outage transcript capture and the saved-booking acknowledgement behavior.

## Required tool behavior for Kitty

| Visitor intent | Required application behavior | Tool use and response |
| --- | --- | --- |
| General greeting or broad service request | Answer briefly and ask which category interests them. | A category menu can come from maintained category data. Do not fetch or return the full catalog just to greet someone. |
| Specific service or price | Resolve the requested active service and retrieve current starting price and relevant details. | Use the live service/catalog lookup. If no confident match or live data is unavailable, clarify or say the studio can confirm. Do not quote stale fallback prices as live. |
| Availability for a date or “next opening” | Determine the intended date in Pacific time and the requested service. For a service-specific claim, require an unambiguous service and duration. | Invoke the live availability service for that date and duration. A full-day-block lookup alone cannot authorize a claim about open slots. If service or duration is unknown, ask for it or clearly label any general result as provisional and do not offer it as a bookable appointment. |
| Changes to date, time, service, duration or additional services | Invalidate the earlier result and check again for the revised request. | Call availability again and bind the response and selectable slots to the returned date and service. A stale prior answer must not be reused as proof. |
| Booking submission | Validate service, date, returned slot, customer-provided name/phone, relevant requirements or choice to decide in person, and explicit customer confirmation. | Recheck availability and create the pending request atomically using the shared booking logic. An earlier check is not a reservation. Confirm only the status actually saved. |
| Special-event question | Identify the exact event and approved pathway. | Retrieve that event's facts and correct booking or inquiry route. Avoid mapping distinct event types to a convenient but wrong event. |
| Payment or policy question | Answer naturally in a short message using the approved studio facts. | Kitty says which methods are accepted. Payment buttons and recipient handles in the footer are a separate website interaction, not a required chat feature. |
| Human handoff or uploaded image | Preserve the existing conversation, ownership and requested handoff, and describe only visible image details. | Use the existing transfer and upload capabilities; do not claim a human has replied or an image was seen if that did not happen. |

The application must enforce this contract at the request and response boundaries. If a date is blocked, a tool fails, a result expires, a service cannot be resolved or required inputs are missing, Kitty must not invent a time or silently substitute an unrelated result. Present a brief clarification or staff contact option. Guardrails should recognize indirect requests such as “Can I come tomorrow afternoon?”, date corrections and requests in Spanish, not only exact keywords.

### Interface and reliability

The current implementation has transcript persistence, guest ownership checks, staff takeover, photos, availability widgets, booking acknowledgement, rate limiting and failure handling. The redesign must preserve these. The large widget component, dense persistent quick-topic bar and decorative elements compete with messages. The reference suggests a clear header, calm initial state and focused choices. Use Glitz's own colors, imagery and Kitty identity.

## Phases and gates

### 0. Confirm facts and establish a baseline

Inventory payment references in source and published CMS content, service IDs and durations, calendar settings, event pricing and current conversation/booking health. Review a privacy-limited transcript sample with anonymized findings. Record the confirmed 7 PM closing rule and separate event starting prices.

**Gate:** Reviewed fact register, known conflicts and repeatable baseline. No live test booking or customer record.

### Separate website work — payment buttons and content

Replace chips with clean, consistently sized and accessible method controls whose labels contain method names only. Retain Cash and Cash App unless the studio directs otherwise. Verify Venmo and Cash App profile links. Open an accessible Zelle panel with the verified recipient and copy action, keeping the number out of the footer label. Display Square as an accessible icon without a checkout link until the studio provides one. Do not invent payment destinations.

Remove Apple Pay from current public website content, including translations, policy pages, booking content, FAQs, structured data and published CMS content. Align Kitty's spoken payment answer with the same confirmed facts. Kitty does not need payment controls or payment suggestions in its interface. Do not rewrite historical signed agreements.

**Gate:** Correct destination or agreed action for each interactive button, and an accessible Square icon, tested on desktop/mobile and with keyboard and assistive technology. Public payment claims and Kitty agree, and the audited public content contains no remaining Apple Pay claim.

### 1. Audit and resolve Kitty's instructions and facts

Create an inventory of every system-prompt instruction, tool description, schema, tool implementation, fallback, quick-reply rule and overlapping studio fact. Record its source and intended priority. Remove contradictory rules, duplicated hard-coded prices and unsupported claims. Create a maintained source for policies, payments, contact details, service descriptions, prices and durations. Fetch only the facts needed for the question. Distinguish normal salon appointments from special-event inquiries and represent the confirmed $185 other-special-events and $200 Marine Ball starting prices against the correct offerings. Fix incorrect special-event matching. Treat unavailable or stale data honestly.

**Gate:** The prompt, tool schemas, implementations and quick replies agree on when each tool is required. Tests independently resolve prom, homecoming, Marine Ball, gala and ambiguous events. Cross-surface checks show approved facts agree. Unknown or conflicting facts lead to a concise studio follow-up rather than a fabricated answer.

### 2. Calendar correctness and bookings

Use shared availability and reservation logic across Kitty and website booking. Route availability intent to the live calendar in application code, including follow-up corrections and natural-language date references. Resolve a service by stable ID or unambiguous match, clarify unknown duration, apply the agreed closing rule and account for time zone, DST, existing bookings, blocks, durations and additional services. Return structured exact start times and render the text and widget from the same data. Recheck and reserve atomically across concurrent requests, after the customer explicitly confirms. Preserve idempotency, pending status, notification outbox and saved-booking recovery. Fail closed when the live calendar is unavailable.

**Gate:** In the full evaluation suite, every answer that claims availability or offers a slot is backed by a fresh successful calendar result for the same date, service and duration. If inputs are missing or the tool fails, Kitty asks for what is missing or says it cannot verify availability. Tests cover closing boundaries, duration, adjacent slots, blocks, overlaps, multiple services, invalid and past dates, time zones/DST, changed selections, stale results and simultaneous website/Kitty requests. No unavailable slot appears in text or widgets. A saved request is acknowledged exactly once.

### 3. Tool orchestration and conversation behavior

For broad service requests, ask which category the visitor wants and offer a few relevant suggestions. Answer specific questions directly using the appropriate current data. Generally use one to three short sentences, with at most one follow-up question. Keep validated conversation state for intent, service, date/time and customer preferences; permit corrections and ask only for missing information. Route intents to the smallest relevant tool set, reuse results only when their inputs and freshness remain valid, and avoid repeated provider or database calls within a turn. Enforce tool-dependent claims in application code, not through prompting alone. Distinguish a pending request, a confirmed appointment, an unavailable time and a human handoff. Measure latency and tool-call counts against the baseline, and optimize without bypassing mandatory live calendar checks.

**Gate:** A fixed evaluation set covers category discovery, specific prices, corrections, Spanish, special events, photos, human handoff, conflicting instructions, unknown answers, tool outages and unavailable dates. It checks grounded facts, concision, appropriate tool selection, no unnecessary catalog dumps and no invented bookings or slots. Record tool-call counts, response time and provider usage, and report any latency tradeoffs rather than claiming an unmeasured improvement.

### 4. Chat UI

Create a Glitz-specific launcher and panel with a clear header, Kitty avatar, simple greeting, focused suggestions and a prominent composer. Preserve photo uploads, slot selection, booking cards, conversation restoration, takeover, retry and failure feedback. Use appropriate mobile safe areas and keyboard behavior, accessible labels, contrast and reduced motion.

**Gate:** Desktop/mobile visual review and browser tests cover empty, long conversation, typing, calendar, photos, booking, handoff and failure states. Keyboard and screen reader checks pass.

### 5. Rollout and observation

Add privacy-conscious diagnostics for tool outcomes, calendar failures, transcript persistence, booking results and notification delivery. Use synthetic data for local and isolated staging tests, including competing requests and retries. Rehearse migrations and backups, deploy in reversible phases, verify production health and monitor actual outcomes. Preserve existing customer records and conversations.

**Gate:** Owner review, end-to-end staging and production smoke checks pass. Rollback preserves bookings and transcripts created after release. Report results and remaining limitations.

## Remaining details for implementation

1. Verify the Venmo and Cash App destinations. Zelle can use the previously supplied number in the click-to-open panel. Square remains an icon until a link is available.
2. Confirm whether Apple Pay should also be removed from unsigned future agreement templates. Existing signed/frozen documents should remain historical records unless separately directed.

## Code inspected

- Kitty: `src/app/api/chat/route.ts`, `src/lib/chatTools.ts`, `src/lib/availability.ts`, `src/lib/studioPolicies.ts`, `src/components/Chatbot.tsx`, `src/components/chat/`, `src/lib/crm/operation.ts` and `src/app/api/bookings/route.ts`.
- Payments/content: `src/components/SiteFooter.tsx`, `src/app/policy/page.tsx`, `src/data/servicesDetailed.ts`, `src/data/serviceCategories.ts`, `src/data/fallbackBlogs.ts` and `src/locales/`.
- Panther: `A:/Riseup Roofing Main Dir/website/lib/panther/prompt.ts`, `anthropic.ts`, `recording-client.ts` and `components/panther/RiseUpPantherWidget.tsx`.
