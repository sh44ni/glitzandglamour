import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { signMobileToken } from '../../src/lib/mobileAuth';

const base=process.argv[2]||'http://127.0.0.1:3210';
const label=process.argv[3]||'baseline-business';
if(!/^http:\/\/(127\.0\.0\.1|localhost):32\d\d$/.test(base)||!process.env.DATABASE_URL?.includes('127.0.0.1:55432/glitz_seo_fixture'))throw Error('Isolated business check guard');
const db=new PrismaClient();
async function main(){
 const stamp=Date.now().toString();const guestDate='2099-01-15',authDate='2099-01-16';
 await db.bookingConsent.deleteMany({where:{booking:{preferredDate:{in:[guestDate,authDate]}}}});await db.notificationLog.deleteMany({where:{booking:{preferredDate:{in:[guestDate,authDate]}}}});await db.booking.deleteMany({where:{preferredDate:{in:[guestDate,authDate]}}});
 const cases: {name:string;status:number;success?:boolean}[]=[];
 async function post(url:string,body:unknown,token?:string){const r=await fetch(base+url,{method:'POST',headers:{'content-type':'application/json','x-forwarded-for':'192.0.2.'+(10+cases.length),...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});return {status:r.status,data:await r.json()};}
 const input={serviceId:'manicure',preferredDate:guestDate,preferredTime:'10:00 AM',guestName:'Disposable Fixture',guestEmail:`guest-${stamp}@example.invalid`,guestPhone:'2025550101',waiverConsent:true,policyConsent:true};
 let r=await post('/api/bookings',input);assert.equal(r.status,201,JSON.stringify(r));assert.equal(r.data.success,true);cases.push({name:'guest booking',status:r.status,success:true});
 r=await post('/api/bookings',input);assert.equal(r.status,409);cases.push({name:'conflict rejected',status:r.status});
 r=await post('/api/bookings',{...input,preferredDate:authDate,waiverConsent:false});assert.equal(r.status,400);cases.push({name:'policy consent required',status:r.status});
 const token=await signMobileToken({sub:'seo-fixture-user',email:'fixture@example.invalid',type:'access'},600);
 r=await post('/api/bookings',{...input,preferredDate:authDate,guestEmail:undefined},token);assert.equal(r.status,201,JSON.stringify(r));const saved=await db.booking.findUniqueOrThrow({where:{id:r.data.bookingId}});assert.equal(saved.userId,'seo-fixture-user');cases.push({name:'authenticated booking',status:r.status,success:true});
 r=await post('/api/special-events-inquiry',{firstName:'Fixture',lastName:'Only',email:'inquiry@example.invalid',phone:'2025550102',eventType:'Wedding',eventDate:'2099-01-17',guestCount:'2',location:'Fixture location',services:['Hair'],onLocation:'studio'});assert.equal(r.status,200,JSON.stringify(r));assert.equal(r.data.success,true);cases.push({name:'inquiry acknowledged',status:r.status,success:true});
 fs.writeFileSync(path.join('artifacts/seo-remediation/2026-12-01',label+'.json'),JSON.stringify({environment:'disposable database, notification sinks',cases},null,2));console.log('Business API checks passed',cases.length);
}
main().finally(()=>db.$disconnect());

