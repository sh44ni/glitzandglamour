const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {artifacts,repo}=require('./environment.cjs');
async function main(){
 for(const target of ['web','core'])assert(fs.readFileSync(path.join(repo,'apps',target,'.next/BUILD_ID'),'utf8').trim(),'Independent '+target+' production build');
 const origin=process.env.CRM_API_ORIGIN,headers={'x-gg-origin':process.env.CRM_ORIGIN_SECRET};
 const unauthorized=await fetch(origin+'/api/site-data?resource=services');assert.equal(unauthorized.status,401);
 const services=await fetch(origin+'/api/site-data?resource=services',{headers});assert.equal(services.status,200);const rows=await services.json();assert(rows.some(r=>r.id==='crm-fixture-service'));assert(rows.every(r=>r.isActive));
 const bad=await fetch(origin+'/api/site-data?resource=adminUsers',{headers});assert.equal(bad.status,400);
 const review=await fetch(origin+'/api/site-data?resource=reviews',{headers});const reviews=await review.json();assert(!JSON.stringify(reviews).includes('passwordHash'));
 const website=await fetch('http://127.0.0.1:3410/');assert.equal(website.status,200);
 for(const method of ['GET','POST','PATCH','DELETE']){const r=await fetch('http://127.0.0.1:3410/api/admin/customers',{method,headers:{cookie:'admin_session=forged'}});assert.equal(r.status,404);}
 const publicServices=await fetch('http://127.0.0.1:3410/api/services');assert.equal(publicServices.status,200);
 const boundary=JSON.parse(fs.readFileSync(path.join(artifacts,'web-boundary.json')));assert.equal(boundary.databaseOrProviderDependency,false);
 const result={gate:'G1',scope:'LOCAL',result:'PASS',at:new Date().toISOString(),independentProductionBuilds:['web','core'],websiteDbSecretsRemovedByRunner:true,backendAuthentication:true,publicStaffApiDenied:true,sharedDatabase:'synthetic local fixture',notifications:'sink only',deferred:['Vercel deployment and production connectivity']};fs.writeFileSync(path.join(artifacts,'g1.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().then(()=>process.exit(0),e=>{console.error(e.message);process.exit(1);});
