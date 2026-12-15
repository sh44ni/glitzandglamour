import {NextRequest,NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {withCrm} from '@/lib/crm/operation';
import type {Prisma} from '@prisma/client';
const parents:Record<string,string>={Booking:'bookingId',ChatConversation:'conversationId',User:'userId',HealthForm:'healthFormId',ContractSigningInvite:'inviteId',SpecialEventClient:'clientId',SpecialEventInquiry:'inquiryId',ClientBlock:'blockId',BlogPost:'postId',Task:'taskId'};
async function history(req:NextRequest){const type=req.nextUrl.searchParams.get('entityType')||'',id=req.nextUrl.searchParams.get('entityId')||'';if(!/^[A-Za-z][A-Za-z0-9]{1,60}$/.test(type)||!/^[-\w:]{1,100}$/.test(id))return NextResponse.json({error:'A valid record type and ID are required'},{status:400});
  const or:Prisma.AuditEventWhereInput[]=[{entityType:type,entityId:id}];if(parents[type])or.push({before:{path:[parents[type]],equals:id}},{after:{path:[parents[type]],equals:id}});
  const cursor=req.nextUrl.searchParams.get('cursor');let after={};if(cursor){const [stamp,key]=cursor.split('|'),date=new Date(stamp);if(!key||Number.isNaN(+date))return NextResponse.json({error:'Invalid history cursor'},{status:400});after={OR:[{occurredAt:{gt:date}},{occurredAt:date,id:{gt:key}}]};}
  const [changes,activity]=await Promise.all([prisma.auditEvent.findMany({where:{AND:[{OR:or},after]},orderBy:[{occurredAt:'asc'},{id:'asc'}],take:101}),prisma.activityEvent.findMany({where:{AND:[{entityType:type,entityId:id},after]},orderBy:[{occurredAt:'asc'},{id:'asc'}],take:101})]);
  const rows=[...changes,...activity.map(row=>({...row,before:null,after:row.metadata}))].sort((a,b)=>a.occurredAt.getTime()-b.occurredAt.getTime()||a.id.localeCompare(b.id));return NextResponse.json({events:rows.slice(0,100).map(row=>({...row,devBadge:row.actorEmail==='imzeeshankhann@gmail.com'})),nextCursor:rows.length>100?rows[99].occurredAt.toISOString()+'|'+rows[99].id:null});}
export const GET=withCrm(history,{route:'/api/admin/history',method:'GET'});
