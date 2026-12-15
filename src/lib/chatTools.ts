import { prisma } from './prisma';
import { Prisma } from '@prisma/client';
import { MARINE_BALL_SERVICE_ID, PUBLIC_MARINE_NAME, publicMarineBallService } from './marineBall';
import { sendBookingReceived } from './email';
import { sendBookingSMS } from './sms';
import { POLICY_TOOL_SUMMARY } from './studioPolicies';
import { getOriginBadgeConfig, type OriginBadgeConfig } from './originBadges';
import {
    formatClientNotes,
    isValidChatUploadUrl,
    normalizeDiscoverySource,
} from './kittyEmotes';
import {
    DAY_START,
    DAY_END,
    getDayAvailability,
    findNextOpenDateAvailability,
    checkSlotAvailable,
    getPacificNow,
    getServiceDurationMins,
    hasKnownServiceDuration,
    normalizeDateYmd,
    timeToMinutes,
    minutesToTime12,
    type TimeSlotItem,
} from './availability';

export type AvailabilityWidgetData = {
    date: string;
    formattedDate: string;
    available: boolean;
    blocked: boolean;
    slots: TimeSlotItem[];
};

export type AttributionSavedData = {
    bookingId: string;
    source: string;
    badge: OriginBadgeConfig | null;
};

// ── Tool definitions (OpenAI function-calling format) ────────────────
export const TOOL_DEFINITIONS = [
    {
        type: 'function' as const,
        function: {
            name: 'get_services',
            description:
                'Get active services and current starting prices for one category. Without a category, return category choices only. Use this for service and price questions.',
            parameters: {
                type: 'object',
                properties: {
                    category: {
                        type: 'string',
                        enum: ['nails', 'pedicures', 'haircolor', 'haircuts', 'waxing', 'facials', 'special-events'],
                        description: 'Optional category filter',
                    },
                },
            },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'check_availability',
            description:
                'Check real-time availability for a specific date by reading the live calendar. Returns actual free time windows AND occupied/unavailable windows based on existing bookings, manual time blocks set by the owner, and blocked dates. ALWAYS call this before suggesting any time slot to a client — never estimate or calculate availability yourself.',
            parameters: {
                type: 'object',
                properties: {
                    date: {
                        type: 'string',
                        description: 'Date in YYYY-MM-DD format',
                    },
                    serviceId: {
                        type: 'string',
                        description: 'Active service ID, slug, or exact name so availability accounts for its duration',
                    },
                },
                required: ['date', 'serviceId'],
            },
        },
    },
        {
        type: 'function' as const,
        function: {
            name: 'create_booking',
            description:
                'Create a new booking appointment. ONLY call this after the client has confirmed their service, date, time, full name, phone number, AND you have gathered their design/service requirements (or noted they prefer consultation in person) plus inspected any uploaded inspo photos. The booking is pending — the studio will reach out to finalize and collect the retainer.',
            parameters: {
                type: 'object',
                properties: {
                    serviceId: {
                        type: 'string',
                        description: 'The service ID from the database',
                    },
                    date: {
                        type: 'string',
                        description: 'Preferred date in YYYY-MM-DD format',
                    },
                    time: {
                        type: 'string',
                        description: 'Preferred time, e.g. "2:00 PM"',
                    },
                    guestName: {
                        type: 'string',
                        description: "Client's full name",
                    },
                    guestPhone: {
                        type: 'string',
                        description: "Client's phone number",
                    },
                    guestEmail: {
                        type: 'string',
                        description: "Client's email (optional)",
                    },
                    notes: {
                        type: 'string',
                        description:
                            'Concise structured summary of the client’s requirements & preferences (nail shape/length/art/chrome/removal needs, hair history/box dye/target tone, skin sensitivities, plus key details seen in uploaded inspo photos). Write ONLY client requirements — never write "Booked via Hello Kitty".',
                    },
                    inspoImageUrls: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'Optional list of validated uploaded studio inspo image URLs (/api/images/uploads/...) shared in this chat (up to 5).',
                    },
                },
                required: ['serviceId', 'date', 'time', 'guestName', 'guestPhone'],
            },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'get_business_info',
            description:
                'Get studio hours, location, policies, contact info (including Jojo\'s phone number), and social media links. Use this when someone asks how to contact, call, text, or reach the studio.',
            parameters: { type: 'object', properties: {} },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'get_special_events',
            description:
                'Identify an event and return its approved starting price and booking or inquiry path. Ask for clarification when the event is unclear.',
            parameters: {
                type: 'object',
                properties: {
                    eventType: {
                        type: 'string',
                        description:
                            'Optional event type or slug: "weddings-bridal", "quinceaneras", "marine-ball", "on-location-hair-makeup", "sweet-16-birthdays".',
                    },
                },
            },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'get_loyalty_info',
            description:
                'Get information about the loyalty program, stamp cards, rewards, birthday perks, referral program, and insider benefits. Use this when someone asks about rewards, loyalty, stamps, discounts, referrals, or membership perks.',
            parameters: {
                type: 'object',
                properties: {
                    userId: {
                        type: 'string',
                        description: 'Optional user ID to get their personal loyalty card status',
                    },
                    email: {
                        type: 'string',
                        description: 'Optional email to look up their personal loyalty card status if userId is unknown',
                    },
                    phone: {
                        type: 'string',
                        description: 'Optional phone number to look up their personal loyalty card status if userId is unknown',
                    },
                },
            },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'get_reviews_summary',
            description:
                'Get a summary of recent reviews and the studio\'s overall rating. Use this when someone asks about reviews, ratings, reputation, or what other clients think.',
            parameters: { type: 'object', properties: {} },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'get_blocked_dates',
            description:
                'Get all upcoming full-day blocked dates ("No More Bookings") and admin manual time blocks from the studio calendar. Use this to check which dates or windows cannot be booked at all, or when a client asks what days the studio is closed or unavailable.',
            parameters: {
                type: 'object',
                properties: {
                    from: {
                        type: 'string',
                        description: 'Optional start date in YYYY-MM-DD format (defaults to today)',
                    },
                },
            },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'transfer_to_human',
            description:
                'Transfer the chat to a real person (JoJo or Lava) by sending them an SMS notification. Use this when: (1) the customer explicitly asks to speak to a real person, a human, or a manager, OR (2) you are confused about what the customer is asking and cannot help them after trying. Do NOT use this for simple questions you can answer.',
            parameters: {
                type: 'object',
                properties: {
                    reason: {
                        type: 'string',
                        description: 'Brief reason for the transfer, e.g. "client requested human" or "unable to understand request"',
                    },
                },
                required: ['reason'],
            },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'save_booking_discovery_source',
            description:
                'Record how the client heard about Glitz & Glamour Studio (e.g. Google, Instagram, Facebook, TikTok, Yelp, Word of Mouth, Walked / Drove By, Other) onto the booking just created in this chat. ONLY call this after create_booking succeeded and the client tells you how they found the studio.',
            parameters: {
                type: 'object',
                properties: {
                    source: {
                        type: 'string',
                        description: 'How the client found the studio (e.g. "Google", "Instagram", "Facebook", "TikTok", "Yelp", "Word of Mouth", "Walked / Drove By", or custom text)',
                    },
                },
                required: ['source'],
            },
        },
    },
];

