const path=require('node:path');const target=process.argv[2],mode=process.argv[3]||'build';if(!['web','core'].includes(target)||!['build','dev','start'].includes(mode))throw Error('Invalid target');
if(mode!=='start')require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'prepare-app.cjs'),target],{stdio:'inherit'});
if(mode==='dev')process.env.NODE_ENV='development';
if(target==='web')for(const key of Object.keys(process.env))if(/^(DATABASE_URL|ADMIN_|AUTH_SECRET$|AUTH_APPLE_|GOOGLE_CLIENT_|MINIO_|RESEND_|APPLE_PUSH_|GOOGLE_PRIVATE_|GOOGLE_ISSUER_|GOOGLE_CLIENT_EMAIL|OWNER_NOTIFICATION|PINGRAM_|ANTHROPIC_|OPENAI_|GROQ_|MOBILE_JWT)/.test(key))delete process.env[key];
process.chdir(path.resolve(__dirname,'../../apps',target));process.argv=[process.argv[0],require.resolve('next/dist/bin/next'),mode,...(mode==='build'?['--webpack']:[...(mode==='dev'?['--webpack']:[]),'--hostname','127.0.0.1','--port',target==='web'?'3410':'3411'])];require('next/dist/bin/next');
