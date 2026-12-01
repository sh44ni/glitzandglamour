'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { getMeasurementClient } from '@/lib/analytics/client';
export default function PageTracker() {
    const pathname = usePathname();
    useEffect(() => {
        const enableAnimations = () => document.documentElement.classList.add('anim-ready');
        const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'] as const;
        events.forEach(event => window.addEventListener(event, enableAnimations, { once: true, passive: true }));
        return () => events.forEach(event => window.removeEventListener(event, enableAnimations));
    }, []);
    useEffect(() => {
        const measurement = getMeasurementClient();
        measurement.navigate(pathname, document.visibilityState !== 'hidden');
        return () => measurement.flush();
    }, [pathname]);
    return null;
}
