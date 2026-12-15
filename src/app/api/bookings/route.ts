import {withPublicOperation} from '@/lib/crm/operation';
import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { sendBookingReceived } from '@/lib/email';
import { sendBookingSMS } from '@/lib/sms';
import { rateLimit, getClientIp } from '@/lib/rateLimit';
import { getBookingOrigin } from '@/lib/bookingOrigin';
import { getMobileOrWebUser } from '@/lib/mobileAuth';
import { checkSlotAvailable, getServiceDurationMins, hasKnownServiceDuration, normalizeDateYmd, timeToMinutes } from '@/lib/availability';
import { isMarineBallBooking } from '@/lib/marineBall';
import { attributionContext } from '@/lib/analytics/contract';
import { leadReceipt } from '@/lib/analytics/receipt';


async function handlePOST(req: NextRequest) {
    try {
        // Rate limit: 10 bookings per IP per hour
        const rl = rateLimit(getClientIp(req), 'bookings', { limit: 10, windowMs: 60 * 60 * 1000 });
        if (!rl.ok) {
            return NextResponse.json(
                { error: 'Too many requests. Please try again later.' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
            );
        }

        const session = await auth();
        const body = await req.json();
        const {
            guestName, guestEmail, guestPhone,
            serviceIds, serviceId: singleId, preferredDate, preferredTime, notes,
            inspoImageUrls,
            isPromoBooking, promoPrice,
            healthIntake,
            heardFrom,
            // Consent flags from the booking form
            waiverConsent, policyConsent, smsConsent, promoConsent, imageConsent, healthIntakeConsent,
        } = body;

        // Support both multi-select (serviceIds[]) and legacy single (serviceId)
        if (serviceIds !== undefined && !Array.isArray(serviceIds)) return NextResponse.json({ error: 'Invalid selected services.' }, { status: 400 });
        const allIds: string[] = serviceIds?.length ? serviceIds : (singleId ? [singleId] : []);
        const primaryServiceId = allIds[0];
        const extraIds = allIds.slice(1);

        if (allIds.length > 20 || allIds.some(id => typeof id !== 'string' || !id) || new Set(allIds).size !== allIds.length) {
            return NextResponse.json({ error: 'Choose each service once.' }, { status: 400 });
        }

        if (!primaryServiceId || !preferredDate || !preferredTime) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const normalizedPreferredDate = normalizeDateYmd(preferredDate);
        if (!normalizedPreferredDate) {
            return NextResponse.json({ error: 'Invalid preferred date format. Use YYYY-MM-DD.' }, { status: 400 });
        }

        if (!waiverConsent || !policyConsent) {
            return NextResponse.json({ error: 'You must agree to the liability waiver and studio policies to book.' }, { status: 400 });
        }

        const service = await prisma.service.findUnique({ where: { id: primaryServiceId } });
        if (!service || !service.isActive) {
            return NextResponse.json({ error: 'Service not found' }, { status: 404 });
        }
        if (!hasKnownServiceDuration(service)) return NextResponse.json({ error: 'The studio needs to confirm this service duration before booking.' }, { status: 422 });

        const extraServices = extraIds.length
            ? await prisma.service.findMany({
                where: { id: { in: extraIds }, isActive: true },
                select: { id: true, slug: true, name: true, durationMins: true },
            })
            : [];
        if (extraServices.length !== extraIds.length) return NextResponse.json({ error: 'One or more selected services could not be found.' }, { status: 400 });
        if (extraServices.some(item => !hasKnownServiceDuration(item))) return NextResponse.json({ error: 'The studio needs to confirm the duration of one or more services.' }, { status: 422 });
        const allServiceNames = [service.name, ...extraServices.map(s => s.name)].join(', ');
        const extraDurationById = new Map(extraServices.map(s => [s.id, s]));

        let normalizedPreferredTime = String(preferredTime).trim();
        let normalizedSchedules: Record<string, { date: string; time: string }> | null = null;

        const hasServiceSchedules =
            body.serviceSchedules &&
            typeof body.serviceSchedules === 'object' &&
            Object.keys(body.serviceSchedules).length > 0;
        let checkedAnySchedule = false;

        if (hasServiceSchedules) {
            const scheduleKeys = Object.keys(body.serviceSchedules);
            if (scheduleKeys.length !== allIds.length || allIds.some(id => !body.serviceSchedules[id]?.date || !body.serviceSchedules[id]?.time) || scheduleKeys.some(id => !allIds.includes(id))) {
                return NextResponse.json({ error: 'Choose a date and time for each selected service.' }, { status: 400 });
            }
            // Check primary date isn't full-day blocked even if sub-services split across dates
            const fullDayBlock = await prisma.blockedDate.findUnique({
                where: { date: normalizedPreferredDate },
            });
            if (fullDayBlock) {
                return NextResponse.json(
                    { error: 'This date is unavailable. Please choose another date.' },
                    { status: 409 }
                );
            }

            normalizedSchedules = {};
            const requestedWindows: { date: string; start: number; end: number }[] = [];
            for (const [svcKey, entry] of Object.entries(body.serviceSchedules) as [string, { date?: string; time?: string }][]) {
                if (!entry?.date || !entry?.time) continue;
                const normDate = normalizeDateYmd(entry.date);
                if (!normDate) {
                    return NextResponse.json({ error: 'Invalid date format in schedule. Use YYYY-MM-DD.' }, { status: 400 });
                }
                if (svcKey === primaryServiceId && normDate !== normalizedPreferredDate) {
                    return NextResponse.json({ error: 'The primary service date does not match the booking date.' }, { status: 400 });
                }
                const svcMeta = svcKey === service.id ? service : extraDurationById.get(svcKey) || { id: svcKey };
                const svcDur = getServiceDurationMins(svcMeta);
                const start = timeToMinutes(entry.time);
                if (requestedWindows.some(window => window.date === normDate && start < window.end && start + svcDur > window.start)) {
                    return NextResponse.json({ error: 'The selected service times overlap. Please choose separate times.' }, { status: 409 });
                }
                requestedWindows.push({ date: normDate, start, end: start + svcDur });
                const slotCheck = await checkSlotAvailable(normDate, entry.time, svcDur);
                if (!slotCheck.ok) {
                    return NextResponse.json(
                        { error: slotCheck.reason || 'That time slot is already booked.' },
                        { status: 409 }
                    );
                }
                normalizedSchedules[svcKey] = { date: normDate, time: slotCheck.normalizedTime };
                checkedAnySchedule = true;
                if (svcKey === service.id) {
                    normalizedPreferredTime = slotCheck.normalizedTime;
                }
            }
        }

        if (!checkedAnySchedule) {
            normalizedSchedules = null;
            const totalDurationMins = extraServices.length > 0
                ? getServiceDurationMins(service) + extraServices.reduce((sum, s) => sum + getServiceDurationMins(s), 0)
                : getServiceDurationMins(service);
            const slotCheck = await checkSlotAvailable(normalizedPreferredDate, preferredTime, totalDurationMins);
            if (!slotCheck.ok) {
                return NextResponse.json(
                    { error: slotCheck.reason || 'That time slot is already booked.' },
                    { status: 409 }
                );
            }
            normalizedPreferredTime = slotCheck.normalizedTime;
        }

        let userId: string | null = null;
        let customerName = guestName;
        let customerEmail = guestEmail;
        let customerPhone = guestPhone;

        // Resolve authenticated user (web session OR mobile Bearer token)
        const mobileUser = await getMobileOrWebUser(req, session?.user?.email);
        const sessionRole = (session?.user as { role?: string })?.role;

        if (mobileUser && (sessionRole === 'CUSTOMER' || !session?.user)) {
            const user = await prisma.user.findUnique({ where: { id: mobileUser.id } });
            if (user) {
                userId = user.id;
                customerName = user.name;
                customerEmail = user.email;
                customerPhone = user.phone || guestPhone;
            }
        } else if (guestEmail) {
            // Check if a user account exists with this guest email → auto-link
            const existingUser = await prisma.user.findUnique({ where: { email: guestEmail } });
            if (existingUser) {
                userId = existingUser.id;
                customerName = existingUser.name;
                customerEmail = existingUser.email;
            }
        }

        // ── Blocklist guard ─────────────────────────────────────────────────────
        const blockError = NextResponse.json(
            { error: 'Something went wrong. Contact the studio.' },
            { status: 403 }
        );

        if (userId) {
            const block = await prisma.clientBlock.findUnique({
                where: { userId },
                select: { id: true, liftedAt: true, expiresAt: true },
            });
            if (block && !block.liftedAt) {
                const now = new Date();
                const isExpired = block.expiresAt && block.expiresAt < now;
                if (!isExpired) return blockError;
            }
        }

        if (!userId && (guestEmail || guestPhone)) {
            const guestBlockConditions: Prisma.ClientBlockWhereInput[] = [];
            if (guestEmail) guestBlockConditions.push({ guestEmail });
            if (guestPhone) guestBlockConditions.push({ guestPhone });

            const guestBlocks = await prisma.clientBlock.findMany({
                where: {
                    OR: guestBlockConditions,
                    liftedAt: null,
                },
                select: { id: true, expiresAt: true },
            });

            if (guestBlocks.some(block => !block.expiresAt || block.expiresAt > new Date())) return blockError;
        }
        // ────────────────────────────────────────────────────────────────────────

        const origin = getBookingOrigin(req);

        const booking = await prisma.booking.create({
            data: {
                userId,
                guestName: userId ? null : guestName,
                guestEmail: userId ? null : guestEmail,
                guestPhone: userId ? null : guestPhone,
                serviceId: primaryServiceId,
                additionalServiceIds: extraIds.length ? extraIds.join(',') : null,
                preferredDate: normalizedPreferredDate,
                preferredTime: normalizedPreferredTime,
                notes: notes || null,
                inspoImageUrls: inspoImageUrls || [],
                healthIntake: healthIntake ? healthIntake as Prisma.InputJsonValue : Prisma.DbNull,
                serviceSchedules: normalizedSchedules ?? Prisma.DbNull,
                status: 'PENDING',
                isPromoBooking: !!isPromoBooking,
                promoPrice: isPromoBooking && promoPrice ? Number(promoPrice) : null,
                bookingIp: origin.ip,
                bookingUserAgent: origin.userAgent,
                bookingCountry: origin.country,
                bookingRegion: origin.region,
                bookingCity: origin.city,
                bookingLatitude: origin.latitude,
                bookingLongitude: origin.longitude,
                heardFrom: heardFrom ? String(heardFrom).trim() : null,
                analyticsAttribution: attributionContext(body.analyticsAttribution, req.nextUrl.origin) || undefined,
                bookingChannel: 'WEBSITE',
            },
        });

        // ── Bind origin to client profile forever if not already set ────────
        if (userId && heardFrom && typeof heardFrom === 'string' && heardFrom.trim()) {
            const cleanOrigin = heardFrom.trim();
            prisma.user.findUnique({
                where: { id: userId },
                select: { originSource: true },
            }).then(u => {
                if (u && !u.originSource) {
                    return prisma.user.update({
                        where: { id: userId },
                        data: { originSource: cleanOrigin },
                    });
                }
            }).catch(err => console.error('[ORIGIN BIND ERROR]', err));
        }
        // ────────────────────────────────────────────────────────────────────

        // ── Persist consent records (immutable audit trail) ──────────────────
        const clientIp = getClientIp(req);
        const clientUa = req.headers.get('user-agent') || null;

        const consentRows = [
            { type: 'waiver',          label: 'Liability Waiver',                granted: !!waiverConsent },
            { type: 'policy',          label: 'Studio Policies, Terms & Privacy', granted: !!policyConsent },
            { type: 'sms',             label: 'Appointment SMS Notifications',    granted: !!smsConsent },
            { type: 'promo_sms',       label: 'Promotional SMS Opt-In',           granted: !!promoConsent },
            { type: 'image_usage',     label: 'Image Usage & Release Policy',     granted: !!imageConsent },
            ...(healthIntake ? [{ type: 'health_accuracy', label: 'Health Intake Accuracy Attestation', granted: !!healthIntakeConsent }] : []),
        ];

        await prisma.bookingConsent.createMany({
            data: consentRows.map(c => ({
                bookingId: booking.id,
                userId: userId || null,
                consentType: c.type,
                granted: c.granted,
                label: c.label,
                ip: clientIp,
                userAgent: clientUa,
            })),
        });
        // ────────────────────────────────────────────────────────────────────────

        // Fire notifications (non-blocking)
        const name = customerName || guestName || 'Customer';
        const email = customerEmail || guestEmail;
        const promoNote = isPromoBooking && promoPrice ? ` 🌸 APRIL PROMO — Client expects fixed $${promoPrice} price.` : '';

        if (email) {
            sendBookingReceived(booking.id, email, name, allServiceNames, normalizedPreferredDate, normalizedPreferredTime).catch(console.error);
        }
        const marineBallNote = isMarineBallBooking({ serviceId: primaryServiceId, service, additionalServiceIds: extraIds.join(',') }) ? ' 🎖️ MARINE BALL / FORMAL EVENT BOOKING.' : '';
        sendBookingSMS(booking.id, name, allServiceNames, normalizedPreferredDate, normalizedPreferredTime, ((notes ? notes + promoNote : promoNote) + marineBallNote).trim() || undefined, customerPhone).catch(console.error);

        return NextResponse.json({ success: true, bookingId: booking.id, analyticsReceipt: leadReceipt('booking_request', booking.id) }, { status: 201 });
    } catch (error) {
        console.error('[BOOKING CREATE ERROR]', error);
        return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
    }
}

async function handleGET(req: NextRequest) {
    try {
        const session = await auth();
        const mobileUser = await getMobileOrWebUser(req, session?.user?.email);
        if (!mobileUser) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const bookings = await prisma.booking.findMany({
            where: { userId: mobileUser.id },
            include: { service: { select: { name: true, priceLabel: true, category: true } } },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ bookings });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
    }
}

export const POST=withPublicOperation(handlePOST,{"route":"/api/bookings","method":"POST"});
export const GET=withPublicOperation(handleGET,{"route":"/api/bookings","method":"GET"});