/** Keep the essential booking and handoff tools, adding specialist tools when relevant. */
export function selectKittyTools(text: string, hasBooking: boolean) {
    const keep = new Set(['get_services', 'check_availability', 'create_booking', 'get_business_info', 'get_special_events', 'transfer_to_human']);
    if (/\b(?:loyalty|rewards?|stamps?|points?|birthday|referr?al|membership|member|vip)\b/i.test(text)) keep.add('get_loyalty_info');
    if (/\b(?:reviews?|ratings?|testimonials?|reputation|yelp|clients?\s+(?:say|think)|opinions?)\b/i.test(text)) keep.add('get_reviews_summary');
    if (/\b(?:blocked|closed|unavailable)\b/i.test(text) && /\b(?:dates?|days?|calendar)\b/i.test(text)) keep.add('get_blocked_dates');
    if (hasBooking) keep.add('save_booking_discovery_source');
    return TOOL_DEFINITIONS.filter(tool => keep.has(tool.function.name));
}

// ── Tool executor ────────────────────────────────────────────────────
export async function executeTool(
    name: string,
    args: Record<string, unknown>,
    context: { userId?: string | null; ip?: string; conversationId?: string; conversationInspoUrls?: string[] }
): Promise<{
    result: string;
    bookingCard?: BookingCardData;
    availabilityWidget?: AvailabilityWidgetData;
    attributionSaved?: AttributionSavedData;
}> {
    switch (name) {
        case 'get_services':
            return { result: await toolGetServices(args) };
        case 'check_availability':
            return toolCheckAvailability(args);
        case 'get_blocked_dates':
            return { result: await toolGetBlockedDates(args) };
        case 'create_booking':
            return toolCreateBooking(args, context);
        case 'save_booking_discovery_source':
            return toolSaveBookingDiscoverySource(args, context);
        case 'get_business_info':
            return { result: toolGetBusinessInfo() };
        case 'get_special_events':
            return { result: await toolGetSpecialEvents(args) };
        case 'get_loyalty_info':
            return { result: await toolGetLoyaltyInfo(args, context) };
        case 'get_reviews_summary':
            return { result: await toolGetReviewsSummary() };
        case 'transfer_to_human':
            return { result: await toolTransferToHuman(args, context) };
        default:
            return { result: JSON.stringify({ error: `Unknown tool: ${name}` }) };
    }
}

export type BookingCardData = {
    bookingId: string;
    service: string;
    priceLabel: string;
    date: string;
    time: string;
    guestName: string;
    status: 'pending';
    notes?: string | null;
    inspoImageUrls?: string[];
    heardFrom?: string | null;
};

// ── get_services ─────────────────────────────────────────────────────
async function toolGetServices(args: Record<string, unknown>): Promise<string> {
    const category = typeof args.category === 'string' ? args.category.trim() : '';
    if (!category) {
        return JSON.stringify({
            categories: ['nails', 'pedicures', 'haircolor', 'haircuts', 'waxing', 'facials', 'special-events'],
            message: 'Ask which category the client would like to explore.',
        });
    }
    try {
        const services = await prisma.service.findMany({
            where: { isActive: true, category },
            orderBy: { displayOrder: 'asc' },
            select: { id: true, name: true, category: true, priceLabel: true, durationMins: true },
        });
        return JSON.stringify({ count: services.length, services: services.map(publicMarineBallService) });
    } catch {
        return JSON.stringify({ error: 'The live service list is unavailable. Ask the studio to confirm prices and services.' });
    }
}

