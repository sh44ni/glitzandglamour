export const CAMPAIGN_KEYS = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'] as const;
export type Campaign = Partial<Record<typeof CAMPAIGN_KEYS[number], string>>;
export function gaCampaign(campaign: Campaign): Record<string, string> {
  const names = { utm_source: 'campaign_source', utm_medium: 'campaign_medium', utm_campaign: 'campaign_name', utm_term: 'campaign_term', utm_content: 'campaign_content' } as const;
  return Object.fromEntries(CAMPAIGN_KEYS.flatMap(key => campaign[key] ? [[names[key], campaign[key]!]] : []));
}
export type EntryContext = { entryPath: string; entryReferrer: string | null; campaign: Campaign };
export type Visit = EntryContext & { version: 1; pageViewId: string; sessionId: string; path: string; referrer: string | null; device: string; startedAt: string; duration?: number };
export type Consent = 'unknown' | 'denied' | 'permitted' | 'revoked';
export type LeadType = 'booking_request' | 'special_event_inquiry';
export const PUBLIC_ORIGIN = 'https://www.glitzandglamours.com';
export function publicPath(input: unknown): string | null {
  if (typeof input !== 'string' || input.length > 1000 || !input.startsWith('/') || input.startsWith('//')) return null;
  try { const path = new URL(input, PUBLIC_ORIGIN).pathname.replace(/\/$/,'') || '/';return path.length <= 255 && /^\/(?:$|(?:services|special-events|service-areas|blogs)(?:\/[a-z0-9-]+)?$|(?:book|reviews|gallery|faq|policy)$)/.test(path) ? path : null; } catch { return null; }
}
export function campaignValues(input: unknown): Campaign {
  const result: Campaign = {};if (!input || typeof input !== 'object') return result;
  for (const key of CAMPAIGN_KEYS) { const raw = (input as Record<string, unknown>)[key];const max = key==='utm_term'||key==='utm_content'?200:120;if (typeof raw==='string' && raw.trim() && raw.length<=max && /^[\w .:-]+$/.test(raw) && !/@|\d{7,}|(?:password|secret|token|bearer)/i.test(raw)) result[key]=raw.trim(); }
  return result;
}
export function campaignFromSearch(search: string): Campaign { return campaignValues(Object.fromEntries(new URLSearchParams(search))); }
export function safeReferrer(input: unknown, origin=PUBLIC_ORIGIN): string | null {
  if (typeof input!=='string' || !input) return null;
  try { const u=new URL(input);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.host.length>120)return null;return (u.origin+(u.origin===origin?(publicPath(u.pathname)||''):'')).slice(0,500); } catch { return null; }
}
export function opaqueId(input: unknown): input is string { return typeof input==='string' && /^[a-zA-Z0-9_-]{8,100}$/.test(input); }
export function parseVisit(input: unknown, origin=PUBLIC_ORIGIN, now=Date.now()): Visit | null {
  if(!input || typeof input!=='object')return null;
  const body=input as Record<string,unknown>;const path=publicPath(body.path),entry=publicPath(body.entryPath);const start=typeof body.startedAt==='string'?Date.parse(body.startedAt):NaN;
  if(body.version!==1||!opaqueId(body.pageViewId)||!opaqueId(body.sessionId)||!path||!entry||!Number.isFinite(start)||start>now+300_000||start<now-86_400_000)return null;
  if(body.duration!==undefined&&(typeof body.duration!=='number'||!Number.isFinite(body.duration)||body.duration<0||body.duration>3600))return null;
  return {version:1,pageViewId:body.pageViewId,sessionId:body.sessionId,path,entryPath:entry,entryReferrer:safeReferrer(body.entryReferrer,origin),campaign:campaignValues(body.campaign),referrer:safeReferrer(body.referrer,origin),device:['mobile','tablet','desktop'].includes(String(body.device))?String(body.device):'unknown',startedAt:new Date(start).toISOString(),...(body.duration!==undefined?{duration:Math.floor(body.duration as number)}:{})};
}
export function attributionContext(input: unknown, origin=PUBLIC_ORIGIN): (EntryContext & { version:1; pageViewId:string; sessionId:string }) | null {
  if(!input||typeof input!=='object')return null;const x=input as Record<string,unknown>;const path=publicPath(x.entryPath);if(x.version!==1||!opaqueId(x.pageViewId)||!opaqueId(x.sessionId)||!path)return null;
  return {version:1,pageViewId:x.pageViewId,sessionId:x.sessionId,entryPath:path,entryReferrer:safeReferrer(x.entryReferrer,origin),campaign:campaignValues(x.campaign)};
}
