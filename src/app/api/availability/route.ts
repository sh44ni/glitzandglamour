import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { getDayAvailability, getServiceDurationMins, hasKnownServiceDuration, normalizeDateYmd } from '@/lib/availability';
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
        const serviceIdsParam = searchParams.get('serviceIds');
        if (serviceIdsParam !== null) {
            const ids = serviceIdsParam.split(',').map(id => id.trim()).filter(Boolean);
            if (!ids.length || ids.length > 20 || new Set(ids).size !== ids.length) return NextResponse.json({ error: 'Choose valid services before checking times.' }, { status: 400 });
            const services = await prisma.service.findMany({ where: { id: { in: ids }, isActive: true }, select: { id: true, slug: true, name: true, durationMins: true } });
            if (services.length !== ids.length || services.some(service => !hasKnownServiceDuration(service))) return NextResponse.json({ error: 'The studio needs to confirm the duration of one or more services.' }, { status: 422 });
            durationMins = services.reduce((sum, service) => sum + getServiceDurationMins(service), 0);
        } else if (durationParam && /^\d+$/.test(durationParam)) {
            const parsed = parseInt(durationParam, 10);
            if (parsed > 0 && parsed <= 480) durationMins = parsed;
        } else {
            const serviceId = searchParams.get('serviceId')?.trim();
            if (serviceId) {
                const svc = await prisma.service.findFirst({
                    where: { isActive: true, OR: [{ id: serviceId }, { slug: serviceId }] },
                    select: { id: true, slug: true, name: true, durationMins: true },
                });
                if (!svc || !hasKnownServiceDuration(svc)) return NextResponse.json({ error: 'The studio needs to confirm this service duration.' }, { status: 422 });
                durationMins = getServiceDurationMins(svc);
            }
        }

        const availability = await getDayAvailability(date, { durationMins });
        return NextResponse.json({ ...availability, durationMins: durationMins ?? null }, {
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
