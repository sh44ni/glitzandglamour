# Kitty fact and instruction register

| Topic | Source of truth and intended behavior | Failure behavior |
| --- | --- | --- |
| Service names, starting prices and durations | Active database service records, with the maintained service-duration map for known legacy records. Ask for a specific service before checking its time. | Do not use the static service catalog as a live price fallback. Unknown service or duration requires clarification or studio follow-up. |
| Availability | Shared calendar calculation, Pacific local date, active bookings, per-service schedules, manual blocks and full-day blocks. A service must finish by 7 PM. | No available-time claim or selector on a failed or mismatched check. A prior check is not a reservation. |
| Booking | Review exact service, date, time, customer contact and preferences, then require an affirmative response to the saved review. Recheck and create inside a serializable transaction. | A request is pending, not confirmed. On conflict or uncertain outcome, do not invite a blind duplicate submission. |
| Events | `get_special_events` distinguishes Marine Ball from other occasions. Marine Ball starts at $200; other special-occasion hair and makeup starts around $185. Bridal parties and travel remain custom quoted. | Ask for clarification for ambiguous event names. |
| Payment | `studioPolicies.ts` is the shared assistant policy; website content and footer reflect the accepted methods. | Square is an icon without a destination until one is provided. Never invent a payment link. |
| Studio identity | Studio policy and business information: San Marcos address and published contact number. | Offer the studio contact if details cannot be established. |
| Images and human handoff | Existing chat upload validation and staff takeover | Do not claim an inaccessible photo was seen or that a staff member has already replied. |

The prompt gives behavioral guidance. The application owns calendar and booking checks. Tool definitions are descriptions for the model, not authorization to bypass those checks. Current public CMS content must be reviewed separately because it can be edited independently of these source files.

A read-only production catalog check found the legacy $200 Marine Ball record described prom and other formal events as well. Public catalog responses and Kitty now present the legacy record as Marine Ball only. The underlying service ID, name, description and historical bookings are not changed; the compatibility rule stops applying if an owner edits the legacy name. Active event-category descriptions and published blog content returned no $185 or $200 mentions in the pricing check.
