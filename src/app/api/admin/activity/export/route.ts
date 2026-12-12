import {NextRequest} from 'next/server';
import {withCrm} from '@/lib/crm/operation';
import {readActivity} from '@/lib/crm/activityRead';
import {csvCell} from '@/lib/crm/csv';
import {displayTime} from '@/lib/crm/time';
async function download(req:NextRequest){const result=await readActivity(req.nextUrl.searchParams,1000),zone=req.nextUrl.searchParams.get('zone')||'America/Los_Angeles';const lines=[['UTC time','Display time','Time zone','Actor','Action','Outcome','Entity type','Entity ID','Request ID','Details'].map(csvCell).join(','),...result.events.map(e=>[e.occurredAt.toISOString(),displayTime(e.occurredAt,zone),zone,e.actorEmail||e.actorName||e.actorType,e.action,e.outcome,e.entityType,e.entityId,e.requestId,'before' in e?{before:e.before,after:e.after}:e.summary].map(csvCell).join(','))];return new Response('\uFEFF'+lines.join('\r\n'),{headers:{'content-type':'text/csv; charset=utf-8','content-disposition':'attachment; filename="crm-activity.csv"','Cache-Control':'private, no-store'}});}
export const GET=withCrm(download,{route:'/api/admin/activity/export',method:'GET'});
