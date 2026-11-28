// Self-check for calendar availability, blocked dates, manual blocks, past times, and service duration overlaps.
// Usage: npx tsx tools/check-availability-logic.ts
import assert from 'node:assert/strict';
import { prisma } from '../src/lib/prisma';
import {
    normalizeDateYmd,
    addDaysYmd,
    timeToMinutes,
    minutesToTime12,
    getPacificNow,
    getDayAvailability,
    checkSlotAvailable,
} from '../src/lib/availability';
import { executeTool } from '../src/lib/chatTools';

// 1. Pure helpers: date normalization & time parsing
assert.equal(normalizeDateYmd('2026-11-6'), '2026-11-06');
assert.equal(normalizeDateYmd(' 2026/11/15 '), '2026-11-15');
assert.equal(normalizeDateYmd('11/6/2026'), '2026-11-06');
assert.equal(normalizeDateYmd('2026-02-30'), null);
assert.equal(normalizeDateYmd('November 20, 2026'), null);
assert.equal(normalizeDateYmd(''), null);
assert.equal(addDaysYmd('2026-11-30', 1), '2026-12-01');

assert.equal(timeToMinutes('1:00 PM'), 780);
assert.equal(timeToMinutes('13:00'), 780);
assert.equal(timeToMinutes('13:00 PM'), -1);
assert.equal(timeToMinutes('12:60 PM'), -1);
assert.equal(minutesToTime12(780), '1:00 PM');

type MutableDelegate = Record<string, (...args: never[]) => unknown>;

