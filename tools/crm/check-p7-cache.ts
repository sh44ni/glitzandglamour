import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {prisma} from '../../src/lib/prisma';
import {crmConfig,localCrm} from '../../src/lib/crm/config';
import {executeCommand} from '../../src/lib/crm/commands';
import {readActivity} from '../../src/lib/crm/activityRead';
async function main(){
 assert(localCrm());const cfg=crmConfig(),slug='local-cache-'+randomUUID(),title='Local cache version one '+slug;
 const post=await prisma.blogPost.create({data:{slug,title,content:'<p>Synthetic cache test only.</p>',published:true}});
 try{
  const first=await fetch(cfg.webOrigin+'/blogs/'+slug);assert.equal(first.status,200);assert((await first.text()).includes(title));
  const login=await fetch(cfg.adminOrigin+'/api/admin/auth/login',{method:'POST',headers:{origin:cfg.adminOrigin,'content-type':'application/json'},body:JSON.stringify({email:'imzeeshankhann@gmail.com',password:'Cedar lantern! 77 violet harbor'})});assert.equal(login.status,200);const identity=await login.json(),cookie=login.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
  const updatedTitle='Local cache version two '+slug;const saved=await fetch(cfg.adminOrigin+'/api/admin/blogs/'+post.id,{method:'PUT',headers:{cookie,origin:cfg.adminOrigin,'x-csrf-token':identity.csrfToken,'x-crm-versions':JSON.stringify({['BlogPost:'+post.id]:post.version}),'content-type':'application/json'},body:JSON.stringify({slug,title:updatedTitle,content:post.content,published:true})});assert.equal(saved.status,200,await saved.clone().text());
  assert(await prisma.outboxJob.count({where:{kind:'REVALIDATE',requestId:saved.headers.get('x-request-id')!}}));
  const refresh=await executeCommand('REVALIDATE',{},'cache-fixture-'+slug,async()=>{});assert.equal(refresh.state,'DELIVERED');
  const second=await fetch(cfg.webOrigin+'/blogs/'+slug);assert.equal(second.status,200);assert((await second.text()).includes(updatedTitle),'Signed invalidation must refresh rendered published content');
 }finally{await prisma.blogPost.delete({where:{id:post.id}});await executeCommand('REVALIDATE',{},'cache-cleanup-'+slug,async()=>{});}
 // Colliding timestamps must paginate consistently across both immutable ledgers.
 const requestId='pagination-'+randomUUID(),stamp=new Date();await prisma.activityEvent.createMany({data:Array.from({length:137},(_,i)=>({actorType:'SYSTEM_JOB',action:requestId,requestId,outcome:'SUCCESS',summary:'Synthetic pagination fixture '+i,occurredAt:stamp}))});
 let cursor:string|null=null;const ids:string[]=[];do{const q=new URLSearchParams({action:requestId});if(cursor)q.set('cursor',cursor);const page=await readActivity(q,50);ids.push(...page.events.map(e=>e.id));cursor=page.nextCursor;}while(cursor);assert.equal(ids.length,137);assert.equal(new Set(ids).size,137);
 const precision=await prisma.$queryRawUnsafe<{datetime_precision:number}[]>(`SELECT datetime_precision FROM information_schema.columns WHERE table_name IN ('crm_audit_events','crm_activity_events') AND column_name='occurredAt'`);assert(precision.every(p=>p.datetime_precision===3));
 const result={scope:'LOCAL',result:'PASS',at:new Date().toISOString(),cmsChangeQueuesInvalidationAtomically:true,signedInvalidationRefreshesRenderedPage:true,activityPaginationNoDuplicateOrMissingRows:137,javascriptAndDatabaseTimestampPrecisionMatch:true};fs.writeFileSync('artifacts/crm-local/p7-cache.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
