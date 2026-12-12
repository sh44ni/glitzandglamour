import {prisma} from '../prisma';
import {CRM_ACCOUNTS,allowedEmail,normalizeEmail} from './config';
export async function provisionCrmAccounts(){
  return prisma.$transaction(async tx=>{
    const existing=await tx.adminUser.findMany();
    for(const row of existing){
      const email=normalizeEmail(row.email);
      if(!allowedEmail(email)&&row.status!=='DISABLED')await tx.adminUser.update({where:{id:row.id},data:{status:'DISABLED',authVersion:{increment:1}}});
      else if(allowedEmail(email)&&email!==row.email)await tx.adminUser.update({where:{id:row.id},data:{email}});
    }
    for(const account of CRM_ACCOUNTS){
      const row=await tx.adminUser.upsert({where:{email:account.email},update:{devBadge:account.devBadge},create:{email:account.email,name:account.name,devBadge:account.devBadge,status:'PENDING_SETUP'}});
      if(!await tx.activityEvent.findUnique({where:{sourceKey:'provision:'+row.id}}))await tx.activityEvent.create({data:{actorType:'SYSTEM_JOB',action:'account.provisioned',entityType:'AdminUser',entityId:row.id,requestId:'provision',outcome:'SUCCESS',summary:'Allowlisted CRM account provisioned',sourceKey:'provision:'+row.id}});
    }
    return tx.adminUser.findMany({where:{email:{in:CRM_ACCOUNTS.map(a=>a.email)}},orderBy:{email:'asc'},select:{id:true,email:true,status:true,devBadge:true}});
  });
}
