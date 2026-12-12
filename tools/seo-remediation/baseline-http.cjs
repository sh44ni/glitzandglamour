const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {run}=require('./environment.cjs');
(async()=>{
 const results=[];const base='http://127.0.0.1:3210';
 for(const url of ['/','/services/nails','/special-events/weddings-bridal','/book','/special-events/fixture-active-event','/special-events/fixture-inactive-event','/special-events/this-route-does-not-exist-code-audit','/services/biab','/special-events/bridal-makeup','/sitemap.xml']){
  const r=await fetch(base+url,{redirect:'manual'});const body=await r.text();results.push({path:url,status:r.status,location:r.headers.get('location'),refresh:/http-equiv="refresh"/.test(body),robots:[...body.matchAll(/<meta[^>]*name="robots"[^>]*>/g)].map(m=>m[0]),canonical:body.match(/<link rel="canonical" href="([^"]+)"/)?.[1],sitemapCount:url==='/sitemap.xml'?(body.match(/<loc>/g)||[]).length:null});
 }
 assert.equal(results.find(r=>r.path==='/special-events/this-route-does-not-exist-code-audit').status,200);assert.equal(results.find(r=>r.path==='/services/biab').status,307);
 fs.writeFileSync(path.join(run,'baseline-http.json'),JSON.stringify(results,null,2));console.log('Baseline defects reproduced, canonical and fixture routes recorded');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
