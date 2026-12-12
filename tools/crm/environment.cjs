const path = require('node:path');
const fs = require('node:fs');
const repo = path.resolve(__dirname, '../..');
const artifacts = path.join(repo, 'artifacts/crm-local');
function environment(overrides = {}) {
  const env = {};
  for (const key of ['PATH', 'Path', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'COMSPEC', 'PATHEXT']) if (process.env[key]) env[key] = process.env[key];
  // Mask every ambient dotenv name before frameworks can load a real credential.
  for (const name of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    const file = path.join(repo, name);
    if (fs.existsSync(file)) for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const key = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/)?.[1];
      if (key) env[key] = '';
    }
  }
  return { ...env, NODE_ENV: 'production', DATABASE_URL: 'postgresql://glitz_crm:local_fixture_only@127.0.0.1:55433/glitz_crm_fixture?schema=public',
    CRM_LOCAL_MODE: '1', CRM_EMAIL_TRANSPORT: 'sink', CRM_LOCAL_SINK_DIR: path.join(artifacts, 'mailbox'), CRM_ASSET_DIR:path.join(artifacts,'assets'),
    CRM_ADMIN_ORIGIN: 'http://localhost:3411', CRM_API_ORIGIN: 'http://127.0.0.1:3411', NEXT_PUBLIC_CRM_ORIGIN: 'http://localhost:3411',
    CRM_WEB_ORIGIN: 'http://127.0.0.1:3410', NEXT_PUBLIC_APP_URL: 'http://127.0.0.1:3410', NEXT_PUBLIC_SITE_URL: 'http://127.0.0.1:3410', NEXTAUTH_URL: 'http://127.0.0.1:3410', AUTH_URL: 'http://127.0.0.1:3410',
    CRM_ORIGIN_SECRET: 'local-origin-fixture-credential-32-bytes-only', CRM_CHALLENGE_PEPPER: 'local-challenge-fixture-pepper-32-bytes-only', CRM_OUTBOX_KEY: 'local-envelope-fixture-key-32-bytes-only', CRM_REVALIDATE_SECRET: 'local-revalidation-fixture-32-bytes-only',
    AUTH_SECRET: 'local-customer-fixture-secret-32-bytes-only', AUTH_TRUST_HOST: 'true', ADMIN_JWT_SECRET: 'legacy-fixture-key-never-authorizes-new-crm',
    GOOGLE_CLIENT_ID: 'fixture', GOOGLE_CLIENT_SECRET: 'fixture', AUTH_APPLE_ID: 'fixture', AUTH_APPLE_SECRET: 'fixture',
    RESEND_API_KEY:'re_local_fixture_only', RESEND_API_KEY_SECONDARY:'re_local_fixture_only', GROQ_API_KEY:'gsk_local_fixture_only', OPENAI_API_KEY:'sk-local-fixture-only',
    MINIO_ENDPOINT:'127.0.0.1',MINIO_PORT:'19000',MINIO_ACCESS_KEY:'local-fixture-only',MINIO_SECRET_KEY:'local-fixture-only',MINIO_BUCKET:'glitz-images',
    NEXT_PUBLIC_GA_ID:'G-CRMLOCAL01', NEXT_PUBLIC_GA4_MODE: 'explicit', NEXT_PUBLIC_GA4_LEADS_ENABLED: '1', NEXT_TELEMETRY_DISABLED: '1',
    CRM_NETWORK_LOG: path.join(artifacts, 'outbound-blocked.jsonl'), NODE_OPTIONS: `--require=${path.join(__dirname, 'network-guard.cjs')}`, ...overrides };
}
module.exports = { repo, artifacts, environment };
