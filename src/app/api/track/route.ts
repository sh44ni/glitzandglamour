import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { rateLimit, getClientIp } from '@/lib/rateLimit';
import { parseVisit, publicPath } from '@/lib/analytics/contract';
import { ingestVisit } from '@/lib/analytics/ingest';
import { measurementOutcome } from '@/lib/analytics/diagnostics';

async function handlePOST(request: NextRequest) {
  const limit=rateLimit(getClientIp(request),'track',{limit:100,windowMs:60*60*1000});
  if(!limit.ok)return NextResponse.json({ok:false},{status:429});
  let body: Record<string,unknown>;
  try { body=await request.json(); } catch { measurementOutcome('invalid');return NextResponse.json({ok:false},{status:400}); }
  if(!body||typeof body!=='object')return NextResponse.json({ok:false},{status:400});
  // Legacy duration messages cannot identify one visit and must never bulk-update rows.
  if(body.version===undefined){
    if(body.duration!==undefined||!publicPath(body.path)){measurementOutcome('legacy_ignored');return NextResponse.json({ok:true,legacyIgnored:true},{status:202});}
    measurementOutcome('legacy_start');
    body={...body,version:1,pageViewId:randomUUID(),entryPath:body.path,entryReferrer:body.referrer,startedAt:new Date().toISOString(),campaign:{utm_source:body.utmSource,utm_medium:body.utmMedium,utm_campaign:body.utmCampaign,utm_term:body.utmTerm,utm_content:body.utmContent}};
  }
  const visit=parseVisit(body,request.nextUrl.origin);
  if(!visit){measurementOutcome('invalid');return NextResponse.json({ok:false},{status:400});}
  try { const accepted=await ingestVisit(prisma,visit);if(!accepted)measurementOutcome('conflict');return NextResponse.json({ok:accepted},{status:accepted?200:409}); }
  catch { measurementOutcome('unavailable');return NextResponse.json({ok:false},{status:500}); }
}

export const POST=withPublicOperation(handlePOST,{"route":"/api/track","method":"POST"});
