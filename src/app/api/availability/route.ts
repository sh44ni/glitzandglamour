import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { getDayAvailability, getServiceDurationMins, normalizeDateYmd } from '@/lib/availability';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

async function handleGET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const rawDate = searchParams.get('date') || '';
        const date = normalizeDateYmd(rawDate);

        if (!date) {
            return NextResponse.json(
                { error: 'Invalid date format. Use YYYY-MM-DD.' },
                { status: 400 }
            );
        }

        let durationMins: number | undefined;
        const durationParam = searchParams.get('duration');
        if (durationParam && /^\d+$/.test(durationParam)) {
            const parsed = parseInt(durationParam, 10);
            if (parsed > 0 && parsed <= 480) durationMins = parsed;
        } else {
            const serviceId = searchParams.get('serviceId')?.trim();
            if (serviceId) {
                const svc = await prisma.service.findFirst({
                    where: { OR: [{ id: serviceId }, { slug: serviceId }] },
                    select: { id: true, slug: true, name: true, durationMins: true },
                });
                if (svc) durationMins = getServiceDurationMins(svc);
            }
        }

        const availability = await getDayAvailability(date, { durationMins });
        return NextResponse.json(availability, {
            headers: { 'Cache-Control': 'no-store, max-age=0' },
        });
    } catch (error) {
        console.error('[availability] GET error:', error);
        return NextResponse.json(
            { error: 'Failed to check availability' },
            { status: 500 }
        );
    }
}

export const GET=withPublicOperation(handleGET,{"route":"/api/availability","method":"GET"});
