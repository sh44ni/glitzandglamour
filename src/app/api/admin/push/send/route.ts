import {NextRequest,NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {withCrm} from '@/lib/crm/operation';
import {enqueue} from '@/lib/crm/outbox';
import {activity} from '@/lib/crm/events';
async function send(req:NextRequest){const body=await req.json();if(typeof body.title!=='string'||!body.title.trim()||typeof body.body!=='string'||!body.body.trim())return NextResponse.json({error:'title and body are required'},{status:400});const campaign=await prisma.pushCampaign.create({data:{title:body.title.trim().slice(0,120),body:body.body.trim().slice(0,2000),data:body.data||undefined,totalSent:0,totalFailed:0}});const job=await enqueue('EXPO_PUSH',{campaignId:campaign.id,targetUserIds:Array.isArray(body.targetUserIds)?body.targetUserIds:[]},{dedupeKey:'push:'+campaign.id});await activity('push.queued','SUCCESS','App push campaign queued',{entityType:'PushCampaign',entityId:campaign.id});return NextResponse.json({queued:true,jobId:job.id,sent:0,failed:0,message:'Push notifications queued'},{status:202});}
export const POST=withCrm(send,{route:'/api/admin/push/send',method:'POST'});
