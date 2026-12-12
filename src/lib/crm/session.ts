import {createHmac} from 'node:crypto';
import {NextResponse} from 'next/server';
import {prisma} from '../prisma';
import {allowedEmail,crmConfig,digest,secureEqual} from './config';
import type {CrmActor} from './context';
export class AuthError extends Error{constructor(message:string,public status=400){super(message);}}
export const cookieValue=(request:Request,name:string)=>request.headers.get('cookie')?.split(';').map(part=>part.trim()).find(part=>part.startsWith(name+'='))?.slice(name.length+1)||'';
export function adminHost(request:Request){return (request.headers.get('host')||new URL(request.url).host)===new URL(crmConfig().adminOrigin).host;}
export function checkOrigin(request:Request){if(!adminHost(request)||request.headers.get('origin')!==crmConfig().adminOrigin)throw new AuthError('Request origin is not allowed',403);}
export const csrfFor=(raw:string)=>createHmac('sha256',crmConfig().pepper).update('csrf:'+raw).digest('base64url');
export function setCookie(response:NextResponse,name:string,value:string,maxAge:number){response.cookies.set(name,value,{httpOnly:true,secure:!crmConfig().local,sameSite:'lax',path:'/',maxAge});}
export async function principal(request:Request){
  if(!adminHost(request))return null;
  const raw=cookieValue(request,crmConfig().sessionCookie);if(!/^[\w-]{43}$/.test(raw))return null;
  const session=await prisma.adminSession.findUnique({where:{tokenHash:digest(raw)}}),now=new Date();
  if(!session||session.revokedAt||session.expiresAt<=now||session.idleExpiresAt<=now)return null;
  const user=await prisma.adminUser.findUnique({where:{id:session.adminId}});
  if(!user||!allowedEmail(user.email)||user.status!=='ACTIVE'||!user.emailVerifiedAt||!user.passwordHash||user.authVersion!==session.authVersion)return null;
  const actor:CrmActor={type:'STAFF',id:user.id,email:user.email,name:user.name,devBadge:user.email==='imzeeshankhann@gmail.com'};
  if(now.getTime()-session.lastSeenAt.getTime()>60_000)await prisma.adminSession.updateMany({where:{id:session.id,revokedAt:null},data:{lastSeenAt:now,idleExpiresAt:new Date(Math.min(session.expiresAt.getTime(),now.getTime()+(session.rememberDevice?86_400_000:1_800_000)))}});
  return {user,session,actor,csrfToken:csrfFor(raw)};
}
export async function requirePrincipal(request:Request,mutation=false){
  const current=await principal(request);if(!current)throw new AuthError('Please sign in to the CRM',401);
  if(mutation){checkOrigin(request);if(!secureEqual(request.headers.get('x-csrf-token')||'',current.csrfToken))throw new AuthError('Security check expired. Refresh and try again.',403);}
  return current;
}
