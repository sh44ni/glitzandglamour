import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {randomBytes} from 'node:crypto';
import {prisma} from '../../src/lib/prisma';
import {CRM_ACCOUNTS,crmConfig,digest,localCrm} from '../../src/lib/crm/config';
import {csrfFor} from '../../src/lib/crm/session';
async function main(){
  assert(localCrm());const file=path.resolve('artifacts/crm-local/ui-session.json');
  if(process.argv.includes('--revoke')){if(fs.existsSync(file)){const session=JSON.parse(fs.readFileSync(file,'utf8'));await prisma.adminSession.updateMany({where:{id:session.id,device:'Local UI verification'},data:{revokedAt:new Date()}});fs.unlinkSync(file);}console.log('Temporary UI check session revoked; account settings preserved.');return;}
  const user=await prisma.adminUser.findFirst({where:{email:{in:CRM_ACCOUNTS.map(a=>a.email)},status:'ACTIVE',emailVerifiedAt:{not:null},passwordHash:{not:null}}});assert(user,'An already active local account is required; no account will be activated or reset');
  const raw=randomBytes(32).toString('base64url'),until=new Date(Date.now()+30*60000),session=await prisma.adminSession.create({data:{adminId:user.id,authVersion:user.authVersion,tokenHash:digest(raw),csrfHash:digest(csrfFor(raw)),expiresAt:until,idleExpiresAt:until,device:'Local UI verification'}});
  fs.writeFileSync(file,JSON.stringify({id:session.id,name:crmConfig().sessionCookie,value:raw}),{mode:0o600});console.log('Temporary local UI check session prepared without changing passwords or account status.');
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error.message);process.exit(1);});
