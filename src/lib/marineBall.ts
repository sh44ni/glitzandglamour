export const MARINE_BALL_SERVICE_ID = 'marine-ball-formal-hair-makeup';
export const MARINE_BALL_CATEGORY = 'special-events';
export const MARINE_BALL_CATEGORY_LABEL = 'Special Events';

// Auto-hides immediately when Jan 1, 2027 00:00 PST starts (end of Dec 31)
export const MARINE_BALL_POPUP_END = new Date('2027-01-01T00:00:00-08:00');
export const MARINE_BALL_SESSION_KEY = 'se_popup_dismissed_octdec2026';
const LEGACY_MARINE_NAME = 'Marine Ball / Formal Event Hair + Makeup';
export const PUBLIC_MARINE_NAME = 'Marine Ball Hair + Makeup';

/** Correct the old public label without changing linked historical bookings. */
export function publicMarineBallService<T extends { id: string; name: string; description?: string | null }>(service: T): T {
    if (service.id !== MARINE_BALL_SERVICE_ID || service.name !== LEGACY_MARINE_NAME) return service;
    return { ...service, name: PUBLIC_MARINE_NAME, ...('description' in service ? { description: 'Long-wear formal hairstyling and flash-proof HD glam makeup for Marine Corps Ball.' } : {}) };
}

export const MARINE_BALL_SERVICE = {
    id: MARINE_BALL_SERVICE_ID,
    slug: MARINE_BALL_SERVICE_ID,
    name: PUBLIC_MARINE_NAME,
    category: MARINE_BALL_CATEGORY,
    priceFrom: 200,
    priceLabel: 'From $200',
    description:
        'Long-wear formal hairstyling and flash-proof HD glam makeup for Marine Corps Ball.',
    imageUrl: '/special-events/ev-prom.webp',
} as const;

export function isMarineBallPopupActive(nowMs = Date.now()): boolean {
    return nowMs < MARINE_BALL_POPUP_END.getTime();
}

export function isMarineBallPopupPath(pathname?: string | null): boolean {
    if (!pathname) return false;
    return pathname === '/' || pathname === '/special-events' || pathname.startsWith('/special-events/');
}

type MarineBallBookingCandidate = {
    serviceId?: string | null;
    additionalServiceIds?: string | null;
    service?: {
        id?: string | null;
        name?: string | null;
        category?: string | null;
    } | null;
};

/** Marks Marine Ball / Special Events bookings cleanly across admin views and alerts. */
export function isMarineBallBooking(booking?: MarineBallBookingCandidate | null): boolean {
    if (!booking) return false;
    if (booking.serviceId === MARINE_BALL_SERVICE_ID || booking.service?.id === MARINE_BALL_SERVICE_ID) {
        return true;
    }
    if (booking.service?.category === MARINE_BALL_CATEGORY) return true;
    if (
        booking.additionalServiceIds
            ?.split(',')
            .map(id => id.trim())
            .includes(MARINE_BALL_SERVICE_ID)
    ) {
        return true;
    }
    return /marine\s*(?:corps\s*)?ball/i.test(booking.service?.name || '');
}
