const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {artifacts}=require('./environment.cjs');
async function main(){
 const web='http://127.0.0.1:3410',admin='http://localhost:3411',api='http://127.0.0.1:3411';
 const login=await fetch(admin+'/api/admin/auth/login',{method:'POST',headers:{origin:admin,'content-type':'application/json'},body:JSON.stringify({email:'imzeeshankhann@gmail.com',password:'Cedar lantern! 77 violet harbor'})});assert.equal(login.status,200);const session=await login.json();const cookies=login.headers.getSetCookie();assert(cookies.length);assert(cookies.every(c=>!/;\s*domain=/i.test(c)));assert(cookies.some(c=>/HttpOnly/i.test(c)));const cookie=cookies.map(c=>c.split(';')[0]).join('; ');
 for(const route of ['/api/admin/bookings','/api/admin/auth/me','/api/noremail','/api/site-data','/api/cron/sync-reviews'])assert.equal((await fetch(web+route,{headers:{cookie}})).status,404,route);
 for(const route of ['/api/admin/bookings','/api/admin/auth/me','/admin/activity'])assert.equal((await fetch(api+route,{headers:{cookie,'x-forwarded-host':'localhost:3411'},redirect:'manual'})).status,404,route);
 assert.equal((await fetch(admin+'/api/admin/bookings',{headers:{cookie:'admin_token=legacy-fixture'}})).status,401);
 assert.equal((await fetch(admin+'/api/admin/bookings',{method:'PATCH',headers:{cookie,origin:web,'x-csrf-token':session.csrfToken,'content-type':'application/json'},body:'{}'})).status,403);
 assert.equal((await fetch(admin+'/api/admin/bookings',{method:'PATCH',headers:{cookie,origin:admin,'content-type':'application/json'},body:'{}'})).status,403);
 assert.equal((await fetch(api+'/api/services')).status,401);
 assert.equal((await fetch(web+'/api/services')).status,200);
 const redirect=await fetch(web+'/admin/activity',{redirect:'manual'});assert.equal(redirect.status,307);assert.equal(redirect.headers.get('location'),admin+'/admin/activity');
 for(const route of ['/admin/setup','/admin/login','/admin/forgot-password']){const r=await fetch(admin+route);assert.equal(r.status,200);assert((r.headers.get('x-robots-tag')||'').includes('noindex'));}
 const mailbox=await fetch('http://localhost:3412');assert.equal(mailbox.status,200);assert((await mailbox.text()).includes('No messages are sent to real inboxes'));assert.equal((await fetch('http://127.0.0.1:3412')).status,403);
 const browser=JSON.parse(fs.readFileSync(path.join(artifacts,'p5-browser.json')));assert(browser.twoIndependentBrowserConflict);
 const result={gate:'G6',scope:'LOCAL',result:'PASS',at:new Date().toISOString(),hostOnlyCookie:true,publicStaffApiDeniedEvenWithCopiedCookie:true,forwardedHostSpoofRejected:true,legacyCookieRejected:true,csrfAndOriginEnforced:true,publicServicesForwarded:true,allSetupAndRecoveryPages:true,independentStudioAndDeveloperBrowserSessions:true,loopbackMailboxOnly:true,deferred:['DNS and TLS','Production bootstrap and independently controlled real inbox receipt','Nginx and runtime-role deployment']};fs.writeFileSync(path.join(artifacts,'g6.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().catch(error=>{console.error(error);process.exitCode=1;});
