type Outcome = 'legacy_start' | 'legacy_ignored' | 'invalid' | 'conflict' | 'unavailable';
let windowStart = Date.now();
let counts: Partial<Record<Outcome, number>> = {};

/** Bounded process-level diagnostics; never include request bodies, IPs or IDs. */
export function measurementOutcome(outcome: Outcome): void {
  const now = Date.now();
  if (now - windowStart >= 60_000) { counts = {}; windowStart = now; }
  const count = (counts[outcome] || 0) + 1;
  counts[outcome] = count;
  if (count === 1 || count % 100 === 0)
    console.info('[measurement]', { windowStart: new Date(windowStart).toISOString(), outcome, count });
}
