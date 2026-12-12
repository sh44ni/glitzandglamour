import {NextRequest,NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {withCrm} from '@/lib/crm/operation';
import {enqueue} from '@/lib/crm/outbox';
import {activity} from '@/lib/crm/events';
async function send(req:NextRequest){const {campaignId}=await req.json();if(typeof campaignId!=='string')return NextResponse.json({error:'campaignId required'},{status:400});const campaign=await prisma.smsCampaign.findUnique({where:{id:campaignId}});if(!campaign)return NextResponse.json({error:'Campaign not found'},{status:404});if(['SENDING','COMPLETED'].includes(campaign.status))return NextResponse.json({error:'Campaign is already sending or completed'},{status:409});await prisma.smsCampaign.update({where:{id:campaignId},data:{status:'SENDING',sentAt:new Date()}});const job=await enqueue('SMS_CAMPAIGN',{campaignId},{dedupeKey:'campaign:'+campaignId});await activity('campaign.queued','SUCCESS','SMS campaign queued',{entityType:'SmsCampaign',entityId:campaignId});return NextResponse.json({success:true,queued:true,status:'SENDING',sentCount:campaign.sentCount,failedCount:campaign.failedCount,total:campaign.totalRecipients,jobId:job.id},{status:202});}
export const POST=withCrm(send,{route:'/api/admin/campaigns/send',method:'POST'});
