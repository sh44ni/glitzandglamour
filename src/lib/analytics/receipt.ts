import { createHash } from 'node:crypto';
import type { LeadType } from './contract';

/** Stable analytics-only identifier. Never grants access to a business record. */
export function leadReceipt(type: LeadType, recordId: string): string {
  return 'lead_' + createHash('sha256').update(type + ':' + recordId).digest('hex').slice(0, 32);
}