// ── check_availability ───────────────────────────────────────────────
async function resolveActiveService(identifier: string) {
    const key = identifier.trim();
    if (!key) return null;
    if (key.toLowerCase() === PUBLIC_MARINE_NAME.toLowerCase()) {
        const marine = await prisma.service.findFirst({ where: { id: MARINE_BALL_SERVICE_ID, isActive: true } });
        if (marine) return publicMarineBallService(marine);
    }
    const direct = await prisma.service.findFirst({
        where: { isActive: true, OR: [{ id: key }, { slug: key }] },
    });
    if (direct) return publicMarineBallService(direct);
    const exactNames = await prisma.service.findMany({
        where: { isActive: true, name: { equals: key, mode: 'insensitive' } },
        take: 2,
    });
    return exactNames.length === 1 ? publicMarineBallService(exactNames[0]) : null;
}

/** A deterministic review tied to the exact fields that will be submitted. */
export async function bookingConfirmation(args: Record<string, unknown>): Promise<{ text?: string; error?: string; normalized?: Record<string, unknown> }> {
    const str = (value: unknown, max: number) => typeof value === 'string' && value.length <= max ? value.trim().replace(/\s+/g, ' ') : '';
    const service = await resolveActiveService(str(args.serviceId, 160));
    const date = normalizeDateYmd(str(args.date, 24));
    const rawTime = str(args.time, 24);
    const timeMins = timeToMinutes(rawTime);
    const name = str(args.guestName, 120);
    const phone = str(args.guestPhone, 40);
    const notes = str(args.notes, 500);
    const email = str(args.guestEmail, 254);
    if (!service || !date || timeMins < 0 || !name || phone.replace(/\D/g, '').length < 10 || !notes || (args.guestEmail && !email)) {
        return { error: 'Please provide the service, date, time, full name, phone number, and your preferences or let us know you prefer to decide in person.' };
    }
    if (!hasKnownServiceDuration(service)) return { error: 'Please contact the studio to confirm this service’s duration.' };
    const slot = await checkSlotAvailable(date, rawTime, getServiceDurationMins(service));
    if (!slot.ok) return { error: 'That time cannot be booked. Please choose another available time.' };
    const text = `Before I submit your pending request: ${service.name} on ${date} at ${slot.normalizedTime}, for ${name}, phone ${phone}${email ? `, email ${email}` : ''}. Preferences: ${notes}. Does that look correct?`;
    return { text, normalized: { ...args, serviceId: service.id, date, time: slot.normalizedTime, guestName: name, guestPhone: phone, guestEmail: email || undefined, notes } };
}

async function toolCheckAvailability(
    args: Record<string, unknown>
): Promise<{ result: string; availabilityWidget?: AvailabilityWidgetData }> {
    const rawDate = typeof args.date === 'string' ? args.date : '';
    const date = normalizeDateYmd(rawDate);
    if (!date) {
        return { result: JSON.stringify({ error: 'Invalid date format. Use YYYY-MM-DD.' }) };
    }

    const serviceArg = typeof args.serviceId === 'string' ? args.serviceId.trim() : '';
    const matchedService = serviceArg ? await resolveActiveService(serviceArg) : null;
    if (!matchedService) {
        return { result: JSON.stringify({ error: 'Choose a specific active service before checking available times.' }) };
    }
    if (!hasKnownServiceDuration(matchedService)) {
        return { result: JSON.stringify({ error: 'The service duration is not available. Please contact the studio to check appointment times.' }) };
    }
    const durationMins = getServiceDurationMins(matchedService);

    const { today } = getPacificNow();
    if (date < today) {
        const nextOpen = await findNextOpenDateAvailability(today, 30, durationMins);
        return {
            result: JSON.stringify({
                error: `Cannot check availability for past dates (${date}). Today is ${today}.`,
                date,
                serviceChecked: { id: matchedService.id, name: matchedService.name, durationMins },
                nextAvailableDate: nextOpen
                    ? {
                        date: nextOpen.date,
                        formattedDate: nextOpen.formattedDate,
                        freeWindows: nextOpen.freeWindows,
                        occupiedWindows: nextOpen.occupiedWindows,
                        availableSlots: nextOpen.availableSlots,
                    }
                    : undefined,
            }),
            availabilityWidget: nextOpen
                ? {
                    date: nextOpen.date,
                    formattedDate: nextOpen.formattedDate,
                    available: true,
                    blocked: false,
                    slots: nextOpen.chatSlots,
                }
                : undefined,
        };
    }

    const avail = await getDayAvailability(date, { durationMins });

    // If this date is blocked or fully booked, also look up the next open date
    if (!avail.available) {
        const nextOpen = await findNextOpenDateAvailability(date, 30, durationMins);
        const widget: AvailabilityWidgetData | undefined = nextOpen
            ? {
                date: nextOpen.date,
                formattedDate: nextOpen.formattedDate,
                available: true,
                blocked: false,
                slots: nextOpen.chatSlots,
            }
            : undefined;

        return {
            result: JSON.stringify({
                date,
                formattedDate: avail.formattedDate,
                available: false,
                blocked: avail.blocked,
                serviceChecked: { id: matchedService.id, name: matchedService.name, durationMins },
                occupiedWindows: avail.occupiedWindows,
                freeWindows: [],
                availableSlots: [],
                bookedSlots: avail.bookedSlots,
                existingBookings: avail.existingBookings,
                manualBlocks: avail.manualBlocks,
                note: 'This date is unavailable. Please choose another date.',
                message: 'This date is unavailable. Please choose another date.',
                reason: avail.blockReason || undefined,
                nextAvailableDate: nextOpen
                    ? {
                        date: nextOpen.date,
                        formattedDate: nextOpen.formattedDate,
                        freeWindows: nextOpen.freeWindows,
                        occupiedWindows: nextOpen.occupiedWindows,
                        availableSlots: nextOpen.availableSlots,
                        bookedSlots: nextOpen.bookedSlots,
                    }
                    : undefined,
            }),
            availabilityWidget: widget,
        };
    }

    return {
        result: JSON.stringify({
            date: avail.date,
            formattedDate: avail.formattedDate,
            available: avail.available,
            blocked: avail.blocked,
            serviceChecked: matchedService ? { id: matchedService.id, name: matchedService.name, durationMins } : undefined,
            occupiedWindows: avail.occupiedWindows,
            freeWindows: avail.freeWindows,
            freeWindowCount: avail.freeWindowCount,
            totalFreeMinutes: avail.totalFreeMinutes,
            availableSlots: avail.availableSlots,
            bookedSlots: avail.bookedSlots,
            existingBookings: avail.existingBookings,
            manualBlocks: avail.manualBlocks,
            note: avail.occupiedWindows.length > 0
                ? `${avail.availableSlots.length} open time slots (${avail.freeWindows.join(', ')}). OCCUPIED/UNAVAILABLE windows that MUST NOT be offered: ${avail.occupiedWindows.join(', ')}.`
                : `${avail.availableSlots.length} open time slots available (${avail.freeWindows.join(', ')}) in the interactive selector below.`,
        }),
        availabilityWidget: {
            date: avail.date,
            formattedDate: avail.formattedDate,
            available: avail.available,
            blocked: avail.blocked,
            slots: avail.chatSlots,
        },
    };
}