async function runDeterministicCalendarChecks() {
    const D_BLOCKED = '2099-11-15';
    const D_MANUAL_FULL = '2099-11-16';
    const D_OCCUPIED = '2099-11-17';

    const mockBlocked = [{ date: D_BLOCKED, reason: 'QA Closed Day' }];
    const mockManualBlocks = [
        { date: D_MANUAL_FULL, startTime: '09:00', endTime: '19:00', reason: 'QA Full Day Block' },
        { date: D_OCCUPIED, startTime: '16:00', endTime: '17:00', reason: 'QA Break' },
    ];
    const mockService = {
        id: 'gelx',
        slug: 'gel-x',
        name: 'Gel-X Extensions',
        priceLabel: '$60+',
        durationMins: 75,
        isActive: true,
    };
    const mockBookings = [
        {
            id: 'b-existing-1',
            preferredDate: D_OCCUPIED,
            preferredTime: '1:00 PM',
            status: 'CONFIRMED',
            serviceId: mockService.id,
            additionalServiceIds: null,
            serviceSchedules: null,
            service: { id: mockService.id, slug: mockService.slug, name: mockService.name, durationMins: 75 },
        },
        {
            id: 'b-multiday-schedule',
            preferredDate: '2099-11-20',
            preferredTime: '10:00 AM',
            status: 'PENDING',
            serviceId: 'acrylic-set',
            additionalServiceIds: 'gelx',
            serviceSchedules: { gelx: { date: D_OCCUPIED, time: '9:00 AM' } },
            service: { id: 'acrylic-set', slug: 'acrylic-full-set', name: 'Acrylic Full Set', durationMins: 90 },
        },
    ];

    let bookingCreateCalls = 0;

    const blockedDelegate = prisma.blockedDate as unknown as MutableDelegate;
    const manualDelegate = prisma.manualBlock as unknown as MutableDelegate;
    const bookingDelegate = prisma.booking as unknown as MutableDelegate;
    const serviceDelegate = prisma.service as unknown as MutableDelegate;

    const orig = {
        blockedFindUnique: blockedDelegate.findUnique,
        blockedFindMany: blockedDelegate.findMany,
        manualFindMany: manualDelegate.findMany,
        bookingFindMany: bookingDelegate.findMany,
        bookingCreate: bookingDelegate.create,
        serviceFindFirst: serviceDelegate.findFirst,
    };

    try {
        blockedDelegate.findUnique = async ({ where }: { where?: { date?: string } }) =>
            mockBlocked.find(b => b.date === where?.date) || null;
        blockedDelegate.findMany = async ({ where }: { where?: { date?: { gte?: string } } }) => {
            const gte = where?.date?.gte;
            return mockBlocked.filter(b => !gte || b.date >= gte);
        };
        manualDelegate.findMany = async ({ where }: { where?: { date?: string | { gte?: string } } }) => {
            const d = where?.date;
            if (d && typeof d === 'object' && d.gte) {
                return mockManualBlocks.filter(m => m.date >= d.gte!);
            }
            return mockManualBlocks.filter(m => !d || m.date === d);
        };
        bookingDelegate.findMany = async ({
            where,
        }: {
            where?: { preferredDate?: string | { not?: string } };
        }) => {
            const pd = where?.preferredDate;
            if (pd && typeof pd === 'object' && pd.not) {
                return mockBookings.filter(b => b.preferredDate !== pd.not && b.serviceSchedules);
            }
            return mockBookings.filter(b => b.preferredDate === pd);
        };
        bookingDelegate.create = async () => {
            bookingCreateCalls++;
            throw new Error('Unexpected booking.create during blocked/conflict check');
        };
        serviceDelegate.findFirst = async () => mockService;

        // 2. Scenario A: Full-day BlockedDate blocks availability & create_booking (even with spaces/slashes)
        const availBlocked = await getDayAvailability(D_BLOCKED);
        assert.equal(availBlocked.blocked, true);
        assert.equal(availBlocked.available, false);
        assert.equal(availBlocked.availableSlots.length, 0);

        const slotBlockedSlash = await checkSlotAvailable('11/15/2099', '2:00 PM', 75);
        assert.equal(slotBlockedSlash.ok, false);

        const kittyAvailBlocked = await executeTool('check_availability', { date: D_BLOCKED }, {});
        const kittyAvailBlockedJson = JSON.parse(kittyAvailBlocked.result);
        assert.equal(kittyAvailBlockedJson.available, false);
        assert.equal(kittyAvailBlockedJson.blocked, true);
        assert.ok(kittyAvailBlockedJson.nextAvailableDate?.date > D_BLOCKED);

        const kittyCreateOnBlocked = await executeTool(
            'create_booking',
            {
                serviceId: mockService.id,
                date: ' 2099-11-15 ',
                time: '2:00 PM',
                guestName: 'QA Intruder',
                guestPhone: '5551112222',
            },
            {}
        );
        const createBlockedJson = JSON.parse(kittyCreateOnBlocked.result);
        assert.equal(createBlockedJson.blocked, true);

        // 3. Scenario B: Full-day ManualBlock (09:00-19:00) blocks ALL slots including 7:00 PM & shows in get_blocked_dates
        const availManualFull = await getDayAvailability(D_MANUAL_FULL);
        assert.equal(availManualFull.available, false);
        assert.equal(availManualFull.availableSlots.length, 0);
        assert.equal(availManualFull.slots.find(s => s.time === '7:00 PM')?.available, false);

        const blockedListRes = await executeTool('get_blocked_dates', { from: '2099-11-01' }, {});
        const blockedListJson = JSON.parse(blockedListRes.result);
        assert.ok(blockedListJson.blockedDates.some((b: { date: string }) => b.date === D_BLOCKED));
        assert.ok(
            blockedListJson.manualBlocks.some(
                (b: { date: string; isFullDay: boolean }) => b.date === D_MANUAL_FULL && b.isFullDay
            )
        );

        const createOnManualFull = await executeTool(
            'create_booking',
            {
                serviceId: mockService.id,
                date: D_MANUAL_FULL,
                time: '7:00 PM',
                guestName: 'QA Late',
                guestPhone: '5551112222',
            },
            {}
        );
        assert.equal(JSON.parse(createOnManualFull.result).fullyUnavailable, true);

        // 4. Scenario C: Occupied windows (direct + multi-day serviceSchedules + manual block), off-grid times, & duration overlaps
        const availOcc75 = await getDayAvailability(D_OCCUPIED, { durationMins: 75 });
        assert.equal(availOcc75.available, true);
        assert.ok(availOcc75.occupiedWindows.includes('9:00 AM – 10:15 AM'), 'Multi-day serviceSchedule reflected');
        assert.ok(availOcc75.occupiedWindows.includes('1:00 PM – 2:15 PM'));
        assert.ok(availOcc75.occupiedWindows.includes('4:00 PM – 5:00 PM'));
        assert.equal(availOcc75.availableSlots.includes('12:30 PM'), false, '12:30 PM 75m overlaps 1:00 PM');
        assert.equal(availOcc75.availableSlots.includes('1:00 PM'), false);
        assert.equal(availOcc75.availableSlots.includes('4:00 PM'), false);
        assert.equal(availOcc75.availableSlots.includes('2:30 PM'), true);

        const checkOffGrid = await checkSlotAvailable(D_OCCUPIED, '1:10 PM', 75);
        assert.equal(checkOffGrid.ok, false);
        const checkMultiSchedConflict = await checkSlotAvailable(D_OCCUPIED, '9:30 AM', 75);
        assert.equal(checkMultiSchedConflict.ok, false);
        const checkDurationConflict = await checkSlotAvailable(D_OCCUPIED, '12:30 PM', 75);
        assert.equal(checkDurationConflict.ok, false);
        const checkShortFits = await checkSlotAvailable(D_OCCUPIED, '12:30 PM', 30);
        assert.equal(checkShortFits.ok, true);
        const checkOpenAfternoon = await checkSlotAvailable(D_OCCUPIED, '2:30 PM', 75);
        assert.equal(checkOpenAfternoon.ok, true);

        const createConflict = await executeTool(
            'create_booking',
            {
                serviceId: mockService.id,
                date: D_OCCUPIED,
                time: '12:30 PM',
                guestName: 'QA Overlap',
                guestPhone: '5551112222',
            },
            {}
        );
        assert.equal(JSON.parse(createConflict.result).conflict, true);
        assert.equal(bookingCreateCalls, 0);

        // 5. Past dates & past times today (Pacific time)
        const pastCheck = await checkSlotAvailable('2020-01-10', '2:00 PM');
        assert.equal(pastCheck.ok, false);
        const { today, currentMinutes } = getPacificNow();
        const todayAvail = await getDayAvailability(today);
        for (const s of todayAvail.slots) {
            if (s.minutes <= currentMinutes) {
                assert.equal(s.available, false, `Past slot ${s.time} today should not be available`);
            }
        }
    } finally {
        blockedDelegate.findUnique = orig.blockedFindUnique;
        blockedDelegate.findMany = orig.blockedFindMany;
        manualDelegate.findMany = orig.manualFindMany;
        bookingDelegate.findMany = orig.bookingFindMany;
        bookingDelegate.create = orig.bookingCreate;
        serviceDelegate.findFirst = orig.serviceFindFirst;
        await prisma.$disconnect();
    }
}

runDeterministicCalendarChecks()
    .then(() => console.log('✓ All availability, calendar block, overlap, and Kitty tool checks passed.'))
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
