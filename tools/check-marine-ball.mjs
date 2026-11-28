// Focused self-check for Marine Ball popup automation and admin booking tagging.
// Usage: node --experimental-strip-types tools/check-marine-ball.mjs
import assert from 'node:assert/strict';
import {
    MARINE_BALL_SERVICE_ID,
    MARINE_BALL_SERVICE,
    isMarineBallPopupActive,
    isMarineBallPopupPath,
    isMarineBallBooking,
} from '../src/lib/marineBall.ts';
import { getSpecialEventBySlug } from '../src/data/specialEventsDetailed.ts';

// 1. Automated Dec 31 PST cutoff
assert.equal(isMarineBallPopupActive(new Date('2026-12-31T23:59:59-08:00').getTime()), true);
assert.equal(isMarineBallPopupActive(new Date('2027-01-01T00:00:00-08:00').getTime()), false);
assert.equal(isMarineBallPopupActive(new Date('2027-01-02T12:00:00-08:00').getTime()), false);

// 2. Popup only activates on homepage and special-events routes
assert.equal(isMarineBallPopupPath('/'), true);
assert.equal(isMarineBallPopupPath('/special-events'), true);
assert.equal(isMarineBallPopupPath('/special-events/marine-ball'), true);
assert.equal(isMarineBallPopupPath('/book'), false);
assert.equal(isMarineBallPopupPath('/admin/bookings'), false);
assert.equal(isMarineBallPopupPath(null), false);

// 3. Dedicated service metadata matches $200+ formal package
assert.equal(MARINE_BALL_SERVICE.id, MARINE_BALL_SERVICE_ID);
assert.equal(MARINE_BALL_SERVICE.priceFrom, 200);
assert.equal(MARINE_BALL_SERVICE.category, 'special-events');

// 4. Admin panel & alert tagging helper
assert.equal(isMarineBallBooking({ serviceId: MARINE_BALL_SERVICE_ID }), true);
assert.equal(isMarineBallBooking({ service: { category: 'special-events', name: 'Formal Glam' } }), true);
assert.equal(isMarineBallBooking({ additionalServiceIds: `gelx,${MARINE_BALL_SERVICE_ID}` }), true);
assert.equal(isMarineBallBooking({ service: { name: 'Marine Ball / Formal Event Hair + Makeup' } }), true);
assert.equal(isMarineBallBooking({ service: { id: 'gelx', category: 'nails', name: 'GelX' } }), false);
assert.equal(isMarineBallBooking(null), false);

// 5. Marine Ball SEO landing page + aliases resolve
const page = getSpecialEventBySlug('marine-ball');
assert.ok(page, 'Expected marine-ball SEO config');
assert.equal(getSpecialEventBySlug('marine-corps-ball')?.slug, 'marine-ball');
assert.ok(page.seoDescription.toLowerCase().includes('camp pendleton'));

console.log('✓ All Marine Ball & popup automation checks passed.');
