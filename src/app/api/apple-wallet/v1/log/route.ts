import {withPublicOperation} from '@/lib/crm/operation';
import { NextResponse } from 'next/server';

/**
 * POST /v1/log
 * Apple Wallet sends error logs here — just acknowledge them.
 */
async function handlePOST(req: Request) {
    try {
        const body = await req.json().catch(() => ({}));
        console.log('[Apple Wallet Log]', JSON.stringify(body));
    } catch (_) {}
    return new NextResponse(null, { status: 200 });
}

export const POST=withPublicOperation(handlePOST,{"route":"/api/apple-wallet/v1/log","method":"POST"});
