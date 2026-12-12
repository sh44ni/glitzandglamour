const path=require('node:path');
const repo=path.resolve(__dirname,'../..');
const run=path.join(repo,'artifacts/seo-remediation/2026-12-01');
function environment(overrides={}){
 const env={};
 for(const key of ['PATH','Path','SystemRoot','SYSTEMROOT','WINDIR','TEMP','TMP','USERPROFILE','APPDATA','LOCALAPPDATA','COMSPEC','PATHEXT'])if(process.env[key])env[key]=process.env[key];
 return {...env,NODE_ENV:'production',DATABASE_URL:'postgresql://glitz_test:glitz_test_local_only@127.0.0.1:55432/glitz_seo_fixture?schema=public',AUTH_SECRET:'isolated-fixture-secret-not-for-production-2026',AUTH_TRUST_HOST:'true',ADMIN_JWT_SECRET:'isolated-admin-fixture-not-production-2026',RESEND_API_KEY:'re_isolated_fixture_key',RESEND_API_KEY_SECONDARY:'re_isolated_fixture_secondary',OPENAI_API_KEY:'sk-isolated-fixture-key',GROQ_API_KEY:'gsk_isolated_fixture_key',GOOGLE_CLIENT_ID:'fixture',GOOGLE_CLIENT_SECRET:'fixture',AUTH_APPLE_ID:'fixture',AUTH_APPLE_SECRET:'fixture',NEXTAUTH_URL:'http://localhost:3210',NEXT_PUBLIC_APP_URL:'http://localhost:3210',NEXT_PUBLIC_SITE_URL:'http://localhost:3210',NEXT_TELEMETRY_DISABLED:'1',NEXT_PUBLIC_GA_ID:'G-SEOLOCAL01',NEXT_PUBLIC_GA4_MODE:'explicit',NEXT_PUBLIC_GA4_LEADS_ENABLED:'1',NODE_OPTIONS:`--require=${path.join(__dirname,'network-sink.cjs')}`,SEO_SINK_LOG:path.join(run,'notification-sink.log'),...overrides};
}
module.exports={repo,run,environment};


