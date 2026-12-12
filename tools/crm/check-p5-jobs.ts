import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {NextRequest} from 'next/server';
import {prisma} from '../../src/lib/prisma';
import {localCrm,crmConfig} from '../../src/lib/crm/config';
import {adminAuth} from '../../src/lib/crm/auth';
import {POST as sendCampaign} from '../../src/app/api/admin/campaigns/send/route';
import {drainJobs,runOneJob} from '../../src/lib/crm/worker';
import {enqueue,seal} from '../../src/lib/crm/outbox';
async function main(){
 assert(localCrm());await prisma.crmRateLimit.deleteMany();const login=await adminAuth(new Request(crmConfig().adminOrigin+'/api/admin/auth/login',{method:'POST',headers:{origin:crmConfig().adminOrigin,'content-type':'application/json'},body:JSON.stringify({email:'imzeeshankhann@gmail.com',password:'Cedar lantern! 77 violet harbor'})}));assert.equal(login.status,200);const user=await login.json(),cookie=login.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
 const campaign=await prisma.smsCampaign.create({data:{name:'Local queue fixture '+randomUUID(),message:'Synthetic notification fixture only',totalRecipients:1,recipients:{create:[{phone:'+15555550142',name:'Local fixture recipient'}]}}});
 const response=await sendCampaign(new NextRequest(crmConfig().adminOrigin+'/api/admin/campaigns/send',{method:'POST',headers:{origin:crmConfig().adminOrigin,cookie,'content-type':'application/json','x-csrf-token':user.csrfToken,'x-crm-versions':JSON.stringify({['SmsCampaign:'+campaign.id]:campaign.version})},body:JSON.stringify({campaignId:campaign.id})}));assert.equal(response.status,202,await response.clone().text());const data=await response.json();let job=await prisma.outboxJob.findUniqueOrThrow({where:{id:data.jobId}});assert.equal(job.state,'PENDING');assert.equal((job.actor as {id:string}).id,user.user.id);assert(!fs.existsSync(process.env.CRM_LOCAL_SINK_DIR+'/'+job.id+'.json'));
 await drainJobs(100);job=await prisma.outboxJob.findUniqueOrThrow({where:{id:job.id}});assert.equal(job.state,'ACCEPTED');const delivered=await prisma.smsCampaign.findUniqueOrThrow({where:{id:campaign.id},include:{recipients:true}});assert.equal(delivered.sentCount,1);assert.equal(delivered.recipients[0].status,'sent');assert.equal(job.payloadEncrypted,'');
 const expired=await enqueue('EMAIL',{to:'local@example.invalid',subject:'Expired fixture',html:'No send'},{dedupeKey:randomUUID(),expiresAt:new Date(Date.now()-1000)});await drainJobs();assert.equal((await prisma.outboxJob.findUniqueOrThrow({where:{id:expired.id}})).state,'EXPIRED');assert(!fs.existsSync(process.env.CRM_LOCAL_SINK_DIR+'/'+expired.id+'.json'));
 const uncertain=await prisma.outboxJob.create({data:{kind:'EMAIL',dedupeKey:randomUUID(),payloadEncrypted:seal({to:'local@example.invalid'}),state:'PROCESSING',leaseUntil:new Date(Date.now()-1000),leaseOwner:'lost-worker',actor:{type:'SYSTEM_JOB'},requestId:randomUUID()}});await runOneJob();assert.equal((await prisma.outboxJob.findUniqueOrThrow({where:{id:uncertain.id}})).state,'UNKNOWN');assert(!fs.existsSync(process.env.CRM_LOCAL_SINK_DIR+'/'+uncertain.id+'.json'));
 const race=await enqueue('EMAIL',{to:'local@example.invalid',subject:'Worker lease fixture',html:'One delivery only'},{dedupeKey:randomUUID()});await Promise.all([runOneJob(),runOneJob()]);assert.equal((await prisma.outboxJob.findUniqueOrThrow({where:{id:race.id}})).state,'DELIVERED');assert(fs.existsSync(process.env.CRM_LOCAL_SINK_DIR+'/'+race.id+'.json'));assert.equal(await prisma.activityEvent.count({where:{entityId:race.id,action:'notification.delivered'}}),1);
 const result={scope:'LOCAL',result:'PASS',at:new Date().toISOString(),httpQueuesBeforeSend:true,initiatorPreserved:true,campaignWorkerUpdatesCounts:true,expiredJobNotSent:true,ambiguousLeaseNotResent:true,twoWorkersSingleDelivery:true,realExternalSends:0};fs.writeFileSync('artifacts/crm-local/p5-jobs.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
