import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {NextRequest} from 'next/server';
import {prisma} from '../../src/lib/prisma';
import {localCrm,crmConfig} from '../../src/lib/crm/config';
import {adminAuth} from '../../src/lib/crm/auth';
import {GET as listBookings,POST as createBooking,PATCH as patchBooking,DELETE as deleteBooking} from '../../src/app/api/admin/bookings/route';
import {POST as addNote,DELETE as deleteNote} from '../../src/app/api/admin/bookings/staff-log/route';
import {GET as history} from '../../src/app/api/admin/history/route';
import {GET as feed} from '../../src/app/api/admin/activity/route';
import {POST as takeover} from '../../src/app/api/admin/chats/takeover/route';
import {csvCell} from '../../src/lib/crm/csv';
import {dateBoundary,displayTime} from '../../src/lib/crm/time';
import {seal,unseal} from '../../src/lib/crm/outbox';
type Login={cookie:string;csrf:string;id:string};
async function login(email:string,password:string):Promise<Login>{const r=await adminAuth(new Request(crmConfig().adminOrigin+'/api/admin/auth/login',{method:'POST',headers:{origin:crmConfig().adminOrigin,'content-type':'application/json'},body:JSON.stringify({email,password})}));const data=await r.json();assert.equal(r.status,200,data.error);return {cookie:r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; '),csrf:data.csrfToken,id:data.user.id};}
function request(user:Login,path:string,method='GET',body?:unknown,snapshot:Record<string,number>={},key?:string){return new NextRequest(crmConfig().adminOrigin+path,{method,headers:{cookie:user.cookie,origin:crmConfig().adminOrigin,'x-csrf-token':user.csrf,'content-type':'application/json','x-crm-versions':JSON.stringify(snapshot),...(key?{'idempotency-key':key}:{})},...(body?{body:JSON.stringify(body)}:{})});}
async function main(){
 assert(localCrm());await prisma.crmRateLimit.deleteMany();const dev=await login('imzeeshankhann@gmail.com','Cedar lantern! 77 violet harbor'),studio=await login('jojanylavalle@icloud.com','Cedar lantern! 76 violet harbor');
 await prisma.booking.update({where:{id:'crm-fixture-booking'},data:{status:'PENDING'}});
 const initial=await (await listBookings(request(dev,'/api/admin/bookings'))).json();const snapshot=initial.__crmVersions;assert(typeof snapshot['Booking:crm-fixture-booking']==='number');
 const response=await patchBooking(request(dev,'/api/admin/bookings','PATCH',{bookingId:'crm-fixture-booking',status:'CONTACTED',actorEmail:'forged@example.invalid'},snapshot));assert.equal(response.status,200,await response.clone().text());
 const stale=await patchBooking(request(studio,'/api/admin/bookings','PATCH',{bookingId:'crm-fixture-booking',status:'CONFIRMED'},snapshot));assert.equal(stale.status,409);assert.equal((await prisma.booking.findUniqueOrThrow({where:{id:'crm-fixture-booking'}})).status,'CONTACTED');
 const event=await prisma.auditEvent.findFirstOrThrow({where:{requestId:response.headers.get('x-request-id')!},orderBy:{occurredAt:'desc'}});assert.equal(event.actorEmail,'imzeeshankhann@gmail.com');assert.equal(event.actorId,dev.id);assert(event.actorDevBadge);
 const key=randomUUID(),body={customerName:'Local idempotency fixture '+key,serviceId:'crm-fixture-service',preferredDate:'2099-02-15',preferredTime:'10:00 AM',email:'local-crm@example.invalid',phone:'+15555550100'};
 const first=await createBooking(request(dev,'/api/admin/bookings','POST',body,{},key));assert.equal(first.status,201);const created=await first.json();const replay=await createBooking(request(dev,'/api/admin/bookings','POST',body,{},key));assert.equal(replay.status,201);assert.equal((await replay.json()).booking.id,created.booking.id);assert.equal(await prisma.booking.count({where:{guestName:body.customerName}}),1);
 const wrongKey=await createBooking(request(dev,'/api/admin/bookings','POST',{...body,customerName:'Different payload'}, {},key));assert.equal(wrongKey.status,409);
 const note=await addNote(request(dev,'/api/admin/bookings/staff-log','POST',{bookingId:created.booking.id,text:'Local history fixture '+key,label:'QA'}));assert.equal(note.status,200);const noteData=await note.json();const row=noteData.booking.staffLogs.find((n:{text:string})=>n.text.includes(key));assert(row);
 const removed=await deleteNote(request(dev,'/api/admin/bookings/staff-log?'+new URLSearchParams({logId:row.id,bookingId:created.booking.id}),'DELETE',undefined,noteData.__crmVersions));assert.equal(removed.status,200);
 let record=await history(request(dev,'/api/admin/history?'+new URLSearchParams({entityType:'Booking',entityId:created.booking.id})));assert.equal(record.status,200);let records=await record.json();assert(records.events.some((e:{entityId:string;action:string})=>e.entityId===row.id&&e.action.endsWith('delete')));
 const fresh=await (await listBookings(request(dev,'/api/admin/bookings'))).json(),before=await prisma.booking.findUniqueOrThrow({where:{id:created.booking.id}});const count=await prisma.outboxJob.count();
 await prisma.$executeRawUnsafe(`ALTER TABLE crm_outbox_jobs ADD CONSTRAINT crm_gate_outbox_reject CHECK (kind <> 'EMAIL') NOT VALID`);
 try{const failed=await patchBooking(request(dev,'/api/admin/bookings','PATCH',{bookingId:created.booking.id,status:'CONFIRMED'},fresh.__crmVersions));assert(failed.status>=400);}finally{await prisma.$executeRawUnsafe('ALTER TABLE crm_outbox_jobs DROP CONSTRAINT crm_gate_outbox_reject');}
 assert.equal((await prisma.booking.findUniqueOrThrow({where:{id:created.booking.id}})).status,before.status);assert.equal(await prisma.outboxJob.count(),count);
 const conv=await prisma.chatConversation.create({data:{guestName:'Local takeover fixture'}});const taken=await takeover(request(dev,'/api/admin/chats/takeover','POST',{conversationId:conv.id,agentName:'Forged operator'}, {['ChatConversation:'+conv.id]:conv.version}));assert.equal(taken.status,200);assert.equal((await prisma.chatConversation.findUniqueOrThrow({where:{id:conv.id}})).takenOverBy,'Local Zeeshan');
 const current=await (await listBookings(request(dev,'/api/admin/bookings'))).json();const deleted=await deleteBooking(request(dev,'/api/admin/bookings?id='+created.booking.id,'DELETE',undefined,current.__crmVersions));assert.equal(deleted.status,200,await deleted.clone().text());record=await history(request(dev,'/api/admin/history?'+new URLSearchParams({entityType:'Booking',entityId:created.booking.id})));records=await record.json();assert(records.events.some((e:{action:string})=>e.action==='booking.delete'));
 const activity=await feed(request(dev,'/api/admin/activity?actor=imzeeshankhann%40gmail.com'));assert.equal(activity.status,200);const data=await activity.json();assert(data.events.some((e:{devBadge:boolean})=>e.devBadge));assert(data.events.every((e:{actorEmail:string})=>e.actorEmail==='imzeeshankhann@gmail.com'));
 assert.equal(dateBoundary('2026-03-09','America/Los_Angeles').getTime()-dateBoundary('2026-03-08','America/Los_Angeles').getTime(),23*3600000);assert(displayTime('2026-12-10T18:04:22Z','America/Los_Angeles').includes('10:04:22'));assert(displayTime('2026-12-10T18:04:22Z','Asia/Karachi').includes('11:04:22'));
 assert(csvCell('=1+1').startsWith('"\''));const bytes=Buffer.from('Local PDF fixture');assert(Buffer.isBuffer(unseal<{content:Buffer}>(seal({content:bytes})).content));
 const coverage=JSON.parse(fs.readFileSync('artifacts/crm-local/route-instrumentation.json','utf8'));assert(coverage.length>=104);assert(!fs.readFileSync('src/lib/adminAuth.ts','utf8').includes('jwtVerify'));
 const result={gate:'G5',scope:'LOCAL',result:'PASS',at:new Date().toISOString(),instrumentedRouteFiles:coverage.length,httpMethods:coverage.reduce((n:number,r:{methods:string[]})=>n+r.methods.length,0),namedAttribution:true,forgedActorIgnored:true,staleEditConflict:true,idempotentSubmission:true,deletedNoteAndRecordHistoryRetained:true,outboxFailureRollsBackBusinessChange:true,activityFiltering:true,csvFormulaProtection:true,utcLosAngelesKarachiAndDst:true,binaryAttachmentsPreserved:true,deferred:['Production notification delivery','Operational volume and retention review']};fs.writeFileSync('artifacts/crm-local/g5.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
