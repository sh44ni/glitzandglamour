import {prisma} from '../prisma';
import {localCrm} from './config';
import {businessTransport} from './notificationQueue';
import {activity} from './events';
import {createHash} from 'node:crypto';
export async function executeCommand(kind:string,input:unknown,jobId:string,heartbeat:()=>Promise<unknown>):Promise<{state:'DELIVERED'|'ACCEPTED'|'FAILED'|'UNKNOWN'|'RETRY';errorCode?:string}>{
  const payload=input as Record<string,unknown>;
  if(kind==='REVALIDATE'){
    const {signRevalidation}=await import('./revalidation');const body=JSON.stringify({tags:['published-data','services','blogs','reviews','review-stats','slider','events']}),timestamp=String(Date.now()),secret=process.env.CRM_REVALIDATE_SECRET;
    if(!secret||secret.length<32)return {state:'FAILED',errorCode:'revalidation_not_configured'};
    try{const response=await fetch(new URL('/api/revalidate',process.env.CRM_WEB_ORIGIN),{method:'POST',headers:{'content-type':'application/json','x-crm-timestamp':timestamp,'x-crm-signature':signRevalidation(body,timestamp,secret)},body,signal:AbortSignal.timeout(10000)});return response.ok?{state:'DELIVERED'}:{state:'RETRY',errorCode:'revalidation_unavailable'};}catch{return {state:'RETRY',errorCode:'revalidation_unavailable'};}
  }
  if(kind==='SMS_CAMPAIGN'){
    const campaign=await prisma.smsCampaign.findUnique({where:{id:String(payload.campaignId)},include:{recipients:{where:{status:'pending'},orderBy:{createdAt:'asc'}}}});
    if(!campaign||campaign.status!=='SENDING')return {state:'FAILED',errorCode:'campaign_not_sending'};
    let sent=campaign.sentCount,failed=campaign.failedCount;
    for(const recipient of campaign.recipients){
      await heartbeat();const result=await businessTransport('SMS',{bookingId:'campaign',event:'campaign_sms',toId:recipient.phone,toNumber:recipient.phone,message:campaign.message,type:'campaign_sms'},jobId+'-'+recipient.id);
      const ok=['ACCEPTED','DELIVERED'].includes(result.state);
      await prisma.$transaction(async tx=>{await tx.smsCampaignRecipient.update({where:{id:recipient.id},data:{status:ok?'sent':result.state==='UNKNOWN'?'unknown':'failed',sentAt:ok?new Date():null,error:result.errorCode||null}});await tx.smsCampaign.update({where:{id:campaign.id},data:{sentCount:ok?++sent:sent,failedCount:ok?failed:++failed}});});
      if(!localCrm())await new Promise(resolve=>setTimeout(resolve,300));
    }
    await prisma.smsCampaign.update({where:{id:campaign.id},data:{status:sent?'COMPLETED':'FAILED',completedAt:new Date()}});return {state:failed?'FAILED':'ACCEPTED',...(failed?{errorCode:'some_recipients_failed'}:{})};
  }
  if(kind==='EXPO_PUSH'){
    const campaign=await prisma.pushCampaign.findUnique({where:{id:String(payload.campaignId)}});if(!campaign)return {state:'FAILED',errorCode:'campaign_missing'};
    const ids=Array.isArray(payload.targetUserIds)?payload.targetUserIds.filter((v):v is string=>typeof v==='string'):[];
    const tokens=await prisma.pushToken.findMany({where:ids.length?{userId:{in:ids}}:{},select:{token:true}});let sent=0,failed=0;
    for(let start=0;start<tokens.length;start+=100){await heartbeat();const chunk=tokens.slice(start,start+100);if(localCrm()){sent+=chunk.length;continue;}
      try{const response=await fetch('https://exp.host/--/api/v2/push/send',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({to:chunk.map(t=>t.token),title:campaign.title,body:campaign.body,sound:'default',data:campaign.data}),signal:AbortSignal.timeout(15_000)});if(!response.ok){failed+=chunk.length;continue;}const json=await response.json();const receipts:Array<{status:string}>=Array.isArray(json.data)?json.data:[];sent+=receipts.filter(r=>r.status==='ok').length;failed+=chunk.length-receipts.filter(r=>r.status==='ok').length;}catch{failed+=chunk.length;}}
    await prisma.pushCampaign.update({where:{id:campaign.id},data:{totalSent:sent,totalFailed:failed}});return {state:failed?'UNKNOWN':'ACCEPTED'};
  }
  if(kind==='GOOGLE_WALLET'){
    return localCrm()?{state:'DELIVERED'}:(await import('../wallet')).updateGoogleWalletPass(String(payload.cardId),Number(payload.stamps));
  }
  if(kind==='WALLET_CARD'){
    return localCrm()?{state:'DELIVERED'}:(await import('../applePush')).pushAppleWalletUpdate(String(payload.cardId),heartbeat);
  }
  if(kind==='WALLET_BANNER'){
    const fs=await import('node:fs/promises'),path=await import('node:path');const buffer=Buffer.from(String(payload.png),'base64');const key=createHash('sha256').update(buffer).digest('hex')+'.png';
    const dir=process.env.CRM_ASSET_DIR;if(!dir)throw new Error('Asset storage is not configured');await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,key),buffer,{mode:0o600});
    await prisma.managedAsset.upsert({where:{id:'wallet-banner'},update:{storageKey:key,contentType:'image/png'},create:{id:'wallet-banner',storageKey:key,contentType:'image/png'}});
    await activity('wallet.banner_updated','SUCCESS','Wallet banner updated',{entityType:'ManagedAsset',entityId:'wallet-banner'});return {state:'DELIVERED'};
  }
  if(kind==='REVIEW_SYNC'){
    if(!localCrm()){if(payload.source==='setmore')await (await import('./setmore')).syncSetmoreReviews();else await (await import('../googleReviews')).syncGoogleReviewsToDb();}
    await (await import('./outbox')).enqueue('REVALIDATE',{}, {dedupeKey:'revalidate:review-sync:'+jobId});
    await activity('reviews.sync_completed','SUCCESS',localCrm()?'Local review-sync fixture completed':'Review synchronization completed');return {state:'DELIVERED'};
  }
  if(kind==='RESEND_EMAIL'){
    if(localCrm())return businessTransport('EMAIL',payload,jobId);
    try{const {Resend}=await import('resend');const client=new Resend(process.env.RESEND_API_KEY_SECONDARY);const result=await client.emails.send({from:'pakvisa.noreply@glitzandglamours.com',to:String(payload.to),subject:String(payload.subject),html:String(payload.html)});return result.data?.id?{state:'ACCEPTED'}:{state:'FAILED',errorCode:'resend_rejected'};}catch{return {state:'UNKNOWN',errorCode:'provider_result_unknown'};}
  }
  return {state:'FAILED',errorCode:'unsupported_job_kind'};
}
