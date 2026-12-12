const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {artifacts}=require('./environment.cjs');
const {PrismaClient}=require('@prisma/client');
function guard(url){const u=new URL(url);assert.equal(u.hostname,'127.0.0.1');assert.equal(u.port,'55433');assert(/^\/glitz_crm_(fixture|restore)$/.test(u.pathname));}
async function main(){guard(process.env.DATABASE_URL);const db=new PrismaClient();
 await db.service.upsert({where:{id:'crm-fixture-service'},update:{},create:{id:'crm-fixture-service',name:'Local manicure fixture',category:'nails',priceLabel:'From $45',priceFrom:45,slug:'crm-fixture-manicure',durationMins:60}});
 await db.booking.upsert({where:{id:'crm-fixture-booking'},update:{},create:{id:'crm-fixture-booking',serviceId:'crm-fixture-service',guestName:'Local fixture only',preferredDate:'2099-01-15',preferredTime:'10:00 AM',inspoImageUrls:[],bookingChannel:'FIXTURE'}});
 await db.adminUser.upsert({where:{email:'legacy@example.invalid'},update:{},create:{email:'legacy@example.invalid',name:'Legacy fixture',passwordHash:'disabled-local-fixture'}});
 const count=await db.booking.count();await db.$disconnect();
 const docker=args=>cp.execFileSync('docker',['exec','glitz-crm-local-db',...args],{encoding:'utf8'});
 docker(['pg_dump','-U','glitz_crm','-d','glitz_crm_fixture','-Fc','-f','/tmp/crm-p0.dump']);
 const exists=docker(['psql','-U','glitz_crm','-d','postgres','-tAc',"SELECT 1 FROM pg_database WHERE datname='glitz_crm_restore'"]).trim();
 if(!exists)docker(['createdb','-U','glitz_crm','glitz_crm_restore']);
 docker(['pg_restore','-U','glitz_crm','-d','glitz_crm_restore','--clean','--if-exists','/tmp/crm-p0.dump']);
 const restored=new PrismaClient({datasources:{db:{url:process.env.DATABASE_URL.replace('/glitz_crm_fixture','/glitz_crm_restore')}}});assert.equal(await restored.booking.count(),count);assert(await restored.booking.findUnique({where:{id:'crm-fixture-booking'}}));await restored.$disconnect();
 const inventory=JSON.parse(fs.readFileSync(path.join(artifacts,'inventory.json')));assert(inventory.routes.length>=105);assert.equal(inventory.routes.filter(r=>r.owner==='CRM').length,48);assert(inventory.routes.every(r=>r.methods.length&&r.owner&&r.ingress));
 const result={gate:'G0',scope:'LOCAL',result:'PASS',at:new Date().toISOString(),routeFiles:inventory.routes.length,adminRouteFiles:48,backupRestore:'synthetic fixture restored and verified',productionAccess:false,externalEmail:false,dnsChanges:false,deferred:['Production restore rehearsal','Current DNS/certificate revalidation before rollout']};
 fs.writeFileSync(path.join(artifacts,'g0.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().then(()=>process.exit(0),e=>{console.error(e.message);process.exit(1);});
