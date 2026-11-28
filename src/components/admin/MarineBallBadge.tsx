'use client';

import { isMarineBallBooking } from '@/lib/marineBall';

type BadgeProps = {
    booking: Parameters<typeof isMarineBallBooking>[0];
    label?: string;
};

export default function MarineBallBadge({ booking, label = 'Marine Ball' }: BadgeProps) {
    if (!isMarineBallBooking(booking)) return null;
    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '10px',
                fontWeight: 700,
                fontFamily: 'Poppins, sans-serif',
                background: 'rgba(226, 194, 134, 0.16)',
                border: '1px solid rgba(226, 194, 134, 0.45)',
                color: '#F3D9A4',
                whiteSpace: 'nowrap',
            }}
        >
            🎖️ {label}
        </span>
    );
}
