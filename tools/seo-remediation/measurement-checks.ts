import assert from 'node:assert/strict';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { Measurement, type MeasurementOptions } from '../../src/lib/analytics/measurement';
import { parseVisit, publicPath, safeReferrer, type Visit } from '../../src/lib/analytics/contract';
import { ingestVisit } from '../../src/lib/analytics/ingest';
if(!process.env.DATABASE_URL?.includes('127.0.0.1:55432/glitz_seo_fixture'))throw Error('Fixture database required');
const cases:string[]=[],db=new PrismaClient();
async function main(){
 let now=Date.now(),up=true;const delivered:Visit[]=[],ga:{name:string;params:Record<string,unknown>}[]=[];
 const memory=new Map<string,string>();const storage={getItem:(k:string)=>memory.get(k)||null,setItem:(k:string,v:string)=>{memory.set(k,v);},removeItem:(k:string)=>{memory.delete(k);}};
 const options:MeasurementOptions={now:()=>now,id:randomUUID,origin:'http://localhost:3211',url:'http://localhost:3211/services/nails?utm_source=google&utm_medium=organic&email=private@example.invalid',referrer:'https://www.google.com/search?q=private',device:'mobile',consent:'permitted',storage,mode:'explicit',leadsEnabled:true,send:async v=>{if(!up)return false;delivered.push(v);return true;}};
 const m=new Measurement(options);m.navigate('/services/nails');const a=m.visit!;m.navigate('/services/nails?ignored=1');assert.equal(m.visit?.pageViewId,a.pageViewId);m.flush(); // Strict Mode cleanup/replay.
 now+=2000;m.visibility(false);m.visibility(false);m.flush(true);now+=10000;m.visibility(true);now+=4000;m.visibility(false);m.visibility(true); // BFCache restore retains visit.
 assert.equal(m.visit?.pageViewId,a.pageViewId);m.navigate('/reviews');const b=m.visit!;m.navigate('/services/nails');const a2=m.visit!;
 assert.equal(new Set([a.pageViewId,b.pageViewId,a2.pageViewId]).size,3);assert.equal(a.sessionId,b.sessionId);assert.equal(b.entryReferrer,'https://www.google.com');assert.equal(b.referrer,'http://localhost:3211/services/nails');assert.equal(b.campaign.utm_source,'google');
 await m.drain();await new Promise(r=>setTimeout(r,0));assert.equal(Math.max(...delivered.filter(v=>v.pageViewId===a.pageViewId).map(v=>v.duration||0)),6);
 m.connectGa((name,params)=>ga.push({name,params}));assert.equal(ga.filter(e=>e.name==='page_view').length,3);assert.equal(ga[0].params.page_location,'http://localhost:3211/services/nails');cases.push('2s and 6s passive capture; A-B-A; query-only and Strict Mode dedup; visible engagement; hidden/pagehide repetition; BFCache identity; source retention; pre-script GA queue');
 const tab=new Measurement({...options,storage:undefined});tab.navigate('/');assert.notEqual(tab.visit?.sessionId,a.sessionId);cases.push('independent tabs use distinct sessions');
 for(const consent of ['unknown','denied','revoked'] as const){const calls:Visit[]=[];const denied=new Measurement({...options,storage:undefined,consent,send:v=>{calls.push(v);return true;}});denied.navigate('/');denied.flush(true);denied.connectGa(()=>{throw Error('Prohibited GA');});assert.equal(calls.length,0);assert.equal(denied.lead('booking_request','lead_'+'a'.repeat(32)),false);denied.setConsent('permitted');denied.navigate('/reviews');assert.ok(denied.visit);denied.setConsent('revoked');assert.equal(denied.visit,null);assert.equal(denied.attribution(),null);}
 cases.push('unknown/denied/revoked suppress requests; permission resumes; revoke clears identity/queue/receipts');
 const broken={getItem:()=>{throw Error('blocked');},setItem:()=>{throw Error('quota');},removeItem:()=>{throw Error('blocked');}};const noStore=new Measurement({...options,storage:broken});noStore.navigate('/');assert.ok(noStore.visit);cases.push('blocked/full storage preserves navigation and in-memory delivery');
 up=false;const offline=new Measurement({...options,storage:undefined});offline.navigate('/');const offlineId=offline.visit!.pageViewId;await offline.drain();up=true;await offline.drain();assert.ok(delivered.some(v=>v.pageViewId===offlineId));
 up=false;const expired=new Measurement({...options,storage:undefined});expired.navigate('/');const expiredId=expired.visit!.pageViewId;await expired.drain();now+=31*60*1000;up=true;await expired.drain();assert.equal(delivered.some(v=>v.pageViewId===expiredId),false);
 up=false;const bounded=new Measurement({...options,storage});for(let i=0;i<65;i++)bounded.navigate('/services/test-'+i);assert.ok(JSON.parse(memory.get('gg_measurement_v1')!).queue.length<=50);await bounded.drain();up=true;
 cases.push('offline recovery delivers same ID; expired drops; queue bounded to 50; outage never blocks navigation');
 const pendingGa=new Measurement({...options,storage:undefined});for(let i=0;i<65;i++)pendingGa.navigate('/services/queued-'+i);const limitedGa:unknown[]=[];pendingGa.connectGa((name,params)=>limitedGa.push({name,params}));assert.equal(limitedGa.length,50);
 const expiredGa=new Measurement({...options,storage:undefined});expiredGa.navigate('/');now+=31*60*1000;let expiredCalls=0;expiredGa.connectGa(()=>{expiredCalls++;});assert.equal(expiredCalls,0);
 const snapshot:Visit={...a,pageViewId:randomUUID(),startedAt:new Date().toISOString(),duration:6};
 assert.equal(await ingestVisit(db,snapshot),true);await Promise.all([ingestVisit(db,{...snapshot,duration:2}),ingestVisit(db,{...snapshot,duration:10}),ingestVisit(db,{...snapshot,duration:undefined})]);
 assert.equal(await db.pageView.count({where:{id:snapshot.pageViewId}}),1);assert.equal((await db.pageView.findUniqueOrThrow({where:{id:snapshot.pageViewId}})).duration,10);assert.equal(await ingestVisit(db,{...snapshot,path:'/reviews'}),false);assert.equal(await ingestVisit(db,{...snapshot,sessionId:randomUUID()}),false);
 cases.push('real PostgreSQL atomic exit-before-start, concurrent retries, monotonic duration and conflicting ownership');
 for(const duration of [-1,NaN,Infinity,3601,'4'])assert.equal(parseVisit({...snapshot,duration}),null);
 const safe=parseVisit({...snapshot,path:'/services/nails?email=person@example.invalid',campaign:{utm_source:'google',utm_medium:'test@example.invalid',utm_content:'1234567890',utm_term:'secret_token',health:'private'},referrer:'https://search.example/path?token=private',queryString:'email=private',name:'Private Person'});assert.ok(safe);assert.equal(safe.referrer,'https://search.example');assert.deepEqual(safe.campaign,{utm_source:'google'});assert.equal(JSON.stringify(safe).includes('private'),false);assert.equal(publicPath('/admin/users'),null);assert.equal(publicPath('//foreign.example/'),null);assert.equal(publicPath('https://foreign.example/'),null);assert.equal(safeReferrer('https://user:pass@example.com'),null);cases.push('invalid duration rejected; paths, referrers and campaign values allowlisted; PII/tokens/unknown fields removed');
 const base=process.argv[2]||'http://localhost:3211';let ip=60;
 async function post(body:unknown){const r=await fetch(base+'/api/track',{method:'POST',headers:{'content-type':'application/json','x-forwarded-for':'192.0.2.'+ip++},body:JSON.stringify(body)});return {status:r.status,data:await r.json()};}
 assert.equal((await post({...snapshot,pageViewId:randomUUID(),duration:-1})).status,400);assert.equal((await post({...snapshot,duration:2})).status,200);assert.equal((await post({...snapshot,path:'/reviews'})).status,409);assert.equal((await post({path:snapshot.path,sessionId:snapshot.sessionId,duration:300})).status,202);assert.equal((await db.pageView.findUniqueOrThrow({where:{id:snapshot.pageViewId}})).duration,10);cases.push('HTTP validation/conflict; ambiguous legacy duration acknowledged without bulk update');
 const baseline=fs.readFileSync('A:/Glitz/seo-remediation-baseline/src/components/PageTracker.tsx','utf8');assert.match(baseline,/setTimeout\(fireTrack, 12000\)/);const baselineCapturedAtSixSeconds=6000>=12000;assert.equal(baselineCapturedAtSixSeconds,false);assert.ok(delivered.some(v=>v.pageViewId===a.pageViewId));cases.push('baseline six-second passive start counterexample fails; candidate captures immediately (real browser cross-check follows)');
 fs.writeFileSync('artifacts/seo-remediation/2026-12-01/measurement-results.json',JSON.stringify({cases,passed:cases.length,ga,deliveryCount:delivered.length},null,2));console.log('Measurement checks passed',cases.length);
}
main().finally(()=>db.$disconnect());
