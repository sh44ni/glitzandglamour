import {randomUUID} from 'node:crypto';
import {prisma} from '../prisma';
import {basePrisma} from './database';
import {unseal} from './outbox';
import {operationContext,type CrmActor} from './context';
import {activity} from './events';
import {securityTransport,type SecurityEmail,type DeliveryResult} from './securityEmail';
import {businessTransport} from './notificationQueue';
import {executeCommand} from './commands';
export type JobTransport=(payload:SecurityEmail,id:string)=>Promise<DeliveryResult>;
export async function runOneJob(options:{transport?:JobTransport}={}){
  const owner=randomUUID();
  // Expired leases are ambiguous, not automatic permission to send a duplicate.
  await prisma.$transaction(async tx=>{
    const expired=await tx.$queryRaw<{id:string;kind:string;requestId:string}[]>`UPDATE crm_outbox_jobs SET state='UNKNOWN',"payloadEncrypted"='',"leaseOwner"=NULL,"leaseUntil"=NULL WHERE state='PROCESSING' AND "leaseUntil"<clock_timestamp() RETURNING id,kind,"requestId"`;
    for(const job of expired){
      await tx.notificationDelivery.updateMany({where:{jobId:job.id},data:{state:'UNKNOWN',errorCode:'lease_expired'}});
      await tx.activityEvent.create({data:{actorType:'SYSTEM_JOB',actorName:'Notification worker',requestId:job.requestId,action:'notification.unknown',outcome:'FAILURE',summary:'Worker lease expired; delivery needs reconciliation',severity:'ERROR',entityType:'OutboxJob',entityId:job.id,metadata:{kind:job.kind,errorCode:'lease_expired'}}});
    }
  });
  const claimed=await basePrisma.$queryRaw<{id:string}[]>`UPDATE crm_outbox_jobs SET state='PROCESSING',"leaseOwner"=${owner},"leaseUntil"=clock_timestamp()+interval '60 seconds',attempts=attempts+1 WHERE id IN (SELECT id FROM crm_outbox_jobs WHERE state IN ('PENDING','RETRY') AND "runAfter"<=clock_timestamp() ORDER BY "createdAt" FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING id`;
  if(!claimed[0])return false;
  const job=await basePrisma.outboxJob.findUniqueOrThrow({where:{id:claimed[0].id}});
  const actor=job.actor as CrmActor;
  await operationContext.run({actor:{type:'SYSTEM_JOB',name:'Notification worker'},requestId:job.requestId,action:'worker.dispatch'},async()=>{
    let state='FAILED',errorCode:string|undefined,trackingId:string|undefined;
    try{
      if(job.expiresAt&&job.expiresAt<=new Date()){state='EXPIRED';errorCode='expired';}
      else if(job.kind==='SECURITY_EMAIL'){
        const payload=unseal<SecurityEmail>(job.payloadEncrypted);
        const challenge=payload.challengeId?await prisma.adminAuthChallenge.findUnique({where:{id:payload.challengeId}}):null;
        if(payload.challengeId&&(!challenge||challenge.supersededAt||challenge.consumedAt||challenge.verifiedAt||challenge.expiresAt<=new Date())){state='CANCELLED';errorCode='challenge_no_longer_valid';}
        else {const result=await (options.transport||securityTransport)(payload,job.id);state=result.state;errorCode=result.errorCode;trackingId=result.trackingId;}
      }else if(['EMAIL','SMS'].includes(job.kind)){const result=await businessTransport(job.kind,unseal(job.payloadEncrypted),job.id);state=result.state;errorCode=result.errorCode;trackingId=result.trackingId;}
      else{const result=await executeCommand(job.kind,unseal(job.payloadEncrypted),job.id,()=>basePrisma.outboxJob.updateMany({where:{id:job.id,leaseOwner:owner,state:'PROCESSING'},data:{leaseUntil:new Date(Date.now()+60_000)}}));state=result.state;errorCode=result.errorCode;}
    }catch{state='FAILED';errorCode='dispatch_error';}
    if(state==='RETRY'&&(job.attempts>=job.maxAttempts||(job.expiresAt&&Date.now()+30_000>=job.expiresAt.getTime()))){state='FAILED';errorCode='retry_limit';}
    await prisma.$transaction(async tx=>{
      await tx.outboxJob.update({where:{id:job.id},data:{state,payloadEncrypted:state==='RETRY'?job.payloadEncrypted:'',leaseOwner:null,leaseUntil:null,runAfter:state==='RETRY'?new Date(Date.now()+Math.min(300_000,15_000*2**job.attempts)):undefined}});
      await tx.notificationDelivery.updateMany({where:{jobId:job.id},data:{state,trackingId,errorCode}});
      await activity('notification.'+state.toLowerCase(),['ACCEPTED','DELIVERED'].includes(state)?'SUCCESS':'FAILURE','Notification '+state.toLowerCase(),{entityType:'OutboxJob',entityId:job.id,severity:['FAILED','UNKNOWN'].includes(state)?'ERROR':'INFO',metadata:{kind:job.kind,errorCode:errorCode||null,initiatedBy:actor.id||null}});
    });
  });
  return true;
}
export async function drainJobs(limit=30,options:{transport?:JobTransport}={}){let count=0;while(count<limit&&await runOneJob(options))count++;return count;}
