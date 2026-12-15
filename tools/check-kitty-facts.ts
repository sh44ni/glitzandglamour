import assert from 'node:assert/strict';
import { executeTool, selectKittyTools, TOOL_DEFINITIONS } from '../src/lib/chatTools';
import { POLICY_FACTS } from '../src/lib/studioPolicies';
import { MARINE_BALL_SERVICE_ID, publicMarineBallService } from '../src/lib/marineBall';

async function main() {
    const services = JSON.parse((await executeTool('get_services', {}, {})).result);
    assert(!services.services && services.categories.includes('nails'));
    const marine = JSON.parse((await executeTool('get_special_events', { eventType: 'marine' }, {})).result);
    assert.equal(marine.matchedEvent.slug, 'marine-ball');
    assert.match(marine.bookingAndInquiry.pricing, /\$200/);
    for (const eventType of ['prom', 'homecoming', 'gala']) {
        const result = JSON.parse((await executeTool('get_special_events', { eventType }, {})).result);
        assert.notEqual(result.matchedEvent?.slug, 'marine-ball');
        assert.match(result.pricing, /\$185/);
    }
    for (const eventType of ['an event', 'wedding or marine ball', 'prom or marine ball']) {
        const result = JSON.parse((await executeTool('get_special_events', { eventType }, {})).result);
        assert.equal(result.pricing, undefined);
        assert.match(result.message, /clarify/i);
    }
    assert(POLICY_FACTS.some(f => f.includes('Venmo') && f.includes('Zelle') && !f.includes('Apple Pay')));
    const legacy = { id: MARINE_BALL_SERVICE_ID, name: 'Marine Ball / Formal Event Hair + Makeup', description: 'Prom, Homecoming and formal events' };
    const corrected = publicMarineBallService(legacy);
    assert.equal(corrected.name, 'Marine Ball Hair + Makeup');
    assert.doesNotMatch(corrected.description, /prom|homecoming/i);
    assert.equal(legacy.name, 'Marine Ball / Formal Event Hair + Makeup', 'Historical record is not mutated');
    assert.equal(publicMarineBallService({ ...legacy, name: 'An owner-edited label' }).name, 'An owner-edited label');
    const names = (text: string, booking = false) => selectKittyTools(text, booking).map(tool => tool.function.name);
    assert(names('hello').length < TOOL_DEFINITIONS.length);
    assert(names('hello').includes('check_availability'));
    assert(!names('hello').includes('save_booking_discovery_source'));
    assert(names('I found you on Google', true).includes('save_booking_discovery_source'));
    assert(names('What do your reviews say?').includes('get_reviews_summary'));
    assert(names('How do loyalty stamps work?').includes('get_loyalty_info'));
    console.log('Kitty fact and event checks passed.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
