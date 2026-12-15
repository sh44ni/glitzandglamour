import assert from 'node:assert/strict';
import { checkSlotAvailable, getDayAvailability } from '../src/lib/availability';
import { prisma } from '../src/lib/prisma';
import { localCrm } from '../src/lib/crm/config';

async function main() {
    assert(localCrm(), 'Only the disposable local database may be used');
    const day = '2099-11-19';
    const availability = await getDayAvailability(day, { durationMins: 60 });
    assert.equal(availability.blocked, false);
    assert.equal(availability.availableSlots.includes('6:00 PM'), true);
    assert.equal(availability.availableSlots.includes('6:30 PM'), false);
    assert.equal(availability.slots.find(slot => slot.time === '7:00 PM')?.available, false);
    assert.equal((await checkSlotAvailable(day, '6:00 PM', 60)).ok, true);
    assert.equal((await checkSlotAvailable(day, '6:01 PM', 60)).ok, false);
    assert.equal((await checkSlotAvailable(day, '6:00 PM', 90)).ok, false);
    console.log('Closing-time boundary checks passed.');
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
