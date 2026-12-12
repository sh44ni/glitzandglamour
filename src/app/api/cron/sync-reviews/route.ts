import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { syncGoogleReviewsToDb } from '@/lib/googleReviews';

/**
 * GET/POST /api/cron/sync-reviews
 * Automated daily background job to fetch new Google reviews and keep
 * them continuously accumulating in the database.
 */
async function handleGET(req: NextRequest) {
    return handleSync(req);
}

async function handlePOST(req: NextRequest) {
    return handleSync(req);
}

async function handleSync(req: NextRequest) {
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = req.headers.get('authorization');

    if(!cronSecret||cronSecret.length<32||authHeader!==`Bearer ${cronSecret}`)return NextResponse.json({error:'Unauthorized'},{status:401});

    try {
        console.log('[cron-sync-reviews] Starting daily Google review sync...');
        const googleResult = await syncGoogleReviewsToDb();
        console.log('[cron-sync-reviews] Completed:', googleResult.message);

        return NextResponse.json({
            success: true,
            syncedAt: new Date().toISOString(),
            google: googleResult,
        });
    } catch (e) {
        console.error('[cron-sync-reviews] Error syncing reviews:', e);
        return NextResponse.json({ error: 'Sync failed', details: String(e) }, { status: 500 });
    }
}

export const GET=withPublicOperation(handleGET,{"route":"/api/cron/sync-reviews","method":"GET"});
export const POST=withPublicOperation(handlePOST,{"route":"/api/cron/sync-reviews","method":"POST"});
