import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prisma} from '../../src/lib/prisma';
import {CRM_ACCOUNTS,crmConfig,localCrm} from '../../src/lib/crm/config';
import {adminAuth,validatePassword} from '../../src/lib/crm/auth';
import {principal,requirePrincipal} from '../../src/lib/crm/session';
import {drainJobs} from '../../src/lib/crm/worker';
type Jar=Map<string,string>;
const cookie=(jar:Jar)=>[...jar].map(([k,v])=>k+'='+v).join(';');
async function call(path:string,body:unknown,jar:Jar,extra:Record<string,string>={}){
 const response=await adminAuth(new Request(crmConfig().adminOrigin+'/api/admin/auth/'+path,{method:'POST',headers:{origin:crmConfig().adminOrigin,'content-type':'application/json',cookie:cookie(jar),...extra},body:JSON.stringify(body)}));
 for(const value of response.headers.getSetCookie()){const pair=value.split(';')[0],index=pair.indexOf('=');jar.set(pair.slice(0,index),pair.slice(index+1));}
 return {status:response.status,data:await response.json()};
}
async function mailCode(challengeId:string){await drainJobs();const delivery=await prisma.notificationDelivery.findFirstOrThrow({where:{challengeId},orderBy:{createdAt:'desc'}});assert.equal(delivery.state,'DELIVERED');const mail=JSON.parse(fs.readFileSync(process.env.CRM_LOCAL_SINK_DIR+'/'+delivery.jobId+'.json','utf8'));const code=mail.text.match(/Use (\d{8}) to/)?.[1];assert(code);assert(!mail.subject.includes(code));return code as string;}
const req=(jar:Jar,origin=crmConfig().adminOrigin)=>new Request(origin+'/api/admin/auth/me',{headers:{cookie:cookie(jar)}});
async function main(){
 assert(localCrm());await prisma.adminSession.updateMany({data:{revokedAt:new Date()}});await prisma.adminUser.updateMany({where:{email:{in:CRM_ACCOUNTS.map(a=>a.email)}},data:{status:'PENDING_SETUP',passwordHash:null,emailVerifiedAt:null,passwordSetAt:null,authVersion:{increment:1}}});await prisma.crmRateLimit.deleteMany();
 const users: {email:string;jar:Jar;password:string;csrf:string}[]=[];
 for(let i=0;i<CRM_ACCOUNTS.length;i++){
  const account=CRM_ACCOUNTS[i],jar=new Map<string,string>(),password=`Cedar lantern! ${74+i} violet harbor`;
  const start=await call('setup/request',{email:account.email},jar);assert.equal(start.status,200);const code=await mailCode(start.data.challengeId);
  assert.equal((await call('setup/verify',{challengeId:start.data.challengeId,code},new Map())).status,400);
  assert.equal((await call('password/verify',{challengeId:start.data.challengeId,code},jar)).status,400);
  const raced=await Promise.all([call('setup/verify',{challengeId:start.data.challengeId,code},jar),call('setup/verify',{challengeId:start.data.challengeId,code},jar)]);assert.equal(raced.filter(r=>r.status===200).length,1);const verified=raced.find(r=>r.status===200)!;
  const completed=await call('setup/complete',{challengeId:start.data.challengeId,grant:verified.data.grant,password,confirmPassword:password,name:'Local '+account.name},jar);assert.equal(completed.status,200,completed.data.error);
  assert.equal((await call('setup/complete',{challengeId:start.data.challengeId,grant:verified.data.grant,password,confirmPassword:password},jar)).status,400);
  const login=await call('login',{email:account.email,password},jar);assert.equal(login.status,200,login.data.error);assert.equal(login.data.user.devBadge,account.devBadge);
  const identity=await principal(req(jar));assert.equal(identity?.user.email,account.email);assert.equal(identity?.actor.devBadge,account.devBadge);
  assert.equal(await principal(req(jar,crmConfig().webOrigin)),null);
  await assert.rejects(requirePrincipal(new Request(crmConfig().adminOrigin+'/api/admin/bookings',{method:'PATCH',headers:{cookie:cookie(jar),origin:crmConfig().adminOrigin}}),true));
  const authorized=new Request(crmConfig().adminOrigin+'/api/admin/bookings',{method:'PATCH',headers:{cookie:cookie(jar),origin:crmConfig().adminOrigin,'x-csrf-token':login.data.csrfToken}});assert(await requirePrincipal(authorized,true));
  users.push({email:account.email,jar,password,csrf:login.data.csrfToken});
 }
 assert.equal(await principal(new Request(crmConfig().adminOrigin+'/api/admin/auth/me',{headers:{cookie:'admin_session=old.shared.jwt'}})),null);
 const jobs=await prisma.outboxJob.count(),unknown=new Map<string,string>();assert.equal((await call('setup/request',{email:'fifth@example.invalid'},unknown)).status,200);assert.equal(await prisma.outboxJob.count(),jobs);assert.equal(await prisma.adminUser.count({where:{email:'fifth@example.invalid'}}),0);
 const first=users[0];await prisma.crmRateLimit.deleteMany();const oldJar=new Map(first.jar),start=await call('password/request',{email:first.email},first.jar),code=await mailCode(start.data.challengeId);const verified=await call('password/verify',{challengeId:start.data.challengeId,code},first.jar);assert.equal(verified.status,200);const replacement='Silver meadow! 92 coral lantern';assert.equal((await call('password/complete',{challengeId:start.data.challengeId,grant:verified.data.grant,password:replacement,confirmPassword:replacement},first.jar)).status,200);assert.equal(await principal(req(oldJar)),null);
 assert.equal((await call('login',{email:first.email,password:first.password},first.jar)).status,401);const fresh=await call('login',{email:first.email,password:replacement},first.jar);assert.equal(fresh.status,200);
 assert.equal((await call('sessions/revoke',{password:replacement},first.jar,{'x-csrf-token':fresh.data.csrfToken})).status,200);assert.equal(await principal(req(first.jar)),null);
 await prisma.crmRateLimit.deleteMany();for(let i=0;i<5;i++)assert.equal((await call('login',{email:'outside@example.invalid',password:'not-the-credential'},new Map())).status,401);assert.equal((await call('login',{email:'outside@example.invalid',password:'not-the-credential'},new Map())).status,429);
 assert.throws(()=>validatePassword('passwordpassword!','someone@example.invalid'));
 await prisma.crmRateLimit.deleteMany();
 const edge=users[2],edgeJar=new Map(edge.jar);let edgeStart=await call('password/request',{email:edge.email},edgeJar),edgeCode=await mailCode(edgeStart.data.challengeId);
 for(let i=0;i<5;i++)assert.equal((await call('password/verify',{challengeId:edgeStart.data.challengeId,code:edgeCode==='00000000'?'11111111':'00000000'},edgeJar)).status,400);
 assert.equal((await call('password/verify',{challengeId:edgeStart.data.challengeId,code:edgeCode},edgeJar)).status,400);
 await prisma.crmRateLimit.deleteMany();edgeStart=await call('password/request',{email:edge.email},edgeJar);edgeCode=await mailCode(edgeStart.data.challengeId);await prisma.adminAuthChallenge.update({where:{id:edgeStart.data.challengeId},data:{expiresAt:new Date(Date.now()-1000)}});assert.equal((await call('password/verify',{challengeId:edgeStart.data.challengeId,code:edgeCode},edgeJar)).status,400);
 await prisma.crmRateLimit.deleteMany();edgeStart=await call('password/request',{email:edge.email},edgeJar);edgeCode=await mailCode(edgeStart.data.challengeId);const edgeVerified=await call('password/verify',{challengeId:edgeStart.data.challengeId,code:edgeCode},edgeJar);assert.equal(edgeVerified.status,200);await prisma.adminAuthChallenge.update({where:{id:edgeStart.data.challengeId},data:{grantExpiresAt:new Date(Date.now()-1000)}});assert.equal((await call('password/complete',{challengeId:edgeStart.data.challengeId,grant:edgeVerified.data.grant,password:replacement,confirmPassword:replacement},edgeJar)).status,400);
 await prisma.crmRateLimit.deleteMany();const firstCode=await call('password/request',{email:edge.email},edgeJar),firstOtp=await mailCode(firstCode.data.challengeId);await prisma.crmRateLimit.deleteMany();const nextCode=await call('password/request',{email:edge.email},edgeJar);assert.equal(nextCode.status,200);assert.equal((await call('password/verify',{challengeId:firstCode.data.challengeId,code:firstOtp},edgeJar)).status,400);
 const forbiddenOrigin=await call('login',{email:first.email,password:replacement},new Map(),{origin:crmConfig().webOrigin});assert.equal(forbiddenOrigin.status,403);
 const result={gate:'G4',scope:'LOCAL',result:'PASS',at:new Date().toISOString(),accountsTested:4,setupLoginAndReset:true,singleUseRacedCodes:true,wrongBrowserAndPurposeRejected:true,expiredCodesAndGrantsRejected:true,attemptLimitAndSupersessionEnforced:true,legacyAndCustomerHostRejected:true,csrfAndOriginEnforced:true,resetRevokesSessions:true,persistentThrottles:true,devBadgeCorrect:true,deferred:['Real staff inbox bootstrap','Production secure-cookie and certificate checks','Production breach-screening reachability']};fs.writeFileSync('artifacts/crm-local/g4.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 await prisma.crmRateLimit.deleteMany();
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
