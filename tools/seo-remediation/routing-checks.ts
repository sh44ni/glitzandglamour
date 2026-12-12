import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import nextConfig from '../../next.config';
import { completeAliasRedirects } from '../../src/lib/seo/aliasRedirects';
const base=process.argv[2]||'http://127.0.0.1:3211';
const fault=process.argv[3]||'http://127.0.0.1:3212';
async function main(){
 const inventory=JSON.parse(fs.readFileSync('artifacts/seo-remediation/2026-12-01/url-inventory.json','utf8'));
 const results:unknown[]=[];
 const agents=['Mozilla/5.0','Googlebot/2.1 (+http://www.google.com/bot.html)'];
 for(const agent of agents){
  for(const route of ['/special-events/missing-g1-a','/special-events/missing-g1-b','/special-events/missing-g1-c','/services/missing-g1','/blogs/missing-g1','/service-areas/missing-g1','/missing-g1','/special-events/fixture-inactive-event']){
   const r=await fetch(base+route,{headers:{'user-agent':agent}});assert.equal(r.status,404,route);results.push({route,agent,status:r.status});
  }
  const r=await fetch(base+'/special-events/fixture-active-event',{headers:{'user-agent':agent}});assert.equal(r.status,200);results.push({route:'fixture-active-event',agent,status:r.status});
  const error=await fetch(fault+'/special-events/fixture-never-cached-db-failure',{headers:{'user-agent':agent}});const html=await error.text();assert.equal(error.status,500);assert(!/<meta[^>]+name="robots"[^>]+noindex/.test(html));results.push({route:'uncached event lookup failure',agent,status:error.status});
 }
 const redirects=await nextConfig.redirects!();
 for(const a of inventory.allDeclaredAliases)for(const agent of agents){
  const r=await fetch(base+a.source,{redirect:'manual',headers:{'user-agent':agent}});assert([301,308].includes(r.status),a.source+' '+r.status);assert.equal(new URL(r.headers.get('location')!,base).pathname,a.destination);
  const end=await fetch(base+a.destination,{headers:{'user-agent':agent}});assert.equal(end.status,200,a.destination);results.push({...a,agent,status:r.status,targetStatus:end.status});
 }
 for(const u of inventory.canonical){const route=new URL(u).pathname;const r=await fetch(base+route);const html=await r.text();assert.equal(r.status,200,route);assert(!/<meta[^>]*name="robots"[^>]*noindex/.test(html),route);assert(html.includes('rel="canonical"'),route);}
 for(const a of inventory.consolidationRedirects){const r=await fetch(base+a.source,{redirect:'manual'});assert([301,308].includes(r.status));assert.equal(new URL(r.headers.get('location')!,base).pathname,a.destination);}
 const query=await fetch(base+'/services/biab?utm_source=fixture',{redirect:'manual'});assert(new URL(query.headers.get('location')!,base).searchParams.get('utm_source')==='fixture');
 const apex=redirects.filter(r=>r.has);assert.equal(apex.length,2);assert(apex.some(r=>r.source.includes('api/auth')));
 const withHost=(route:string)=>new Promise<{status:number;location?:string}>((resolve,reject)=>{const u=new URL(base);http.get({hostname:u.hostname,port:u.port,path:route,headers:{Host:'glitzandglamours.com'}},r=>{r.resume();resolve({status:r.statusCode!,location:r.headers.location});}).on('error',reject);});
 const host=await withHost('/');assert([301,308].includes(host.status));assert.equal(new URL(host.location!).origin,'https://www.glitzandglamours.com');
 const auth=await withHost('/api/auth/providers');assert.equal(auth.status,200);
 assert.throws(()=>completeAliasRedirects([{source:'/services/gelx',destination:'/services/manicure',permanent:true}]),/shadows/);
 assert.throws(()=>completeAliasRedirects([{source:'/fixture-loop-a',destination:'/fixture-loop-b',permanent:true},{source:'/fixture-loop-b',destination:'/fixture-loop-a',permanent:true}]),/loop/);
 assert.throws(()=>completeAliasRedirects([{source:'/fixture-x',destination:'/fixture-y',permanent:true},{source:'/fixture-x',destination:'/fixture-z',permanent:true}]),/Conflicting/);
 assert.throws(()=>completeAliasRedirects([{source:'/fixture-x',destination:'https://example.invalid',permanent:true}]),/outside/);
 fs.writeFileSync('artifacts/seo-remediation/2026-12-01/routing-results.json',JSON.stringify({canonicalPages:inventory.canonical.length,aliases:inventory.allDeclaredAliases.length,controls:results},null,2));
 fs.writeFileSync('artifacts/seo-remediation/2026-12-01/alias-results.json',JSON.stringify(redirects,null,2));console.log('Routing checks passed:',results.length,'cases; all canonical pages and preserved consolidations passed');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
