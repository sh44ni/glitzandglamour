import {NextResponse} from 'next/server';
import {withCrm} from '@/lib/crm/operation';
import {enqueue} from '@/lib/crm/outbox';
import {operationContext} from '@/lib/crm/context';
import {activity} from '@/lib/crm/events';
async function sync(){const job=await enqueue('REVIEW_SYNC',{}, {dedupeKey:'reviews:'+operationContext.getStore()!.requestId});await activity('reviews.sync_queued','SUCCESS','Review synchronization queued');return NextResponse.json({success:true,queued:true,jobId:job.id,message:'Review synchronization queued'},{status:202});}
export const POST=withCrm(sync,{route:'/api/admin/sync-google-reviews',method:'POST'});
