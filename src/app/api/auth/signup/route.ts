import {withPublicOperation} from '@/lib/crm/operation';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/email';
import { rateLimit, getClientIp } from '@/lib/rateLimit';

async function handlePOST(req: NextRequest) {
    try {
        // Rate limit: 5 sign-ups per IP per hour
        const rl = rateLimit(getClientIp(req), 'signup', { limit: 5, windowMs: 60 * 60 * 1000 });
        if (!rl.ok) {
            return NextResponse.json(
                { error: 'Too many attempts. Please try again later.' },
                { status: 429, headers: { 'Retry-After': String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
            );
        }

        const { name, email, password, referralCode, dateOfBirth } = await req.json();

        if (!name || !email || !password) {
            return NextResponse.json({ error: 'Name, email and password are required.' }, { status: 400 });
        }
        if (!dateOfBirth) {
            return NextResponse.json({ error: 'Date of birth is required.' }, { status: 400 });
        }
        const dob = new Date(dateOfBirth);
        if (isNaN(dob.getTime())) {
            return NextResponse.json({ error: 'Invalid date of birth.' }, { status: 400 });
        }
        const ageDiff = Date.now() - dob.getTime();
        const ageYears = new Date(ageDiff).getUTCFullYear() - 1970;
        if (ageYears < 13) {
            return NextResponse.json({ error: 'You must be at least 13 years old to create an account.' }, { status: 400 });
        }
        if (password.length < 8) {
            return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
        }

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
        }

        // Resolve referrer if a code was provided
        let referrerCard: { id: string; userId: string } | null = null;
        if (referralCode) {
            referrerCard = await prisma.loyaltyCard.findUnique({
                where: { referralCode },
                select: { id: true, userId: true },
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const verificationToken = crypto.randomUUID();

        const user = await (prisma as any).user.create({
            data: {
                name,
                email,
                password: passwordHash,
                verificationToken,
                dateOfBirth: dob,
                ...(referrerCard ? { referredById: referrerCard.userId } : {}),
            },
        });

        // Auto-create loyalty card
        await prisma.loyaltyCard.create({ data: { userId: user.id } });

        // Create referral tracking record
        if (referrerCard) {
            await (prisma as any).referral.create({
                data: {
                    referrerId: referrerCard.id,
                    referredUserId: user.id,
                },
            });
        }

        // Link any matching SpecialEventClient record (non-blocking)
        prisma.specialEventClient.updateMany({
            where: { email: email.trim().toLowerCase(), linkedUserId: null },
            data: { linkedUserId: user.id },
        }).catch((e: unknown) => console.error('[signup] SE client link:', e));

        // Link guest bookings to new user account (non-blocking)
        (async () => {
            try {
                const guestBookings = await prisma.booking.findMany({
                    where: { guestEmail: email, userId: null },
                    select: { id: true },
                });
                if (guestBookings.length > 0) {
                    const bookingIds = guestBookings.map(b => b.id);
                    await prisma.booking.updateMany({
                        where: { id: { in: bookingIds } },
                        data: { userId: user.id, guestName: null, guestEmail: null, guestPhone: null },
                    });
                    // Also link consent records from those bookings
                    await (prisma as any).bookingConsent.updateMany({
                        where: { bookingId: { in: bookingIds }, userId: null },
                        data: { userId: user.id },
                    });
                    console.log(`[signup] Linked ${guestBookings.length} guest booking(s) to new user ${user.id}`);
                }
            } catch (e) {
                console.error('[signup] guest booking link error:', e);
            }
        })();

        // Send verification email (non-blocking)
        sendVerificationEmail(user.id, email, name, verificationToken).catch(e =>
            console.error('[signup] verification email error:', e)
        );

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error('[signup] error:', e);
        return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
    }
}

export const POST=withPublicOperation(handlePOST,{"route":"/api/auth/signup","method":"POST"});
