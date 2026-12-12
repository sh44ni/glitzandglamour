import {NextResponse} from 'next/server';
import {withCrm} from '@/lib/crm/operation';
import {enqueue} from '@/lib/crm/outbox';
import {operationContext} from '@/lib/crm/context';
import {activity} from '@/lib/crm/events';
async function sync(){const job=await enqueue('REVIEW_SYNC',{source:'setmore'}, {dedupeKey:'reviews:'+operationContext.getStore()!.requestId});await activity('reviews.sync_queued','SUCCESS','Review synchronization queued');return NextResponse.json({success:true,queued:true,jobId:job.id,message:'Review synchronization queued'},{status:202});}
export const POST=withCrm(sync,{route:'/api/admin/sync-reviews',method:'POST'});

import {NextRequest} from 'next/server';
import {isAdminRequest} from '@/lib/adminAuth';
import {prisma} from '@/lib/prisma';
import {getDynamicReviewStats} from '@/lib/googleReviews';
// GET /api/admin/sync-reviews — list all reviews for admin management
async function handleGET(req: NextRequest) {
    if (!(await isAdminRequest(req))) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const stats = await getDynamicReviewStats();

    const reviews = await prisma.review.findMany({
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, image: true } } },
    });

    return NextResponse.json({ reviews, stats });
}

// DELETE /api/admin/sync-reviews?id=xxx — delete a review
async function handleDELETE(req: NextRequest) {
    if (!(await isAdminRequest(req))) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    await prisma.review.delete({ where: { id } });
    return NextResponse.json({ success: true });
}

export const GET=withCrm(handleGET,{route:'/api/admin/sync-reviews',method:'GET'});
export const DELETE=withCrm(handleDELETE,{route:'/api/admin/sync-reviews',method:'DELETE'});
