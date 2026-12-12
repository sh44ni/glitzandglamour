import assert from 'node:assert/strict';
import {prisma} from '../../src/lib/prisma';
import {localCrm} from '../../src/lib/crm/config';
import {readActivity} from '../../src/lib/crm/activityRead';
import {activityPhrase,activityStatus,readableValue,browserDeviceLabel,changedFields} from '../../src/lib/crm/activityLabels';
async function main(){
  assert(localCrm());
  const logins=await readActivity(new URLSearchParams({q:'signed in'}));assert(logins.events.length);assert(logins.events.every(event=>event.action==='auth.login'),'Visible login phrase must find stored login events');
  const appointments=await readActivity(new URLSearchParams({area:'appointments'}));assert(appointments.events.length);assert(appointments.events.every(event=>['Booking','StaffBookingLog','BookingConsent'].includes(event.entityType||'')));
  assert.equal(readableValue('IN_TALKS'),'Discussing details');assert.equal(readableValue('[restricted]'),'Private information');
  assert.equal(activityStatus({action:'notification.unknown',actorType:'SYSTEM_JOB',outcome:'FAILURE'}).label,'Needs checking');
  assert.equal(activityPhrase({action:'notification.delivered',actorType:'SYSTEM_JOB',metadata:{kind:'REVALIDATE'}}),'finished a website refresh');
  assert.equal(activityStatus({action:'notification.delivered',actorType:'SYSTEM_JOB',metadata:{kind:'REVALIDATE'}}).label,'Completed');
  assert.equal(browserDeviceLabel('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0 Safari/537.36'),'Chrome on Windows');
  assert.deepEqual(changedFields({id:'x',status:'PENDING',notes:'Old'},{id:'x',status:'CONFIRMED'}),['status','notes']);
  console.log('PASS: human-language search, area filters, delivery wording, private-value masking and readable device names');
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error.message);process.exit(1);});
