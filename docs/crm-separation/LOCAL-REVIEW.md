# Local CRM review

This branch has not been deployed or pushed. DNS and production data are unchanged. All local messages go to a file-backed test mailbox; no real emails or SMS are sent.

From the repository, run `npm run crm:local` with Docker Desktop running. The runner creates/starts only its named PostgreSQL fixture, installs the current local schema and audit triggers, preserves existing local passwords, and runs the web, CRM, worker and test mailbox on loopback. Source views under `apps/*/src` are generated from canonical `src` and should not be edited.

* Website: http://127.0.0.1:3410
* CRM setup: http://localhost:3411/admin/setup
* CRM sign-in: http://localhost:3411/admin/login
* Test mailbox: http://localhost:3412 (refresh after requesting a code)

Use one of the four specified emails on the setup screen. Open the test mailbox separately, verify the eight-digit code, and choose your own local password. The mailbox never needs your real email account password. Setup and recovery codes expire after ten minutes. Local credentials have no effect on production. DEV appears only for `imzeeshankhann@gmail.com`; all four accounts have full CRM permissions.

The Activity page filters staff, module, action, outcome, severity, source and date range. Dates use the selected timezone, defaulting to Los Angeles, with UTC values retained in exports. Booking details include a record history timeline. Two users editing the same version receive a conflict instead of silently overwriting each other. Account Security lists sessions and allows revocation.

Ctrl+C stops the local Node processes. The fixture container and synthetic records remain for the next run. Do not run reset scripts against any other database. `--production` uses previously built local web/core applications; it does not publish anything.

Before rollout, independently verify real Gmail/iCloud delivery, sender/domain alignment, TLS and DNS, least-privilege production database grants, current backup restoration, Vercel preview integrations, OAuth/mobile/Wallet callbacks, external provider acknowledgements and operational observation. Local passes do not satisfy those gates. The Nginx example is a review template and is not production configuration.
