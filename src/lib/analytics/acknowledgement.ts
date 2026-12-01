import type { LeadType } from './contract';
type Emitter = { lead: (type: LeadType, receipt: string) => boolean };

/** Validate the business acknowledgement independently of optional analytics. */
export function acknowledgedLead(type: LeadType, value: unknown): { receipt: string | null } | null {
  if (!value || typeof value !== 'object') return null;
  const body = value as Record<string, unknown>;
  const id = type === 'booking_request' ? body.bookingId : body.id;
  if (body.success !== true || typeof id !== 'string' || !id.trim()) return null;
  return { receipt: typeof body.analyticsReceipt === 'string' && /^lead_[a-f0-9]{32}$/.test(body.analyticsReceipt) ? body.analyticsReceipt : null };
}
export function emitAcknowledgedLead(emitter: Emitter, type: LeadType, value: unknown): boolean {
  const acknowledged = acknowledgedLead(type, value);
  if (!acknowledged?.receipt) return false;
  try { return emitter.lead(type, acknowledged.receipt); } catch { return false; }
}
