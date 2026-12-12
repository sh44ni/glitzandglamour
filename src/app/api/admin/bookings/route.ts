import {withCrm} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminRequest } from '@/lib/adminAuth';
import { sendBookingConfirmed, sendStampEarned, sendBookingRescheduled, sendReviewRequestEmail } from '@/lib/email';
import { sendBookingSMS, sendClientConfirmationSMS, sendClientRescheduledSMS, sendClientCancellationSMS, sendClientCompletedSMS, sendReviewRequestSMS } from '@/lib/sms';
import { updateGoogleWalletPass } from '@/lib/wallet';
import { pushAppleWalletUpdate } from '@/lib/applePush';

const GOOGLE_REVIEW_URL = 'https://g.page/r/CW4EDBvyvlx2EBM/review';

// POST — Admin manually creates an appointment
async function handlePOST(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { customerName, serviceId, preferredDate, preferredTime, email, phone, notes } = body;

    if (!customerName || !serviceId || !preferredDate || !preferredTime) {
        return NextResponse.json({ error: 'customerName, serviceId, preferredDate and preferredTime are required' }, { status: 400 });
    }

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) return NextResponse.json({ error: 'Service not found' }, { status: 404 });

    let userId: string | null = null;
    let guestName: string | null = customerName;
    let guestEmail: string | null = email || null;
    let guestPhone: string | null = phone || null;

    if (email) {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            userId = existingUser.id;
            guestName = null;
            guestEmail = null;
            guestPhone = null;
        }
    }

    const staffNote = typeof notes === 'string' && notes.trim() ? notes.trim() : null;

    const booking = await prisma.booking.create({
        data: {
            userId,
            guestName,
            guestEmail,
            guestPhone,
            serviceId,
            preferredDate,
            preferredTime,
            notes: null,
            bookingChannel: 'ADMIN',
            status: 'PENDING',
            ...(staffNote && {
                staffLogs: {
                    create: [{ label: 'MANUAL ENTRY', text: staffNote }],
                },
            }),
        },
        include: {
            user: { select: { name: true, email: true, phone: true, image: true } },
            service: { select: { name: true, priceLabel: true, category: true } },
            staffLogs: { orderBy: { createdAt: 'desc' } },
        },
    });

    return NextResponse.json({ success: true, booking }, { status: 201 });
}


async function handleGET(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const q = searchParams.get('q')?.trim() || '';

    const conditions: Record<string, unknown>[] = [];
    if (status && status !== 'ALL') {
        conditions.push({ status: status as 'PENDING' | 'CONTACTED' | 'IN_TALKS' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' });
    }
    if (q.length > 0) {
        conditions.push({
            OR: [
                { user: { name: { contains: q, mode: 'insensitive' as const } } },
                { guestName: { contains: q, mode: 'insensitive' as const } },
            ],
        });
    }

    const where =
        conditions.length === 0
            ? undefined
            : conditions.length === 1
              ? conditions[0]
              : { AND: conditions };

    const bookings = await prisma.booking.findMany({
        where,
        include: {
            user: { select: { name: true, email: true, phone: true, image: true, originSource: true } },
            service: { select: { name: true, priceLabel: true, category: true } },
            staffLogs: { orderBy: { createdAt: 'desc' } },
        },
        orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ bookings, query: q || undefined, count: bookings.length });
}


async function handlePATCH(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { bookingId, status, newDate, newTime, heardFrom, syncToUserProfile } = body;

    const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { user: true, service: true },
    });

    if (!booking) return NextResponse.json({ error: 'Booking not found' }, { status: 404 });

    const updateData: any = { updatedAt: new Date() };
    if (status) updateData.status = status;
    if (newDate) updateData.preferredDate = newDate;
    if (newTime) updateData.preferredTime = newTime;
    if (heardFrom !== undefined) updateData.heardFrom = heardFrom ? String(heardFrom).trim() : null;

    if (!updateData.status && !updateData.preferredDate && !updateData.preferredTime && heardFrom === undefined) {
        return NextResponse.json({ error: 'No changes provided' }, { status: 400 });
    }

    if (heardFrom !== undefined && booking.userId && syncToUserProfile) {
        await prisma.user.update({
            where: { id: booking.userId },
            data: { originSource: heardFrom ? String(heardFrom).trim() : null },
        });
    }

    const updated = await prisma.booking.update({ where: { id: bookingId }, data: updateData });

    const isRescheduled = (newDate && newDate !== booking.preferredDate) || (newTime && newTime !== booking.preferredTime);
    const customerName = booking.user?.name || booking.guestName || 'Customer';
    const customerEmail = booking.user?.email || booking.guestEmail;
    const customerPhone = booking.user?.phone || booking.guestPhone;

    // CONFIRMED → email + SMS to client
    if (status === 'CONFIRMED') {
        if (isRescheduled) {
            if (customerEmail) sendBookingRescheduled(bookingId, customerEmail, customerName, booking.service.name, `${updated.preferredDate} at ${updated.preferredTime}`).catch(console.error);
            if (customerPhone) sendClientRescheduledSMS(bookingId, customerPhone, customerName, booking.service.name, updated.preferredDate, updated.preferredTime).catch(console.error);
        } else if (booking.status !== 'CONFIRMED') {
            if (customerEmail) sendBookingConfirmed(bookingId, customerEmail, customerName, booking.service.name, `${updated.preferredDate} at ${updated.preferredTime}`).catch(console.error);
            if (customerPhone) sendClientConfirmationSMS(bookingId, customerPhone, customerName, booking.service.name, updated.preferredDate, updated.preferredTime).catch(console.error);
        }
    }

    // COMPLETED → stamp + referral
    if (status === 'COMPLETED' && !booking.stampAwarded) {
        if (booking.userId) {
            let loyaltyCard = await prisma.loyaltyCard.findUnique({ where: { userId: booking.userId } });
            if (!loyaltyCard) {
                loyaltyCard = await prisma.loyaltyCard.create({ data: { userId: booking.userId } });
            }

            const newStampCount = loyaltyCard.currentStamps + 1;
            const spinAvailable = newStampCount >= 10;
            const finalStamps = newStampCount % 10;

            await prisma.loyaltyCard.update({
                where: { id: loyaltyCard.id },
                data: {
                    currentStamps: finalStamps,
                    lifetimeStamps: loyaltyCard.lifetimeStamps + 1,
                    spinAvailable: spinAvailable || loyaltyCard.spinAvailable,
                },
            });

            await prisma.stamp.create({ data: { loyaltyCardId: loyaltyCard.id, bookingId } });
            await prisma.booking.update({ where: { id: bookingId }, data: { stampAwarded: true } });

            if (customerEmail) sendStampEarned(bookingId, customerEmail, customerName, finalStamps).catch(console.error);
            updateGoogleWalletPass(loyaltyCard.id, finalStamps).catch(console.error);
            pushAppleWalletUpdate(loyaltyCard.id).catch(console.error);

            // Referral reward
            const bookedUser = await (prisma as any).user.findUnique({ where: { id: booking.userId }, select: { referredById: true } });
            if (bookedUser?.referredById) {
                const openReferral = await (prisma as any).referral.findFirst({ where: { referredUserId: booking.userId, rewardGiven: false } });
                if (openReferral) {
                    await (prisma as any).referral.update({ where: { id: openReferral.id }, data: { rewardGiven: true, bookingId } });
                    const referrerCard = await (prisma as any).loyaltyCard.findUnique({ where: { userId: bookedUser.referredById } });
                    if (referrerCard) {
                        await (prisma as any).loyaltyCard.update({ where: { id: referrerCard.id }, data: { referralRewards: referrerCard.referralRewards + 1 } });
                    }
                }
            }
        }
    }

    // COMPLETED → completion SMS + review request (always, after stamp logic)
    if (status === 'COMPLETED') {
        // 1. Completion thank-you SMS to client
        if (customerPhone) {
            sendClientCompletedSMS(bookingId, customerPhone, customerName, booking.service.name).catch(console.error);
        }
        try {
            const reviewUrl = GOOGLE_REVIEW_URL;
            const isFirstVisit = false;

            if (customerEmail) {
                sendReviewRequestEmail(bookingId, customerEmail, customerName, booking.service.name, reviewUrl, isFirstVisit).catch(console.error);
            }
            if (customerPhone) {
                sendReviewRequestSMS(bookingId, customerPhone, customerName, reviewUrl, isFirstVisit, booking.service.name).catch(console.error);
            }
        } catch (e) {
            console.error('[REVIEW REQUEST ERROR]', e);
        }
    }

    // CANCELLED → SMS to client only
    if (status === 'CANCELLED') {
        if (customerPhone) sendClientCancellationSMS(bookingId, customerPhone, customerName, booking.service.name, booking.preferredDate).catch(console.error);
    }

    return NextResponse.json({ success: true, booking: updated });
}

