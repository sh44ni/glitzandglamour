import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {verify} from '@node-rs/argon2';
import {prisma} from '../../src/lib/prisma';
import {CRM_ACCOUNTS,localCrm} from '../../src/lib/crm/config';
async function main(){
 assert(localCrm(),'Only the disposable fixture may be prepared');assert(process.argv.includes('--prepare-review'),'Explicit fixture review flag required');
 const known=['Cedar lantern! 74 violet harbor','Cedar lantern! 75 violet harbor','Cedar lantern! 76 violet harbor','Cedar lantern! 77 violet harbor','Silver meadow! 92 coral lantern'];
 const users=await prisma.adminUser.findMany({where:{email:{in:CRM_ACCOUNTS.map(a=>a.email)}}});
 for(const user of users)if(user.passwordHash&&!await Promise.all(known.map(password=>verify(user.passwordHash!,password).catch(()=>false))).then(values=>values.some(Boolean)))throw Error('An account already has a custom local password; it has been preserved');
 await prisma.$transaction(async tx=>{
  await tx.adminSession.updateMany({data:{revokedAt:new Date()}});
  await tx.adminAuthChallenge.updateMany({where:{consumedAt:null},data:{supersededAt:new Date()}});
  await tx.adminUser.updateMany({where:{id:{in:users.map(user=>user.id)}},data:{status:'PENDING_SETUP',passwordHash:null,emailVerifiedAt:null,passwordSetAt:null,lastLoginAt:null,authVersion:{increment:1}}});
  await tx.crmRateLimit.deleteMany();
  await tx.activityEvent.create({data:{actorType:'SYSTEM_JOB',action:'local.review_prepared',requestId:'local-review',outcome:'SUCCESS',summary:'Four synthetic accounts returned to setup for local review'}});
 });
 const folder=path.resolve(process.env.CRM_LOCAL_SINK_DIR!);assert(folder.endsWith(path.join('artifacts','crm-local','mailbox')));
 for(const name of fs.readdirSync(folder)){if(!/^[\w-]+\.json$/.test(name))continue;const file=path.resolve(folder,name);assert(file.startsWith(folder+path.sep));try{if(JSON.parse(fs.readFileSync(file,'utf8')).localFixtureOnly===true)fs.unlinkSync(file);}catch{}}
 console.log('Four synthetic accounts are ready for email-code setup. No production account was accessed.');
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error.message);process.exit(1);});