// ── create_booking ───────────────────────────────────────────────────
async function toolCreateBooking(
    args: Record<string, unknown>,
    context: { userId?: string | null; ip?: string; conversationId?: string; conversationInspoUrls?: string[] }
): Promise<{ result: string; bookingCard?: BookingCardData; availabilityWidget?: AvailabilityWidgetData }> {
    const { serviceId, date: rawDate, time, guestName, guestPhone, guestEmail, notes, inspoImageUrls } = args as {
        serviceId: string;
        date: string;
        time: string;
        guestName: string;
        guestPhone: string;
        guestEmail?: string;
        notes?: string;
        inspoImageUrls?: unknown;
    };

    if (!serviceId || !rawDate || !time || !guestName || !guestPhone) {
        return { result: JSON.stringify({ error: 'Missing required fields: serviceId, date, time, guestName, guestPhone' }) };
    }

    const normalizedDate = normalizeDateYmd(rawDate);
    if (!normalizedDate) {
        return { result: JSON.stringify({ error: 'Invalid date format. Use YYYY-MM-DD.' }) };
    }

    // Resolve active service first so slot check verifies full service duration overlap
    const service = await resolveActiveService(String(serviceId));
    if (!service) {
        return { result: JSON.stringify({ error: `Active service "${serviceId}" not found. Use get_services to find valid service IDs.` }) };
    }
    if (!hasKnownServiceDuration(service)) {
        return { result: JSON.stringify({ error: 'The service duration is not available. Please contact the studio to arrange this appointment.' }) };
    }
    const durationMins = getServiceDurationMins(service);

    // Verify full-day blocks, past dates/times, manual blocks, and existing booking duration overlaps
    const slotCheck = await checkSlotAvailable(normalizedDate, time, durationMins);
    if (!slotCheck.ok) {
        if (slotCheck.dayAvailability.blocked || !slotCheck.dayAvailability.available) {
            const nextOpen = await findNextOpenDateAvailability(normalizedDate, 30, durationMins);
            return {
                result: JSON.stringify({
                    error: slotCheck.reason || 'This date is unavailable. Please choose another date.',
                    blocked: slotCheck.dayAvailability.blocked,
                    fullyUnavailable: true,
                    date: normalizedDate,
                    occupiedWindows: slotCheck.dayAvailability.occupiedWindows,
                    reason: slotCheck.dayAvailability.blockReason || undefined,
                    nextAvailableDate: nextOpen
                        ? {
                            date: nextOpen.date,
                            formattedDate: nextOpen.formattedDate,
                            freeWindows: nextOpen.freeWindows,
                            availableSlots: nextOpen.availableSlots,
                        }
                        : undefined,
                }),
                availabilityWidget: nextOpen
                    ? {
                        date: nextOpen.date,
                        formattedDate: nextOpen.formattedDate,
                        available: true,
                        blocked: false,
                        slots: nextOpen.chatSlots,
                    }
                    : undefined,
            };
        }
        return {
            result: JSON.stringify({
                error: slotCheck.reason,
                conflict: true,
                date: normalizedDate,
                requestedTime: time,
                occupiedWindows: slotCheck.dayAvailability.occupiedWindows,
                freeWindows: slotCheck.dayAvailability.freeWindows,
                availableSlots: slotCheck.dayAvailability.availableSlots,
                bookedSlots: slotCheck.dayAvailability.bookedSlots,
            }),
            availabilityWidget: {
                date: slotCheck.dayAvailability.date,
                formattedDate: slotCheck.dayAvailability.formattedDate,
                available: true,
                blocked: false,
                slots: slotCheck.dayAvailability.chatSlots,
            },
        };
    }
    const normalizedTime = slotCheck.normalizedTime;

    // Auto-link if email matches existing user
    let userId: string | null = context.userId || null;
    if (!userId && guestEmail) {
        const existing = await prisma.user.findUnique({ where: { email: guestEmail } });
        if (existing) userId = existing.id;
    }

    const blockConditions = [
        ...(userId ? [{ userId }] : []),
        ...(guestEmail ? [{ guestEmail }] : []),
        ...(guestPhone ? [{ guestPhone }] : []),
    ];
    if (blockConditions.length) {
        const blocks = await prisma.clientBlock.findMany({ where: { OR: blockConditions, liftedAt: null }, select: { expiresAt: true } });
        if (blocks.some(block => !block.expiresAt || block.expiresAt > new Date())) {
            return { result: JSON.stringify({ error: 'Please contact the studio to arrange this appointment.' }) };
        }
    }

    // Merge validated inspo URLs from tool args and conversation history (deduped, max 5)
    const rawCandidateUrls = [
        ...(Array.isArray(inspoImageUrls) ? inspoImageUrls : []),
        ...(context.conversationInspoUrls || []),
    ];
    const mergedInspoUrls: string[] = [];
    const seenUrls = new Set<string>();
    for (const url of rawCandidateUrls) {
        if (!isValidChatUploadUrl(url)) continue;
        const cleanUrl = url.trim();
        if (seenUrls.has(cleanUrl)) continue;
        seenUrls.add(cleanUrl);
        mergedInspoUrls.push(cleanUrl);
        if (mergedInspoUrls.length >= 5) break;
    }

    // Store ONLY clean client requirements in notes (channel is tracked via bookingChannel)
    const cleanNotes = formatClientNotes(typeof notes === 'string' ? notes : null);

    const reservation = await prisma.$transaction(async () => {
        const freshSlot = await checkSlotAvailable(normalizedDate, normalizedTime, durationMins);
        if (!freshSlot.ok) return { freshSlot, booking: null };
        const booking = await prisma.booking.create({
        data: {
            userId,
            guestName: userId ? null : guestName,
            guestEmail: userId ? null : (guestEmail || null),
            guestPhone: userId ? null : guestPhone,
            serviceId: service.id,
            preferredDate: normalizedDate,
            preferredTime: normalizedTime,
            notes: cleanNotes,
            inspoImageUrls: mergedInspoUrls,
            bookingChannel: 'HELLO_KITTY',
            status: 'PENDING',
            bookingIp: context.ip || null,
        },
        });
        return { freshSlot, booking };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (!reservation.booking) {
        return {
            result: JSON.stringify({ error: reservation.freshSlot.reason || 'Availability changed. Please choose another time.', conflict: true }),
            availabilityWidget: {
                date: reservation.freshSlot.dayAvailability.date,
                formattedDate: reservation.freshSlot.dayAvailability.formattedDate,
                available: reservation.freshSlot.dayAvailability.available,
                blocked: reservation.freshSlot.dayAvailability.blocked,
                slots: reservation.freshSlot.dayAvailability.chatSlots,
            },
        };
    }
    const booking = reservation.booking;

    // ── Auto-label the chat conversation & bind booking ID for attribution ──
    if (context.conversationId) {
        await prisma.chatConversation.update({
            where: { id: context.conversationId },
            data: {
                label: `Booking: ${service.name}`,
                hasBooking: true,
                lastBookingId: booking.id,
            },
        }).catch(err => console.error('[chat] Failed to label conversation:', err));
    }

    // Fire notifications (same flow as regular bookings)
    const name = guestName || 'Customer';
    if (guestEmail) {
        sendBookingReceived(booking.id, guestEmail, name, service.name, normalizedDate, normalizedTime).catch(console.error);
    }
    const smsNotes = cleanNotes
        ? `[Kitty AI] ${cleanNotes}${mergedInspoUrls.length ? ` (+${mergedInspoUrls.length} inspo photo${mergedInspoUrls.length > 1 ? 's' : ''})` : ''}`
        : `[Kitty AI] No requirements noted${mergedInspoUrls.length ? ` (+${mergedInspoUrls.length} inspo photo${mergedInspoUrls.length > 1 ? 's' : ''})` : ''}`;
    sendBookingSMS(booking.id, name, service.name, normalizedDate, normalizedTime, smsNotes, guestPhone).catch(console.error);

    const card: BookingCardData = {
        bookingId: booking.id,
        service: service.name,
        priceLabel: service.priceLabel,
        date: normalizedDate,
        time: normalizedTime,
        guestName: name,
        status: 'pending',
        notes: cleanNotes,
        inspoImageUrls: mergedInspoUrls,
    };

    return {
        result: JSON.stringify({
            success: true,
            bookingId: booking.id,
            inspoCount: mergedInspoUrls.length,
            message: `Booking request submitted! ${service.name} on ${normalizedDate} at ${normalizedTime} for ${name}. This is a PENDING request — our team will reach out to finalize pricing and collect a retainer to fully confirm the appointment. Now celebrate warmly and ask the client one quick question: how they found Glitz & Glamour Studio (e.g., Google, Instagram, Facebook, TikTok, Yelp, or a friend).`,
        }),
        bookingCard: card,
    };
}

// ── get_blocked_dates ───────────────────────────────────────────────
async function toolGetBlockedDates(args: Record<string, unknown>): Promise<string> {
    const { today } = getPacificNow();
    const parsedFrom = typeof args.from === 'string' ? normalizeDateYmd(args.from) : null;
    const from = parsedFrom && parsedFrom >= today ? parsedFrom : today;
    try {
        const [blocked, manualBlocks] = await Promise.all([
            prisma.blockedDate.findMany({
                where: { date: { gte: from } },
                orderBy: { date: 'asc' },
                select: { date: true, reason: true },
            }),
            prisma.manualBlock.findMany({
                where: { date: { gte: from } },
                orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
                select: { date: true, startTime: true, endTime: true, reason: true },
            }),
        ]);

        const formattedManualBlocks = (manualBlocks as { date: string; startTime: string; endTime: string; reason: string | null }[]).map(b => {
            const s = timeToMinutes(b.startTime);
            const e = timeToMinutes(b.endTime);
            const windowLabel = s >= 0 && e > s ? `${minutesToTime12(s)} – ${minutesToTime12(e)}` : `${b.startTime} – ${b.endTime}`;
            return {
                date: b.date,
                window: windowLabel,
                isFullDay: s >= 0 && s <= DAY_START && e >= DAY_END,
                reason: b.reason || 'Admin time block',
            };
        });

        return JSON.stringify({
            from,
            count: blocked.length,
            blockedDates: blocked.map(b => ({
                date: b.date,
                reason: b.reason || 'No More Bookings / Studio Closed',
                message: 'This date is unavailable. Please choose another date.',
            })),
            manualBlockCount: formattedManualBlocks.length,
            manualBlocks: formattedManualBlocks,
            note: 'blockedDates (and any manualBlock marked isFullDay: true) prevent ALL bookings on those dates. Partial manualBlocks disable those time windows. NEVER call create_booking on blocked dates or inside blocked windows.',
        });
    } catch {
        return JSON.stringify({ count: 0, blockedDates: [], manualBlockCount: 0, manualBlocks: [], error: 'Failed to retrieve blocked dates' });
    }
}

// ── get_business_info ────────────────────────────────────────────────
function toolGetBusinessInfo(): string {
    return JSON.stringify({
        name: 'Glitz & Glamour Studio',
        owner: 'Jojo',
        location: {
            address: '935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078',
            area: 'San Marcos, CA (North San Diego County)',
            note: 'We recently moved! New address: 935 W San Marcos Blvd, Suite 101, San Marcos, CA. Former location: 812 Frances Dr, Vista, CA (no longer serving there).',
        },
        hours: {
            note: 'Open Monday–Sunday, 9:00 AM to 7:00 PM. Services are by appointment.',
            slots: '9:00 AM – 7:00 PM',
        },
        contact: {
            phone: '(760) 290-5910',
            phoneNote: 'You can call or text Jojo directly at this number',
            website: 'https://www.glitzandglamours.com',
            booking: 'https://www.glitzandglamours.com/book',
            email: 'info@glitzandglamours.com',
        },
        social: {
            instagram: '@glitzandglamourstudio',
            instagramUrl: 'https://www.instagram.com/glitzandglamourstudio/',
            note: 'Follow us on Instagram for the latest looks, behind-the-scenes, and client transformations!',
        },
        policies: {
            booking: 'All bookings are pending until confirmed by the studio. We will reach out to finalize details, discuss pricing, and collect a retainer.',
            pricing: 'Prices shown are starting points. Final pricing is confirmed in person before the appointment begins based on length, design, and add-ons.',
            studioPolicies: POLICY_TOOL_SUMMARY,
        },
        categories: ['Nails', 'Pedicures', 'Hair Color', 'Haircuts', 'Waxing', 'Facials'],
        specialNote: 'Jojo is bilingual (English & Spanish) and welcomes all clients! 🇺🇸🇲🇽',
    });
}

// ── get_special_events ───────────────────────────────────────────────
async function toolGetSpecialEvents(args: Record<string, unknown> = {}): Promise<string> {
    try {
        const { SPECIAL_EVENTS_DETAILED } = await import('../data/specialEventsDetailed');

        const rawRequested = (args.eventType || args.slug || args.category || '') as string;
        const requested = rawRequested.toLowerCase().trim();

        if (requested) {
            const exact = SPECIAL_EVENTS_DETAILED.filter(e =>
                e.slug.toLowerCase() === requested ||
                e.aliases.some(alias => alias.toLowerCase() === requested) ||
                e.name.toLowerCase() === requested
            );
            const candidates = [
                [/\b(marine|marines|corps)\b/i, 'marine-ball'],
                [/\b(wedding|bride|bridal)\b/i, 'weddings-bridal'],
                [/\b(quince|quinceanera|quinceañera)\b/i, 'quinceaneras'],
                [/\b(sweet 16|sweet-16|birthday)\b/i, 'sweet-16-birthdays'],
                [/\b(on.location|mobile|travel)\b/i, 'on-location-hair-makeup'],
            ] as const;
            const matchedSlugs = candidates.filter(([pattern]) => pattern.test(requested)).map(([, slug]) => slug);
            const genericOccasion = /\b(prom|homecoming|gala)\b/i.test(requested);
            const found = exact.length === 1 ? exact[0] : matchedSlugs.length === 1 && !genericOccasion ? SPECIAL_EVENTS_DETAILED.find(e => e.slug === matchedSlugs[0]) : undefined;
            if (!found) {
                const knownOccasion = genericOccasion && matchedSlugs.length === 0;
                return JSON.stringify({
                    eventType: rawRequested,
                    ...(knownOccasion ? { pricing: 'Special occasion hair and makeup starts around $185. Jojo confirms the exact quote.' } : {}),
                    inquiryFormUrl: 'https://www.glitzandglamours.com/special-events',
                    message: knownOccasion ? 'Ask Jojo about the details and provide the inquiry link if helpful.' : 'Clarify which event the visitor means before quoting a price.',
                });
            }

            if (found) {
                return JSON.stringify({
                    matchedEvent: {
                        name: found.name,
                        slug: found.slug,
                        directPageUrl: `https://www.glitzandglamours.com/special-events/${found.slug}`,
                    },
                    bookingAndInquiry: found.slug === 'marine-ball'
                        ? {
                            pricing: 'Marine Ball hair and makeup starts at $200. Jojo confirms the final quote.',
                            bookingUrl: 'https://www.glitzandglamours.com/book',
                            directContact: 'Call or text Jojo at (760) 290-5910',
                        }
                        : {
                            pricing: 'Other special-occasion hair and makeup starts around $185. Jojo confirms the final quote.',
                            inquiryFormUrl: 'https://www.glitzandglamours.com/special-events',
                            directContact: 'Call or text Jojo at (760) 290-5910',
                        },
                });
            }
        }

        // Give the assistant a few choices without overwhelming a broad request.
        return JSON.stringify({
            eventChoices: ['Weddings', 'Quinceañeras', 'Prom & Homecoming', 'Marine Ball'],
            message: 'Ask which event the visitor is planning before giving details or pricing.',
        });
    } catch (err) {
        console.error('[chatTools] get_special_events error:', err);
        return JSON.stringify({
            headline: 'Special Events at Glitz & Glamour',
            eventTypes: ['Weddings & Bridal', 'Quinceañeras', 'Prom & Homecoming', 'On-Location Mobile Glam', 'Bridal Showers', 'Baby Showers', 'Sweet 16 & Birthdays', 'Corporate Galas', 'Photoshoots'],
            howToBook: 'Visit https://www.glitzandglamours.com/special-events or call/text Jojo at (760) 290-5910',
            location: '935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078',
        });
    }
}

// ── get_loyalty_info ─────────────────────────────────────────────────
async function toolGetLoyaltyInfo(
    args: Record<string, unknown>,
    context: { userId?: string | null }
): Promise<string> {
    // Get the user's personal loyalty status if they're logged in
    let personalStatus: Record<string, unknown> | null = null;
    let userId = (args.userId as string) || context.userId;

    // Look up by email or phone if userId isn't known
    if (!userId && (args.email || args.phone)) {
        const query: Array<{ email: string } | { phone: string }> = [];
        if (args.email && typeof args.email === 'string') query.push({ email: args.email });
        if (args.phone && typeof args.phone === 'string') query.push({ phone: args.phone });
        
        if (query.length > 0) {
            const user = await prisma.user.findFirst({
                where: { OR: query },
                select: { id: true },
            });
            if (user) userId = user.id;
        }
    }

    if (userId) {
        try {
            const card = await prisma.loyaltyCard.findUnique({
                where: { userId },
                select: {
                    currentStamps: true,
                    lifetimeStamps: true,
                    spinAvailable: true,
                    spinsRedeemed: true,
                    birthdaySpinAvailable: true,
                    isInsider: true,
                    referralCode: true,
                    referralRewards: true,
                },
            });
            if (card) {
                personalStatus = {
                    currentStamps: card.currentStamps,
                    stampsNeeded: 10 - card.currentStamps,
                    lifetimeStamps: card.lifetimeStamps,
                    freeRewardAvailable: card.spinAvailable,
                    birthdayRewardAvailable: card.birthdaySpinAvailable,
                    isInsider: card.isInsider,
                    referralCode: card.referralCode,
                    referralRewards: card.referralRewards,
                };
            }
        } catch (err) {
            console.error('[chatTools] loyalty lookup error:', err);
        }
    }

    return JSON.stringify({
        program: {
            name: 'Glitz & Glamour Loyalty Card',
            howItWorks: 'Earn 1 stamp per completed appointment. After 10 stamps, you get a FREE nail set!',
            stampsToReward: 10,
            reward: 'Free nail set (your choice of style)',
        },
        birthdayPerk: {
            description: 'Birthday month? You get a free Spin the Wheel reward! 🎂',
            howToClaim: 'Make sure your date of birth is in your profile — the reward unlocks automatically during your birthday month.',
        },
        referralProgram: {
            description: 'Refer friends and earn rewards!',
            howItWorks: 'Share your unique referral code. When your friend signs up AND completes their first booking, you earn a bonus stamp.',
            benefit: '1 bonus stamp per successful referral',
        },
        insiderPerks: {
            description: 'Top clients unlock Insider status',
            benefits: ['Priority booking', 'Early access to promotions', 'Exclusive offers'],
        },
        digitalWallets: 'Your loyalty card can be added to both Apple Wallet (iOS) and Google Wallet (Android) for easy pass tracking! 🍎🤖',
        personalStatus: personalStatus || 'Sign up or log in to track your stamps and rewards!',
        signUpUrl: 'https://www.glitzandglamours.com (create an account to start collecting stamps)',
    });
}

// ── get_reviews_summary ──────────────────────────────────────────────
async function toolGetReviewsSummary(): Promise<string> {
    try {
        const [reviews, reviewCount] = await Promise.all([
            prisma.review.findMany({
                orderBy: { createdAt: 'desc' },
                take: 10,
                select: {
                    rating: true,
                    text: true,
                    source: true,
                    authorName: true,
                    user: { select: { name: true } },
                    createdAt: true,
                },
            }),
            prisma.review.count(),
        ]);

        const avgRating = reviews.length > 0
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
            : '5.0';

        return JSON.stringify({
            totalReviews: reviewCount,
            averageRating: avgRating,
            perfectScore: avgRating === '5.0',
            recentReviews: reviews.slice(0, 5).map(r => ({
                name: r.user?.name || r.authorName || 'Client',
                rating: r.rating,
                text: r.text.length > 150 ? r.text.substring(0, 150) + '...' : r.text,
                source: r.source,
                date: r.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            })),
            viewAllUrl: 'https://www.glitzandglamours.com/reviews',
            leaveReviewUrl: 'https://www.glitzandglamours.com/reviews',
            highlights: 'Clients love Jojo\'s attention to detail, warm personality, and stunning nail art. Many mention the studio\'s welcoming atmosphere and professional service.',
        });
    } catch (err) {
        console.error('[chatTools] reviews summary error:', err);
        return JSON.stringify({
            averageRating: '5.0',
            note: 'Glitz & Glamour has a perfect 5-star rating! Visit www.glitzandglamours.com/reviews to read what clients are saying.',
        });
    }
}

// ── transfer_to_human ────────────────────────────────────────────────
const TAKEOVER_NUMBERS = [
    { name: 'JoJo', phone: '+17602905910' },
    { name: 'Lava', phone: '+17602125590' },
];

async function toolTransferToHuman(
    args: Record<string, unknown>,
    context: { conversationId?: string }
): Promise<string> {
    const reason = (args.reason as string) || 'Client requested human assistance';
    const convId = context.conversationId || 'unknown';
    const takeoverLink = new URL(`/admin/chats?takeover=${encodeURIComponent(convId)}`, process.env.CRM_ADMIN_ORIGIN || 'https://admin.glitzandglamours.com').toString();

    const smsBody = `Hey! 👋 It's Kitty — a client needs some assistance. Please take over the chat: ${takeoverLink}`;

    // Label the conversation + store transfer reason
    if (context.conversationId) {
        await prisma.chatConversation.update({
            where: { id: context.conversationId },
            data: {
                label: `🚨 Transfer: ${reason.slice(0, 40)}`,
                transferReason: reason,
            },
        }).catch(err => console.error('[chat] Failed to label transfer:', err));

        // Insert system message so the transfer is logged in chat history
        await prisma.chatMessage.create({
            data: {
                conversationId: context.conversationId,
                role: 'system',
                content: `🔄 Kitty requested a transfer to a real person. Reason: ${reason}`,
            },
        }).catch(err => console.error('[chat] Failed to create transfer message:', err));
    }

    const {dispatchSms}=await import('./sms');
    const results=await Promise.all(TAKEOVER_NUMBERS.map(({phone})=>dispatchSms({bookingId:'handoff',event:'chat_handoff',toId:phone,toNumber:phone,message:smsBody,type:'booking_request'})));
    const sent=results.filter(result=>result.success).length;

    if (sent === 0) {
        // Never claim the team was notified when no text actually went out.
        return JSON.stringify({
            success: false,
            message: 'The team could NOT be notified automatically from here. Tell the client you could not reach the team through chat, and give them Jojo\'s direct number (760) 290-5910 to call or text. Do not say anyone was notified.',
            reason,
        });
    }

    return JSON.stringify({
        success: true,
        message: `Transfer requested. Notifications to ${sent} team member(s) are queued. Tell the client the request was saved, and provide the studio phone number; do not promise that a team member has received it yet.`,
        reason,
    });
}

// ── save_booking_discovery_source ───────────────────────────────────
async function toolSaveBookingDiscoverySource(
    args: Record<string, unknown>,
    context: { userId?: string | null; conversationId?: string }
): Promise<{ result: string; attributionSaved?: AttributionSavedData }> {
    const rawSource = typeof args.source === 'string' ? args.source : '';
    const normalized = normalizeDiscoverySource(rawSource);
    if (!normalized) {
        return { result: JSON.stringify({ error: 'Missing discovery source text.' }) };
    }
    if (!context.conversationId) {
        return { result: JSON.stringify({ error: 'No active conversation context to attach source.' }) };
    }

    // Enforce conversation scoping so arbitrary booking IDs cannot be overwritten
    const conv = await prisma.chatConversation.findUnique({
        where: { id: context.conversationId },
        select: { lastBookingId: true },
    });

    if (!conv?.lastBookingId) {
        return { result: JSON.stringify({ error: 'No booking found in this chat yet.' }) };
    }

    const updated = await prisma.booking.update({
        where: { id: conv.lastBookingId },
        data: { heardFrom: normalized },
        select: { id: true, userId: true, heardFrom: true },
    });

    // Bind permanent origin source on the client account if not yet set
    const targetUserId = updated.userId || context.userId || null;
    if (targetUserId) {
        const user = await prisma.user.findUnique({
            where: { id: targetUserId },
            select: { originSource: true },
        });
        if (user && !user.originSource) {
            await prisma.user.update({
                where: { id: targetUserId },
                data: { originSource: normalized },
            }).catch(err => console.error('[chat] Failed to bind user originSource:', err));
        }
    }

    return {
        result: JSON.stringify({
            success: true,
            bookingId: updated.id,
            heardFrom: normalized,
            message: `Saved discovery source "${normalized}" onto booking.`,
        }),
        attributionSaved: {
            bookingId: updated.id,
            source: normalized,
            badge: getOriginBadgeConfig(normalized),
        },
    };
}

