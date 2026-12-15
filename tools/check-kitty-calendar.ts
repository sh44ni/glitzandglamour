import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { prisma } from '../src/lib/prisma';
import { localCrm } from '../src/lib/crm/config';
import { checkSlotAvailable, getDayAvailability, getPacificNow } from '../src/lib/availability';
import { bookingConfirmation, executeTool } from '../src/lib/chatTools';

async function main() {
    assert(localCrm(), 'Only the disposable local database may be used');
    assert.deepEqual(getPacificNow(new Date('2026-03-08T09:59:00Z')), { today: '2026-03-08', currentMinutes: 119 });
    assert.deepEqual(getPacificNow(new Date('2026-03-08T10:00:00Z')), { today: '2026-03-08', currentMinutes: 180 });
    assert.deepEqual(getPacificNow(new Date('2026-11-01T08:59:00Z')), { today: '2026-11-01', currentMinutes: 119 });
    assert.deepEqual(getPacificNow(new Date('2026-11-01T09:00:00Z')), { today: '2026-11-01', currentMinutes: 60 });
    const token = randomUUID();
    const serviceId = `calendar-check-${token}`;
    const unknownDurationId = `calendar-unknown-${token}`;
    const extraServiceId = `calendar-extra-${token}`;
    const blockedDate = '2098-10-01';
    const occupiedDate = '2098-10-02';
    const rollback = new Error('Expected transaction rollback');
    try {
        await prisma.$transaction(async () => {
            await prisma.service.create({ data: { id: serviceId, name: `Calendar fixture ${token}`, category: 'nails', priceFrom: 1, priceLabel: '$1', durationMins: 75 } });
            await prisma.service.create({ data: { id: unknownDurationId, name: `Unknown duration ${token}`, category: 'nails', priceFrom: 1, priceLabel: '$1' } });
            await prisma.service.create({ data: { id: extraServiceId, name: `Extra service ${token}`, category: 'nails', priceFrom: 1, priceLabel: '$1', durationMins: 120 } });
            await prisma.blockedDate.create({ data: { date: blockedDate, reason: 'Local fixture' } });
            await prisma.manualBlock.create({ data: { date: occupiedDate, startTime: '16:00', endTime: '17:00', reason: 'Local fixture' } });
            await prisma.booking.create({ data: { serviceId, preferredDate: occupiedDate, preferredTime: '1:00 PM', status: 'PENDING', inspoImageUrls: [] } });
            await prisma.booking.create({ data: { serviceId, additionalServiceIds: extraServiceId, preferredDate: '2098-10-03', preferredTime: '12:00 PM', status: 'PENDING', inspoImageUrls: [] } });
            await prisma.booking.create({ data: { serviceId, preferredDate: '2098-10-04', preferredTime: '10:00 AM', status: 'PENDING', inspoImageUrls: [], serviceSchedules: { [extraServiceId]: { date: '2098-10-05', time: '1:00 PM' } } } });

            assert.equal((await getDayAvailability(blockedDate, { durationMins: 75 })).available, false);
            const blocked = JSON.parse((await executeTool('check_availability', { date: blockedDate, serviceId }, {})).result);
            assert.equal(blocked.blocked, true);
            const blockList = JSON.parse((await executeTool('get_blocked_dates', { from: blockedDate }, {})).result);
            assert(blockList.blockedDates.some((block: { date: string }) => block.date === blockedDate));
            const day = await getDayAvailability(occupiedDate, { durationMins: 75 });
            assert.equal(day.availableSlots.includes('12:30 PM'), false);
            assert.equal(day.availableSlots.includes('2:30 PM'), true);
            assert.equal(day.availableSlots.includes('4:00 PM'), false);
            assert.equal((await checkSlotAvailable(occupiedDate, '12:30 PM', 75)).ok, false);
            assert.equal((await checkSlotAvailable(occupiedDate, '12:30 PM', 30)).ok, true);
            assert.equal((await checkSlotAvailable(occupiedDate, '4:00 PM', 75)).ok, false);
            assert.equal((await checkSlotAvailable(occupiedDate, '7:00 PM', 30)).ok, false);
            assert.equal((await checkSlotAvailable('2020-01-10', '2:00 PM', 30)).ok, false);
            const now = getPacificNow();
            const today = await getDayAvailability(now.today, { durationMins: 30 });
            assert(today.slots.filter(slot => slot.minutes <= now.currentMinutes).every(slot => !slot.available));
            assert.equal((await checkSlotAvailable('2098-10-03', '3:00 PM', 30)).ok, false, 'Additional service duration must be respected');
            assert.equal((await checkSlotAvailable('2098-10-03', '3:15 PM', 30)).ok, true, 'Adjacent appointment may begin when all services finish');
            assert.equal((await checkSlotAvailable('2098-10-05', '2:30 PM', 30)).ok, false, 'Moved service uses its live duration');
            assert.equal((await checkSlotAvailable('2098-10-05', '3:00 PM', 30)).ok, true, 'Time after a moved service remains available');
            const missingService = JSON.parse((await executeTool('check_availability', { date: occupiedDate }, {})).result);
            assert(missingService.error);
            const unknownDuration = JSON.parse((await executeTool('check_availability', { date: occupiedDate, serviceId: unknownDurationId }, {})).result);
            assert.match(unknownDuration.error, /duration/i);
            const args = { serviceId, date: occupiedDate, time: '2:30 PM', guestName: 'Fixture Person', guestPhone: '2025550101', notes: 'Decide details in person' };
            const review = await bookingConfirmation(args);
            assert.match(review.text || '', /Does that look correct\?$/);
            assert.equal(review.normalized?.serviceId, serviceId);
            assert((await bookingConfirmation({ ...args, notes: '' })).error);
            assert((await bookingConfirmation({ ...args, time: '7:00 PM' })).error);
            assert((await bookingConfirmation({ ...args, serviceId: unknownDurationId })).error);
            throw rollback;
        });
        throw new Error('Expected fixture transaction to roll back');
    } catch (error) {
        if (error !== rollback) throw error;
    }
    assert.equal(await prisma.service.findUnique({ where: { id: serviceId } }), null);
    console.log('Calendar blocks, duration, past date, closing and rollback checks passed.');
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
