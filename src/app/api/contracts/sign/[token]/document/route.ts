import {withPublicOperation} from '@/lib/crm/operation';
import { NextResponse } from 'next/server';

/** Legacy iframe URL; signing now uses the native wizard. */
function handleGET() {
    return NextResponse.json({ error: 'This agreement opens in the studio sign page.' }, { status: 410 });
}

export const GET=withPublicOperation(handleGET,{"route":"/api/contracts/sign/[token]/document","method":"GET"});
