import { ORIGIN_PRESETS } from '../originBadges';

type Booking = {
    status: string;
    heardFrom: string | null;
    user: { originSource: string | null } | null;
    service: { priceFrom: number };
};

export function sourceEarnings(bookings: Booking[]) {
    const rows = new Map<string, { source: string; bookings: number; cents: number }>();
    const aliases = new Map<string, string>();
    for (const { key, label } of ORIGIN_PRESETS) {
        rows.set(key.toLowerCase(), { source: key, bookings: 0, cents: 0 });
        aliases.set(label.toLowerCase(), key.toLowerCase());
    }
    aliases.set('chat gpt', 'chatgpt');
    rows.set('unknown', { source: 'Unknown', bookings: 0, cents: 0 });

    let totalCents = 0;
    let completedBookings = 0;
    for (const booking of bookings) {
        if (booking.status !== 'COMPLETED') continue;
        const source = (booking.heardFrom?.trim() || booking.user?.originSource?.trim() || 'Unknown').replace(/\s+/g, ' ');
        const key = aliases.get(source.toLowerCase()) ?? source.toLowerCase();
        const row = rows.get(key) ?? { source, bookings: 0, cents: 0 };
        const cents = Math.round(booking.service.priceFrom * 100);
        row.bookings++;
        row.cents += cents;
        rows.set(key, row);
        totalCents += cents;
        completedBookings++;
    }

    return {
        totalCents,
        completedBookings,
        rows: [...rows.values()].sort((a, b) => b.cents - a.cents || b.bookings - a.bookings || a.source.localeCompare(b.source)),
    };
}
