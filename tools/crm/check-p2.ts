import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {PrismaClient} from '@prisma/client';
import {prisma} from '../../src/lib/prisma';
import {operationContext} from '../../src/lib/crm/context';
import {localCrm} from '../../src/lib/crm/config';
import {provisionCrmAccounts} from '../../src/lib/crm/provision';
async function main(){
 assert(localCrm());const rows=await provisionCrmAccounts();assert.equal(rows.length,4);const second=await provisionCrmAccounts();assert.deepEqual(second,rows);assert.equal(rows.filter(a=>a.devBadge).length,1);assert.equal(rows.find(a=>a.devBadge)?.email,'imzeeshankhann@gmail.com');assert.equal((await prisma.adminUser.findUniqueOrThrow({where:{email:'legacy@example.invalid'}})).status,'DISABLED');
 const actor={type:'STAFF' as const,id:rows[0].id,email:rows[0].email,name:'Local actor fixture'};
 await prisma.booking.update({where:{id:'crm-fixture-booking'},data:{status:'PENDING'}});
 await operationContext.run({actor,requestId:'gate-foundation',action:'gate.booking'},async()=>{await prisma.booking.update({where:{id:'crm-fixture-booking'},data:{status:'CONTACTED'}});});
 const event=await prisma.auditEvent.findFirstOrThrow({where:{requestId:'gate-foundation'},orderBy:{occurredAt:'desc'}});assert.equal(event.actorId,actor.id);assert.equal(event.actorEmail,actor.email);assert.equal(event.action,'booking.status_changed');assert.equal(event.newVersion,(event.previousVersion||0)+1);
 await prisma.$executeRawUnsafe(`ALTER TABLE crm_audit_events ADD CONSTRAINT crm_gate_reject CHECK ("requestId" <> 'gate-audit-failure') NOT VALID`);
 const before=await prisma.booking.findUniqueOrThrow({where:{id:'crm-fixture-booking'}});
 try{await assert.rejects(operationContext.run({actor,requestId:'gate-audit-failure',action:'gate.failure'},()=>prisma.booking.update({where:{id:before.id},data:{status:'CONFIRMED'}})));}finally{await prisma.$executeRawUnsafe('ALTER TABLE crm_audit_events DROP CONSTRAINT crm_gate_reject');}
 assert.equal((await prisma.booking.findUniqueOrThrow({where:{id:before.id}})).status,before.status);
 await prisma.$transaction([prisma.booking.update({where:{id:before.id},data:{status:'PENDING'}}),prisma.service.update({where:{id:'crm-fixture-service'},data:{description:'Array transaction verified'}})]);
 await assert.rejects(prisma.$transaction([prisma.service.update({where:{id:'crm-fixture-service'},data:{description:'must roll back'}}),prisma.booking.update({where:{id:'missing-fixture-row'},data:{status:'COMPLETED'}})]));
 assert.equal((await prisma.service.findUniqueOrThrow({where:{id:'crm-fixture-service'}})).description,'Array transaction verified');
 const temporary=await prisma.staffBookingLog.create({data:{bookingId:before.id,text:'History survives note deletion',label:'FIXTURE'}});await prisma.staffBookingLog.delete({where:{id:temporary.id}});assert.equal(await prisma.auditEvent.count({where:{entityId:temporary.id}}),2);
 const sql=`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='glitz_crm_runtime') THEN CREATE ROLE glitz_crm_runtime LOGIN PASSWORD 'local_runtime_fixture_only'; END IF; END $$; GRANT CONNECT ON DATABASE glitz_crm_fixture TO glitz_crm_runtime; GRANT USAGE ON SCHEMA public TO glitz_crm_runtime; GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO glitz_crm_runtime; REVOKE UPDATE,DELETE,TRUNCATE ON crm_audit_events,crm_activity_events FROM glitz_crm_runtime;`;
 execFileSync('docker',['exec','glitz-crm-local-db','psql','-U','glitz_crm','-d','glitz_crm_fixture','-v','ON_ERROR_STOP=1','-c',sql],{stdio:'pipe'});
 const runtime=new PrismaClient({datasources:{db:{url:'postgresql://glitz_crm_runtime:local_runtime_fixture_only@127.0.0.1:55433/glitz_crm_fixture'}}});
 await assert.rejects(runtime.auditEvent.delete({where:{id:event.id}}));await assert.rejects(runtime.auditEvent.update({where:{id:event.id},data:{actorEmail:'forged@example.invalid'}}));await runtime.$disconnect();
 const legacy=await prisma.$queryRawUnsafe<{id:string;status:string}[]>('SELECT id,status FROM bookings WHERE id=$1',before.id);assert.equal(legacy.length,1);
 const result={gate:'G2',scope:'LOCAL',result:'PASS',at:new Date().toISOString(),allowedAccounts:4,legacyDisabled:true,provisionIdempotent:true,devBadgeCorrect:true,transactionRollbackOnAuditFailure:true,arrayAndInteractiveTransactions:true,deletedNoteHistoryRetained:true,runtimeCannotEditOrDeleteAudit:true,oldColumnContractCompatible:true,deferred:['Production migration rehearsal on protected backup','Production database roles']};fs.writeFileSync('artifacts/crm-local/g2.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
