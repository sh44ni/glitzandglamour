// Calendar regression suite. Database scenarios run only against the guarded
// disposable local database and roll their fixtures back.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { addDaysYmd, minutesToTime12, normalizeDateYmd, timeToMinutes } from '../src/lib/availability';
import { localCrm } from '../src/lib/crm/config';

assert(localCrm(), 'Calendar regression tests require the disposable local database');
assert.equal(normalizeDateYmd('2026-11-6'), '2026-11-06');
assert.equal(normalizeDateYmd('11/6/2026'), '2026-11-06');
assert.equal(normalizeDateYmd('2026-02-30'), null);
assert.equal(addDaysYmd('2026-11-30', 1), '2026-12-01');
assert.equal(timeToMinutes('1:00 PM'), 780);
assert.equal(timeToMinutes('13:00'), 780);
assert.equal(timeToMinutes('13:00 PM'), -1);
assert.equal(minutesToTime12(780), '1:00 PM');
for (const script of ['check-kitty-calendar.ts', 'check-kitty-closing.ts', 'check-kitty-guard.ts']) {
    const result = spawnSync(process.execPath, [resolve('node_modules/tsx/dist/cli.mjs'), resolve('tools', script)], { env: process.env, stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exit(result.status || 1);
}
console.log('Calendar regression suite passed.');
