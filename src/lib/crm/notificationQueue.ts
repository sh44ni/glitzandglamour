import {prisma} from '../prisma';
import {enqueue} from './outbox';
import {operationContext} from './context';
import {activity} from './events';
import {localCrm} from './config';
import type {PingramSendResult} from '../sms';
import type {DeliveryResult} from './securityEmail';
export function deferNotification(kind:'EMAIL'|'SMS',payload:unknown):Promise<PingramSendResult>|null{
  const context=operationContext.getStore();if(!context||context.action==='worker.dispatch')return null;
  const promise=(async()=>{
    const input=payload as {to?:string;toNumber?:string;event?:string};
    const job=await enqueue(kind,payload,{dedupeKey:context.requestId+':'+kind+':'+(input.event||'notification')+':'+(input.to||input.toNumber||'recipient')});
    await prisma.notificationDelivery.upsert({where:{jobId:job.id},update:{},create:{jobId:job.id,type:input.event||kind,recipient:input.to||input.toNumber||'',sender:kind==='EMAIL'?(process.env.PINGRAM_FROM_EMAIL||'info@glitzandglamours.com'):'studio-sms'}});
    await activity('notification.queued','SUCCESS','Notification queued',{entityType:'OutboxJob',entityId:job.id,metadata:{kind}});
    return {success:true,queued:true,trackingId:job.id};
  })();context.pending?.push(promise);return promise;
}
export async function businessTransport(kind:string,payload:unknown,id:string):Promise<DeliveryResult>{
  if(localCrm()){
    const fs=await import('node:fs/promises'),path=await import('node:path');const input=payload as {to?:string;toNumber?:string;subject?:string;html?:string;message?:string;event?:string};
    const dir=process.env.CRM_LOCAL_SINK_DIR;if(!dir)throw new Error('Local mailbox missing');await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,id+'.json'),JSON.stringify({type:input.event||kind,to:input.to||input.toNumber,from:kind==='EMAIL'?'info@glitzandglamours.com':'studio-sms',subject:input.subject||'Local SMS',html:input.html,text:input.message||'Local business notification',at:new Date().toISOString(),localFixtureOnly:true}),{mode:0o600});return {state:'DELIVERED',trackingId:'local:'+id};
  }
  const result=kind==='EMAIL'?await (await import('../notify')).dispatchEmail(payload as Parameters<typeof import('../notify').dispatchEmail>[0]):await (await import('../sms')).dispatchSms(payload as Parameters<typeof import('../sms').dispatchSms>[0]);
  return result.success?(result.trackingId?{state:'ACCEPTED',trackingId:result.trackingId}:{state:'UNKNOWN',errorCode:'provider_result_unknown'}):{state:result.reason==='exception'?'UNKNOWN':'FAILED',errorCode:result.errorCode||'dispatch_failed'};
}
