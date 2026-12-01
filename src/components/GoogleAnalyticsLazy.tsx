'use client';
import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { GA_MODE, analyticsConsent, getMeasurementClient } from '@/lib/analytics/client';
function emitGaEvent(name: string, params: Record<string, unknown>) {
    if (name === 'page_view') {
        // Apply the queued visit's sanitized context before its event, using
        // Google's campaign_* configuration fields rather than custom utm_* fields.
        window.gtag?.('set', Object.fromEntries(Object.entries(params).filter(([key]) => key !== 'event_id')));
    }
    window.gtag?.('event', name, params);
}
// Explicit mode requires verified stream/history settings (account gate E1).
export default function GoogleAnalyticsLazy({ gaId }: { gaId: string }) {
    const [load, setLoad] = useState(false);
    const ready = useRef(false);
    const connect = () => {
        if (analyticsConsent() === 'permitted')
            getMeasurementClient().connectGa(emitGaEvent);
    };
    useEffect(() => {
        if (GA_MODE === 'off' || !/^G-[A-Z0-9]+$/.test(gaId)) return;
        const measurement = getMeasurementClient();
        const update = () => {
            const permitted = analyticsConsent() === 'permitted';
            measurement.setConsent(analyticsConsent());
            const flags = window as unknown as Record<string, unknown>;
            flags['ga-disable-' + gaId] = !permitted;
            if (!permitted) { measurement.connectGa(null); return; }
            window.dataLayer = window.dataLayer || [];
            window.gtag = window.gtag || function () {
                // Google's command queue uses the Arguments object.
                // eslint-disable-next-line prefer-rest-params -- Match the documented Google tag bootstrap protocol.
                window.dataLayer!.push(arguments);
            };
            const key = '__glitz_ga_' + gaId;
            if (!flags[key]) {
                flags[key] = true;
                window.gtag('js', new Date());
                window.gtag('config', gaId, GA_MODE === 'explicit' ? { send_page_view: false } : { page_path: location.pathname });
            }
            // Keep the bounded, expiring application queue until the script is
            // ready instead of moving unbounded pre-load events into dataLayer.
            if (ready.current) measurement.connectGa(emitGaEvent);
            setLoad(true);
        };
        update();
        window.addEventListener('glitz:analytics-consent', update);
        window.addEventListener('storage', update);
        return () => {
            measurement.connectGa(null);
            window.removeEventListener('glitz:analytics-consent', update);
            window.removeEventListener('storage', update);
        };
    }, [gaId]);
    return load ? <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" onReady={() => { ready.current = true; connect(); }} /> : null;
}
