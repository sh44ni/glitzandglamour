import {createHmac,randomBytes,randomInt,randomUUID} from 'node:crypto';
import {hash,verify} from '@node-rs/argon2';
import {NextResponse} from 'next/server';
import {Prisma} from '@prisma/client';
import {prisma} from '../prisma';
import {allowedEmail,crmConfig,digest,normalizeEmail,secureEqual} from './config';
import {queueSecurityCode,queueSecurityEmail} from './securityEmail';
import {activity} from './events';
import {operationContext} from './context';
import {getClientIp} from '../rateLimit';
import {compromisedPassword} from './passwordScreen';

import {AuthError,adminHost,checkOrigin,cookieValue,csrfFor,requirePrincipal,setCookie} from './session';
export {AuthError,adminHost,checkOrigin,principal,requirePrincipal} from './session';
const token=()=>randomBytes(32).toString('base64url');
// Algorithm 2 is Argon2id. A numeric literal avoids ambient const-enum access
// under Next.js isolatedModules while retaining the SDK's checked option type.
const passwordOptions={algorithm:2 as const,memoryCost:19456,timeCost:2,parallelism:1,outputLen:32};
let dummyHash:Promise<string>|undefined;
async function limited(key:string,limit:number,windowSeconds:number){
  const rows=await prisma.$queryRaw<{count:number}[]>`INSERT INTO crm_rate_limits (key,count,"resetsAt") VALUES (${key},1,clock_timestamp()+${windowSeconds}*interval '1 second') ON CONFLICT (key) DO UPDATE SET count=CASE WHEN crm_rate_limits."resetsAt"<=clock_timestamp() THEN 1 ELSE crm_rate_limits.count+1 END,"resetsAt"=CASE WHEN crm_rate_limits."resetsAt"<=clock_timestamp() THEN clock_timestamp()+${windowSeconds}*interval '1 second' ELSE crm_rate_limits."resetsAt" END RETURNING count`;
  if(rows[0].count>limit)throw new AuthError('Too many attempts. Please wait before trying again.',429);
}
function networkKey(request:Request){return digest(crmConfig().local?'local-fixture':getClientIp(request));}
export function validatePassword(password:unknown,email:string){
  if(typeof password!=='string'||Array.from(password).length<15||Array.from(password).length>128||Buffer.byteLength(password,'utf8')>512)throw new AuthError('Use a password between 15 and 128 characters.');
  const lower=password.toLowerCase();
  if(/^(.)\1+$/.test(password)||['password','qwerty','123456','letmein','glitzandglamour','correct horse battery staple'].some(word=>lower.includes(word))||lower.includes(email.split('@')[0]))throw new AuthError('Choose a less predictable password or passphrase.');
  return password;
}
async function login(request:Request,body:Record<string,unknown>){
  const email=normalizeEmail(body.email),password=typeof body.password==='string'&&body.password.length<=512?body.password:'';
  await limited('login:'+digest(email),5,900);await limited('login-ip:'+networkKey(request),25,900);
  dummyHash??=hash('Invalid-account comparison only — local 2026',passwordOptions);
  const dummy=await dummyHash,user=allowedEmail(email)?await prisma.adminUser.findUnique({where:{email}}):null;
  const valid=await verify(user?.passwordHash||dummy,password).catch(()=>false);
  if(!valid||!user||user.status!=='ACTIVE'||!user.emailVerifiedAt){await activity('auth.login_failed','FAILURE','CRM login failed',{severity:'WARNING'});throw new AuthError('Email or password is incorrect.',401);}
  const raw=token(),csrf=csrfFor(raw),remember=body.rememberDevice===true,now=Date.now();
  await operationContext.run({...operationContext.getStore()!,actor:{type:'STAFF',id:user.id,email:user.email,name:user.name,devBadge:user.email==='imzeeshankhann@gmail.com'}},()=>prisma.$transaction(async tx=>{
    await tx.adminSession.create({data:{adminId:user.id,tokenHash:digest(raw),csrfHash:digest(csrf),authVersion:user.authVersion,rememberDevice:remember,expiresAt:new Date(now+(remember?14*86_400_000:8*3_600_000)),idleExpiresAt:new Date(now+(remember?86_400_000:1_800_000)),device:(request.headers.get('user-agent')||'Browser').slice(0,120)}});
    await tx.adminUser.update({where:{id:user.id},data:{lastLoginAt:new Date()}});await activity('auth.login','SUCCESS','Signed in to the CRM',{entityType:'AdminUser',entityId:user.id});
  }));
  const response=NextResponse.json({ok:true,csrfToken:csrf,user:{id:user.id,email:user.email,name:user.name,devBadge:user.email==='imzeeshankhann@gmail.com'}});setCookie(response,crmConfig().sessionCookie,raw,remember?14*86400:8*3600);return response;
}
async function requestChallenge(request:Request,body:Record<string,unknown>,purpose:'SETUP'|'RESET'){
  const email=normalizeEmail(body.email);await limited('send:'+digest(email),5,3600);await limited('send-ip:'+networkKey(request),30,3600);await limited('resend:'+digest(email),1,60);
  const challengeId=randomUUID(),flow=token(),expiresAt=new Date(Date.now()+600_000),code=String(randomInt(0,100_000_000)).padStart(8,'0');
  const admin=allowedEmail(email)?await prisma.adminUser.findUnique({where:{email}}):null;
  const eligible=admin&&(purpose==='SETUP'?admin.status==='PENDING_SETUP'&&!admin.passwordSetAt:admin.status==='ACTIVE');
  if(eligible)await prisma.$transaction(async tx=>{
    await tx.adminAuthChallenge.updateMany({where:{adminId:admin.id,consumedAt:null,supersededAt:null},data:{supersededAt:new Date()}});
    await tx.adminAuthChallenge.create({data:{id:challengeId,adminId:admin.id,purpose,codeHash:createHmac('sha256',crmConfig().pepper).update(challengeId+':'+code).digest('hex'),flowHash:digest(flow),expiresAt}});
    await queueSecurityCode(admin,purpose,challengeId,code,expiresAt);
    await activity('auth.'+purpose.toLowerCase()+'_requested','SUCCESS','Account verification requested',{entityType:'AdminUser',entityId:admin.id});
  });
  const response=NextResponse.json({ok:true,challengeId,message:'If this account is eligible, a verification code will arrive shortly.',expiresIn:600});setCookie(response,crmConfig().flowCookie,flow,600);return response;
}
async function verifyChallenge(request:Request,body:Record<string,unknown>,purpose:'SETUP'|'RESET'){
  const id=typeof body.challengeId==='string'?body.challengeId:'',code=typeof body.code==='string'?body.code:'',flow=cookieValue(request,crmConfig().flowCookie);
  await limited('verify:'+digest(id+':'+networkKey(request)),8,600);
  const grant=token();let valid=false;
  await prisma.$transaction(async tx=>{
    const challenge=await tx.adminAuthChallenge.findUnique({where:{id}}),now=new Date();
    if(!challenge||challenge.purpose!==purpose||challenge.expiresAt<=now||challenge.consumedAt||challenge.supersededAt||challenge.verifiedAt||challenge.attempts>=5||!secureEqual(challenge.flowHash,digest(flow)))return;
    const expected=createHmac('sha256',crmConfig().pepper).update(id+':'+code).digest('hex');const correct=/^\d{8}$/.test(code)&&secureEqual(expected,challenge.codeHash);
    const changed=await tx.adminAuthChallenge.updateMany({where:{id,attempts:challenge.attempts,verifiedAt:null,consumedAt:null,supersededAt:null},data:{attempts:{increment:1},...(correct?{verifiedAt:now,grantHash:digest(grant),grantExpiresAt:new Date(Date.now()+300_000)}:{})}});
    valid=correct&&changed.count===1;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  if(!valid)throw new AuthError('That code is invalid, expired or already used.');return NextResponse.json({ok:true,grant,challengeId:id});
}
async function completeChallenge(request:Request,body:Record<string,unknown>,purpose:'SETUP'|'RESET'){
  const id=typeof body.challengeId==='string'?body.challengeId:'',grant=typeof body.grant==='string'?body.grant:'',flow=cookieValue(request,crmConfig().flowCookie);
  await limited('complete:'+digest(id),6,600);
  const candidate=await prisma.adminAuthChallenge.findUnique({where:{id}}),account=candidate?await prisma.adminUser.findUnique({where:{id:candidate.adminId}}):null;
  const password=validatePassword(body.password,account?.email||'invalid@example.invalid');if(body.password!==body.confirmPassword)throw new AuthError('Passwords do not match.');
  const screened=await compromisedPassword(password);
  if(screened==='COMPROMISED')throw new AuthError('Choose a password that has not appeared in a known breach.');
  if(screened==='UNAVAILABLE')throw new AuthError('Password screening is temporarily unavailable. Please try again shortly.',503);
  const passwordHash=await hash(password,passwordOptions);
  await prisma.$transaction(async tx=>{
    const challenge=await tx.adminAuthChallenge.findUnique({where:{id}}),now=new Date();
    if(!challenge||challenge.purpose!==purpose||!challenge.verifiedAt||challenge.expiresAt<=now||challenge.consumedAt||challenge.supersededAt||!challenge.grantHash||!challenge.grantExpiresAt||challenge.grantExpiresAt<=now||!secureEqual(challenge.grantHash,digest(grant))||!secureEqual(challenge.flowHash,digest(flow)))throw new AuthError('Verification expired. Request a new code.');
    const admin=await tx.adminUser.findUniqueOrThrow({where:{id:challenge.adminId}});
    if(!allowedEmail(admin.email)||admin.status==='DISABLED'||(purpose==='SETUP'&&(admin.status!=='PENDING_SETUP'||admin.passwordSetAt))||(purpose==='RESET'&&admin.status!=='ACTIVE'))throw new AuthError('This verification cannot change the account.');
    const name=purpose==='SETUP'&&typeof body.name==='string'&&body.name.trim()?body.name.trim().slice(0,80):admin.name;
    await tx.adminUser.update({where:{id:admin.id},data:{passwordHash,status:'ACTIVE',emailVerifiedAt:admin.emailVerifiedAt||now,passwordSetAt:now,name,authVersion:{increment:1},devBadge:admin.email==='imzeeshankhann@gmail.com'}});
    await tx.adminAuthChallenge.updateMany({where:{adminId:admin.id,consumedAt:null},data:{consumedAt:now}});await tx.adminSession.updateMany({where:{adminId:admin.id,revokedAt:null},data:{revokedAt:now}});
    await operationContext.run({...operationContext.getStore()!,actor:{type:'STAFF',id:admin.id,email:admin.email,name,devBadge:admin.email==='imzeeshankhann@gmail.com'}},async()=>{
      await activity('auth.'+(purpose==='SETUP'?'setup_completed':'password_changed'),'SUCCESS',purpose==='SETUP'?'Account setup completed':'Password changed; existing sessions revoked',{entityType:'AdminUser',entityId:admin.id});
      await queueSecurityEmail({adminId:admin.id,type:'crm_password_changed',to:admin.email,subject:'Your Glitz & Glamour CRM password was set',html:'<h1>Glitz &amp; Glamour Security</h1><p>Your CRM password was changed. If you did not request this, use password recovery and contact the studio.</p>',text:'Your CRM password was changed. If this was not you, use password recovery and contact the studio.'},'password-changed:'+id);
    });
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  const response=NextResponse.json({ok:true,message:'Password saved. Please sign in.'});setCookie(response,crmConfig().flowCookie,'',0);setCookie(response,crmConfig().sessionCookie,'',0);return response;
}
export async function adminAuth(request:Request){return operationContext.run({actor:{type:'GUEST'},requestId:randomUUID(),action:'auth.request'},async()=>{
  try{
    if(!adminHost(request))throw new AuthError('Not found',404);
    const action=new URL(request.url).pathname.replace(/^\/api\/admin\/auth\/?/,'');
    if(request.method==='GET'){
      const current=await requirePrincipal(request);
      if(action==='sessions'){const sessions=await prisma.adminSession.findMany({where:{adminId:current.user.id,revokedAt:null,expiresAt:{gt:new Date()},idleExpiresAt:{gt:new Date()}},select:{id:true,createdAt:true,lastSeenAt:true,expiresAt:true,device:true},orderBy:{createdAt:'desc'}});return NextResponse.json({sessions:sessions.map(session=>({...session,current:session.id===current.session.id}))});}
      return NextResponse.json({authenticated:true,user:current.actor,csrfToken:current.csrfToken,localPreview:crmConfig().local});
    }
    checkOrigin(request);
    if(request.method==='DELETE'||action==='logout'){
      const current=await requirePrincipal(request,true);await operationContext.run({...operationContext.getStore()!,actor:current.actor},async()=>{await prisma.adminSession.update({where:{id:current.session.id},data:{revokedAt:new Date()}});await activity('auth.logout','SUCCESS','Signed out');});const response=NextResponse.json({ok:true});setCookie(response,crmConfig().sessionCookie,'',0);return response;
    }
    const raw=await request.text();if(Buffer.byteLength(raw)>8192)throw new AuthError('Request is too large',413);
    let body:Record<string,unknown>;try{body=JSON.parse(raw);}catch{throw new AuthError('Invalid request');}
    if(action===''||action==='login')return await login(request,body);
    if(action==='setup/request')return await requestChallenge(request,body,'SETUP');if(action==='password/request')return await requestChallenge(request,body,'RESET');
    if(action==='setup/verify')return await verifyChallenge(request,body,'SETUP');if(action==='password/verify')return await verifyChallenge(request,body,'RESET');
    if(action==='setup/complete')return await completeChallenge(request,body,'SETUP');if(action==='password/complete')return await completeChallenge(request,body,'RESET');
    if(action==='sessions/revoke'){
      const current=await requirePrincipal(request,true);if(typeof body.password!=='string'||!await verify(current.user.passwordHash!,body.password).catch(()=>false))throw new AuthError('Password confirmation is required',403);
      await operationContext.run({...operationContext.getStore()!,actor:current.actor},()=>prisma.$transaction(async tx=>{await tx.adminUser.update({where:{id:current.user.id},data:{authVersion:{increment:1}}});await tx.adminSession.updateMany({where:{adminId:current.user.id,revokedAt:null},data:{revokedAt:new Date()}});await activity('auth.sessions_revoked','SUCCESS','All sessions revoked');}));
      const response=NextResponse.json({ok:true});setCookie(response,crmConfig().sessionCookie,'',0);return response;
    }
    throw new AuthError('Not found',404);
  }catch(error){
    const status=error instanceof AuthError?error.status:typeof error==='object'&&error&&'code' in error&&error.code==='P2034'?409:500;
    return NextResponse.json({error:error instanceof AuthError?error.message:status===409?'Another request completed first. Refresh and try again.':'The account service is temporarily unavailable.'},{status,headers:{'Cache-Control':'private, no-store'}});
  }
});}
