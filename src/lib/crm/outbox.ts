import {createCipheriv,createDecipheriv,createHash,randomBytes,randomUUID} from 'node:crypto';
import {prisma} from '../prisma';
import {crmConfig} from './config';
import {operationContext} from './context';
const key=()=>createHash('sha256').update(crmConfig().outboxKey).digest();
export function seal(payload:unknown){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv);const text=JSON.stringify(payload,(_,value)=>value?.type==='Buffer'&&Array.isArray(value.data)?{$crmBuffer:Buffer.from(value.data).toString('base64')}:value);const encrypted=Buffer.concat([cipher.update(text,'utf8'),cipher.final()]);return ['v1',iv.toString('base64url'),cipher.getAuthTag().toString('base64url'),encrypted.toString('base64url')].join('.');}
export function unseal<T>(payload:string):T{const [version,iv,tag,encrypted]=payload.split('.');if(version!=='v1')throw new Error('Unsupported outbox envelope');const decipher=createDecipheriv('aes-256-gcm',key(),Buffer.from(iv,'base64url'));decipher.setAuthTag(Buffer.from(tag,'base64url'));return JSON.parse(Buffer.concat([decipher.update(Buffer.from(encrypted,'base64url')),decipher.final()]).toString('utf8'),(_,value)=>value&&typeof value==='object'&&typeof value.$crmBuffer==='string'?Buffer.from(value.$crmBuffer,'base64'):value) as T;}
export async function enqueue(kind:string,payload:unknown,options:{dedupeKey:string;expiresAt?:Date}){
  const context=operationContext.getStore();
  return prisma.outboxJob.upsert({where:{dedupeKey:options.dedupeKey},update:{},create:{kind,dedupeKey:options.dedupeKey,payloadEncrypted:seal(payload),expiresAt:options.expiresAt,actor:context?.actor||{type:'SYSTEM_JOB',name:'Backend operation'},requestId:context?.requestId||randomUUID()}});
}
