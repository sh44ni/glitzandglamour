import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {prisma} from '../../src/lib/prisma';
import {localCrm,digest} from '../../src/lib/crm/config';
import {queueSecurityCode,SECURITY_FROM} from '../../src/lib/crm/securityEmail';
import {drainJobs} from '../../src/lib/crm/worker';
import {seal,unseal} from '../../src/lib/crm/outbox';
async function main(){
 assert(localCrm());const admin=await prisma.adminUser.findUniqueOrThrow({where:{email:'jojanylavalle@icloud.com'}});const marker=randomUUID(),code='59361728';
 const challenge=await prisma.adminAuthChallenge.create({data:{adminId:admin.id,purpose:'SETUP',codeHash:digest(code),flowHash:digest(marker),expiresAt:new Date(Date.now()+600_000)}});
 const delivery=await queueSecurityCode(admin,'SETUP',challenge.id,code,challenge.expiresAt);const repeat=await queueSecurityCode(admin,'SETUP',challenge.id,code,challenge.expiresAt);assert.equal(delivery.id,repeat.id);
 const queued=await prisma.outboxJob.findUniqueOrThrow({where:{id:delivery.jobId!}});assert(!queued.payloadEncrypted.includes(code));assert.equal(unseal<{value:string}>(seal({value:marker})).value,marker);assert.throws(()=>unseal(seal({value:marker}).slice(0,-6)+'broken'));
 await drainJobs();const sent=await prisma.notificationDelivery.findUniqueOrThrow({where:{id:delivery.id}});assert.equal(sent.state,'DELIVERED');assert.equal(sent.sender,SECURITY_FROM);
 const mailbox=JSON.parse(fs.readFileSync(process.env.CRM_LOCAL_SINK_DIR+'/'+delivery.jobId+'.json','utf8'));assert.equal(mailbox.to,admin.email);assert.equal(mailbox.from,SECURITY_FROM);assert(mailbox.text.includes(code));assert(!mailbox.subject.includes(code));assert.equal((await prisma.outboxJob.findUniqueOrThrow({where:{id:delivery.jobId!}})).payloadEncrypted,'');
 const stale=await prisma.adminAuthChallenge.create({data:{adminId:admin.id,purpose:'RESET',codeHash:digest(code),flowHash:digest(marker),expiresAt:new Date(Date.now()+600_000),supersededAt:new Date()}});const cancelled=await queueSecurityCode(admin,'RESET',stale.id,code,stale.expiresAt);await drainJobs();assert.equal((await prisma.notificationDelivery.findUniqueOrThrow({where:{id:cancelled.id}})).state,'CANCELLED');
 const failure=await prisma.adminAuthChallenge.create({data:{adminId:admin.id,purpose:'RESET',codeHash:digest(code),flowHash:digest(marker),expiresAt:new Date(Date.now()+600_000)}});const failed=await queueSecurityCode(admin,'RESET',failure.id,code,failure.expiresAt);await drainJobs(10,{transport:async()=>({state:'FAILED',errorCode:'domain_not_verified'})});assert.equal((await prisma.notificationDelivery.findUniqueOrThrow({where:{id:failed.id}})).state,'FAILED');assert.equal((await prisma.adminUser.findUniqueOrThrow({where:{id:admin.id}})).status,'PENDING_SETUP');
 assert.equal(await prisma.activityEvent.count({where:{summary:{contains:code}}}),0);
 const count=await prisma.outboxJob.count();await assert.rejects(prisma.$transaction(async()=>{await queueSecurityCode(admin,'SETUP',randomUUID(),code,new Date(Date.now()+600_000));throw new Error('Fixture rollback');}));assert.equal(await prisma.outboxJob.count(),count);
 const result={gate:'G3',scope:'LOCAL',result:'PASS',at:new Date().toISOString(),senderOverride:true,localMailboxDelivery:true,encryptedQueuedCodes:true,codeAbsentFromSubjectAndActivity:true,staleChallengeCancelled:true,providerFailureDoesNotActivate:true,atomicJobRollback:true,deferred:['Pingram sender-domain verification','Real Gmail and iCloud delivery and message-header checks']};fs.writeFileSync('artifacts/crm-local/g3.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