// DELETE — Admin permanently removes a booking and everything tied to it.
// Hard-deletes: NotificationLog, ReviewToken, DiscountCode, Review, StaffBookingLog (via cascade).
// Soft-unlinks (nulls bookingId): Stamp and Referral — the customer keeps legitimately earned
// loyalty rewards even if the originating booking record is purged.
async function handleDELETE(req: NextRequest) {
    if (!(await isAdminRequest(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const bookingId = searchParams.get('id');
    if (!bookingId) {
        return NextResponse.json({ error: 'Booking id is required' }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({ where: { id: bookingId }, select: { id: true } });
    if (!existing) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    try {
        const summary = await prisma.$transaction(async (tx) => {
            const notificationLogs = await tx.notificationLog.deleteMany({ where: { bookingId } });
            const reviewTokens = await tx.reviewToken.deleteMany({ where: { bookingId } });
            const discountCodes = await tx.discountCode.deleteMany({ where: { bookingId } });
            const reviews = await tx.review.deleteMany({ where: { bookingId } });
            const consents = await (tx as any).bookingConsent.deleteMany({ where: { bookingId } });

            // Preserve earned loyalty stamps / referral rewards by unlinking them.
            const stamps = await tx.stamp.updateMany({ where: { bookingId }, data: { bookingId: null } });
            const referrals = await (tx as any).referral.updateMany({ where: { bookingId }, data: { bookingId: null } });

            // StaffBookingLog cascades automatically (onDelete: Cascade in schema).
            await tx.booking.delete({ where: { id: bookingId } });

            return {
                notificationLogs: notificationLogs.count,
                reviewTokens: reviewTokens.count,
                discountCodes: discountCodes.count,
                reviews: reviews.count,
                consents: consents.count,
                stampsUnlinked: stamps.count,
                referralsUnlinked: referrals.count,
            };
        });

        return NextResponse.json({ success: true, bookingId, deleted: summary });
    } catch (error) {
        console.error('[ADMIN BOOKING DELETE ERROR]', error);
        return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 });
    }
}

export const POST=withCrm(handlePOST,{"route":"/api/admin/bookings","method":"POST"});
export const GET=withCrm(handleGET,{"route":"/api/admin/bookings","method":"GET"});
export const PATCH=withCrm(handlePATCH,{"route":"/api/admin/bookings","method":"PATCH"});
export const DELETE=withCrm(handleDELETE,{"route":"/api/admin/bookings","method":"DELETE"});
