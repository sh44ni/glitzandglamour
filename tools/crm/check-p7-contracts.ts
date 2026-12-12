import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Prisma} from '@prisma/client';
import {prisma} from '../../src/lib/prisma';
import {localCrm} from '../../src/lib/crm/config';
import {assertWebsiteBackend} from '../../src/lib/siteBoundary';
import {signRevalidation,validateRevalidation} from '../../src/lib/crm/revalidation';
import {siteGateway} from '../../src/lib/siteGateway';
async function main(){
 assert(localCrm());const models=JSON.parse(fs.readFileSync('packages/contracts/audited-models.json','utf8')) as {name:string;table:string}[];
 const versioned=Prisma.dmmf.datamodel.models.filter(m=>m.fields.some(f=>f.name==='version')).map(m=>m.name).sort();assert.deepEqual(models.map(m=>m.name).sort(),versioned);
 const triggers=await prisma.$queryRawUnsafe<{table:string;name:string}[]>('SELECT event_object_table AS "table",trigger_name AS name FROM information_schema.triggers');for(const m of models)for(const name of ['crm_audit','crm_version'])assert(triggers.some(t=>t.table===m.table&&t.name===name),m.name+' '+name);
 const redacted=await prisma.$queryRawUnsafe<{value:Record<string,string>}[]>(`SELECT crm_redact('{"content":"private conversation","diff":{"medication":"private"},"notes":"private note","password":"private","status":"PENDING"}'::jsonb) AS value`);assert.equal(redacted[0].value.content,'[restricted]');assert.equal(redacted[0].value.diff,'[restricted]');assert.equal(redacted[0].value.notes,'[restricted]');assert.equal(redacted[0].value.password,'[restricted]');assert.equal(redacted[0].value.status,'PENDING');
 const oldEnv=process.env.VERCEL_ENV;process.env.VERCEL_ENV='preview';assert.throws(()=>assertWebsiteBackend('https://api.glitzandglamours.com'));process.env.CRM_PREVIEW_ISOLATED='1';process.env.CRM_PREVIEW_API_HOST_ALLOWLIST='127.0.0.1:3411,api.glitzandglamours.com';assert.doesNotThrow(()=>assertWebsiteBackend('http://127.0.0.1:3411'));assert.throws(()=>assertWebsiteBackend('https://api.glitzandglamours.com'));assert.throws(()=>assertWebsiteBackend('https://unknown.invalid'));if(oldEnv)process.env.VERCEL_ENV=oldEnv;else delete process.env.VERCEL_ENV;
 const body='{"tags":["published-data"]}',time=String(Date.now()),secret=process.env.CRM_REVALIDATE_SECRET!,signature=signRevalidation(body,time,secret);assert(validateRevalidation(body,time,signature,secret));assert(!validateRevalidation(body+' ',time,signature,secret));assert(!validateRevalidation(body,time,signature,secret,Date.now()+360000));
 const stream=new ReadableStream({start(c){c.enqueue(new Uint8Array(600000));c.enqueue(new Uint8Array(600000));c.close();}});assert.equal((await siteGateway(new Request('http://127.0.0.1:3410/api/chat',{method:'POST',body:stream,duplex:'half'} as RequestInit))).status,413);
 assert(!JSON.stringify(JSON.parse(fs.readFileSync('vercel.json','utf8'))).includes('crons'));assert(!fs.readFileSync('src/app/api/cron/sync-reviews/route.ts','utf8').includes('isLocalhost'));
 const result={scope:'LOCAL',result:'PASS',at:new Date().toISOString(),versionedModels:versioned.length,allDatabaseAuditAndVersionTriggers:true,previewProductionHostsRejected:true,revalidationTamperAndExpiryRejected:true,chunkedGatewayBodyBounded:true,vercelCronRemoved:true,localhostCronBypassRemoved:true};fs.writeFileSync('artifacts/crm-local/p7-contracts.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
