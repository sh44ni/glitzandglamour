# Local CRM implementation and verification

The December 10 user instruction authorizes local implementation, local fixtures and local browser verification only. Deployment, DNS changes, production migrations and real email sends remain outside this execution.

Each original gate has a local verification result and separate rollout requirements. Local equivalents are run in order P0 through P7. Unavailable DNS, actual inbox delivery, Vercel hosting, production account bootstrap and observation requirements remain `NOT_RUN`; a local pass does not pass those rollout requirements. P7 local work may proceed after the P6 local host-isolation gate without publishing DNS.

Local services use website `http://127.0.0.1:3410`, CRM `http://localhost:3411`, and an isolated PostgreSQL fixture at `127.0.0.1:55433`. The different website/CRM hostnames test cookie isolation. Never point these runners at a production database. No production customer data is copied.

The fixture runner clears inherited credentials, masks dotenv names, installs an outbound-network guard, and forces security email into a local mailbox. The mailbox contains test verification codes and is gitignored; codes must not be pasted into logs or gate evidence.

The original snapshot and callback contracts in SPEC.md remain the rollout baseline. Existing booking capacity rules, pending-request status, studio timezone and public URLs must remain unchanged. Retention deletion is disabled. Local backup and restore verification uses synthetic fixture data; production restoration and certificate/DNS verification remain rollout gates.

Gate evidence is recorded under `artifacts/crm-local` and summarized in `gates.json`. No source or gate status is pushed to a remote repository during this local implementation.

Implementation details, local verification results and explicit rollout exclusions are recorded in [IMPLEMENTATION.md](IMPLEMENTATION.md). Use [LOCAL-REVIEW.md](LOCAL-REVIEW.md) to try the running preview.
