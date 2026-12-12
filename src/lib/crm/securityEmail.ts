import {prisma} from '../prisma';
import {allowedEmail,crmConfig,localCrm} from './config';
import {enqueue} from './outbox';
import {buildPingram} from '../pingramClient';
import {detectPingramSoftWarning} from '../notifLogger';
export const SECURITY_FROM='noreply-security@glitzandglamours.com';
export type SecurityEmail={adminId:string;challengeId?:string;type:string;to:string;subject:string;html:string;text:string};
export type DeliveryResult={state:'ACCEPTED'|'DELIVERED'|'FAILED'|'RETRY'|'UNKNOWN';trackingId?:string;errorCode?:string};
const esc=(value:string)=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));
export async function queueSecurityCode(admin:{id:string;email:string;name:string},purpose:'SETUP'|'RESET',challengeId:string,code:string,expiresAt:Date){
  if(!/^\d{8}$/.test(code))throw new Error('Invalid security-code format');
  const action=purpose==='SETUP'?'set up your CRM account':'reset your CRM password';
  return queueSecurityEmail({adminId:admin.id,challengeId,type:purpose==='SETUP'?'crm_setup_code':'crm_password_reset_code',to:admin.email,subject:purpose==='SETUP'?'Set up your Glitz & Glamour CRM account':'Reset your Glitz & Glamour CRM password',
    text:`Hello ${admin.name}. Use ${code} to ${action}. This code expires in 10 minutes. Enter it only at ${crmConfig().adminOrigin}. If you did not request this, ignore this message.`,
    html:`<main style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px"><h1>Glitz &amp; Glamour Security</h1><p>Hello ${esc(admin.name)},</p><p>Use this code to ${action}:</p><p style="font-size:32px;letter-spacing:6px;font-weight:bold">${code}</p><p>It expires in 10 minutes. Enter it only at <a href="${crmConfig().adminOrigin}">${crmConfig().adminOrigin}</a>.</p><p>If you did not request this, ignore this message. Never share this code or your password.</p></main>`},'security:'+challengeId,expiresAt);
}
export async function queueSecurityEmail(payload:SecurityEmail,dedupeKey:string,expiresAt?:Date){
  if(!allowedEmail(payload.to))throw new Error('Security mail recipient is not allowlisted');
  return prisma.$transaction(async tx=>{
    const job=await enqueue('SECURITY_EMAIL',payload,{dedupeKey,expiresAt});
    return tx.notificationDelivery.upsert({where:{jobId:job.id},update:{},create:{adminId:payload.adminId,challengeId:payload.challengeId,jobId:job.id,type:payload.type,recipient:payload.to,sender:SECURITY_FROM}});
  });
}
export async function securityTransport(payload:SecurityEmail,jobId:string):Promise<DeliveryResult>{
  if(process.env.CRM_EMAIL_TRANSPORT==='sink'){
    if(!localCrm())throw new Error('Local mail sink cannot run outside the fixture');
    const fs=await import('node:fs/promises'),path=await import('node:path');const dir=process.env.CRM_LOCAL_SINK_DIR;
    if(!dir||!path.resolve(dir).includes(path.join('artifacts','crm-local','mailbox')))throw new Error('Invalid local mailbox directory');
    await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,jobId+'.json'),JSON.stringify({...payload,from:SECURITY_FROM,at:new Date().toISOString(),localFixtureOnly:true}),{mode:0o600});
    return {state:'DELIVERED',trackingId:'local:'+jobId};
  }
  if(localCrm())throw new Error('Local CRM must use the notification sink');
  const client=await buildPingram();if(!client)return {state:'FAILED',errorCode:'no_api_key'};
  try{
    const response=await client.send({type:payload.type,to:{id:'crm:'+payload.adminId,email:payload.to},forceChannels:['EMAIL'],email:{subject:payload.subject,html:payload.html,previewText:'Glitz & Glamour account security',senderEmail:SECURITY_FROM,senderName:'Glitz & Glamour Security'}} as Parameters<typeof client.send>[0]) as {trackingId?:string;messages?:string[]}|undefined;
    const warning=detectPingramSoftWarning(response);if(warning)return {state:'FAILED',errorCode:warning};
    return response?.trackingId?{state:'ACCEPTED',trackingId:response.trackingId}:{state:'UNKNOWN',errorCode:'provider_result_unknown'};
  }catch(error){const status=typeof error==='object'&&error&&'status' in error?Number(error.status):0;return status===429?{state:'RETRY',errorCode:'provider_rate_limited'}:{state:'UNKNOWN',errorCode:'provider_result_unknown'};}
}
