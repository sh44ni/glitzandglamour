import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function publicOrigin(req: NextRequest): string {
    const envBase = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '');
    if (envBase) return envBase;
    const rawHost = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
    const host = rawHost === 'glitzandglamours.com' ? 'www.glitzandglamours.com' : rawHost;
    if (!host || (process.env.NODE_ENV === 'production' && /^(localhost|127\.0\.0\.1)(:|$)/.test(host))) {
        return 'https://www.glitzandglamours.com';
    }
    const proto = req.headers.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
    return `${proto}://${host}`;
}

async function handleGET(req: NextRequest) {
    const origin = publicOrigin(req);
    const token = req.nextUrl.searchParams.get('token');

    if (!token) {
        return NextResponse.redirect(new URL('/sign-in?error=invalid-token', origin));
    }

    try {
        const user = await prisma.user.findUnique({ where: { verificationToken: token } });

        if (!user) {
            return NextResponse.redirect(new URL('/sign-in?error=invalid-token', origin));
        }

        await prisma.user.update({
            where: { id: user.id },
            data: {
                emailVerified: new Date(),
                verificationToken: null,
            },
        });

        return NextResponse.redirect(new URL('/sign-in?verified=true', origin));
    } catch (e) {
        console.error('[verify-email] error:', e);
        return NextResponse.redirect(new URL('/sign-in?error=server-error', origin));
    }
}

export const GET=withPublicOperation(handleGET,{"route":"/api/auth/verify-email","method":"GET"});
