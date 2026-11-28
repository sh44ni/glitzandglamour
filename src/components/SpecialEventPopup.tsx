'use client';

import { useEffect, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { Sparkles, Calendar, Clock, X, ChevronRight } from 'lucide-react';
import {
    MARINE_BALL_POPUP_END,
    MARINE_BALL_SERVICE_ID,
    MARINE_BALL_SESSION_KEY,
    isMarineBallPopupActive,
    isMarineBallPopupPath,
} from '@/lib/marineBall';

const BOOK_SERVICE_HREF = `/book?service=${MARINE_BALL_SERVICE_ID}`;
const OPEN_EVENT_NAME = 'open-special-event-popup';

export function triggerSpecialEventPopup() {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(OPEN_EVENT_NAME));
    }
}

/* ─── Countdown hook ─── */
function useCountdown(target: Date) {
    const calc = useCallback(() => {
        const diff = Math.max(0, target.getTime() - Date.now());
        return {
            days: Math.floor(diff / (1000 * 60 * 60 * 24)),
            hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            mins: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
            secs: Math.floor((diff % (1000 * 60)) / 1000),
        };
    }, [target]);
    const [t, setT] = useState(calc);
    useEffect(() => {
        const id = setInterval(() => setT(calc()), 1000);
        return () => clearInterval(id);
    }, [calc]);
    return t;
}

/* ─── Highlights ─── */
const HIGHLIGHTS = [
    { icon: <Sparkles size={16} color="#ff7aae" />, text: 'Marine Ball / Formal Event Hair + Makeup — Starting at $200' },
    { icon: <Calendar size={16} color="#ff7aae" />, text: 'Flash-proof glam & updos built to hold through Midnight' },
    { icon: <Clock size={16} color="#E2C286" />, text: 'Reserve now before Dec 31 — Oct–Dec spots fill quickly' },
];

/* ══════════════════════════════════════════════════════════════════════════ */
export default function SpecialEventPopup({ forceOpen, onClose }: { forceOpen?: boolean; onClose?: () => void } = {}) {
    const [visible, setVisible] = useState(false);
    const [bannerVisible, setBannerVisible] = useState(false);
    const { days, hours, mins, secs } = useCountdown(MARINE_BALL_POPUP_END);
    const pathname = usePathname();

    // Show non-blocking floating announcement pill on Home and Special Events pages until dismissed
    useEffect(() => {
        if (!isMarineBallPopupActive()) {
            setBannerVisible(false);
            return;
        }
        if (typeof window === 'undefined') return;
        if (sessionStorage.getItem(MARINE_BALL_SESSION_KEY)) {
            setBannerVisible(false);
            return;
        }
        setBannerVisible(isMarineBallPopupPath(pathname));
    }, [pathname]);

    // External trigger from inline countdown strip
    useEffect(() => {
        const onOpen = () => {
            if (isMarineBallPopupActive()) setVisible(true);
        };
        window.addEventListener(OPEN_EVENT_NAME, onOpen);
        return () => window.removeEventListener(OPEN_EVENT_NAME, onOpen);
    }, []);

    // Force-open prop compatibility
    useEffect(() => {
        if (forceOpen && isMarineBallPopupActive()) setVisible(true);
    }, [forceOpen]);

    // Lock scroll + ESC key (only when full modal is open, never for the floating pill)
    useEffect(() => {
        if (!visible) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss(); };
        window.addEventListener('keydown', handleKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', handleKey);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visible]);

    function dismiss() {
        if (typeof window !== 'undefined') {
            sessionStorage.setItem(MARINE_BALL_SESSION_KEY, '1');
        }
        setVisible(false);
        setBannerVisible(false);
        onClose?.();
    }

    if (!isMarineBallPopupActive()) return null;

    if (!visible && !bannerVisible) return null;

    if (!visible && bannerVisible) {
        return createPortal(
            <>
                <div
                    role="region"
                    aria-label="Marine Ball and Formal Season Announcement"
                    className="se-floating-pill"
                    style={{
                        position: 'fixed',
                        left: '50%',
                        bottom: '18px',
                        transform: 'translateX(-50%)',
                        zIndex: 8500,
                        width: 'min(94vw, 680px)',
                        background: 'rgba(18, 9, 15, 0.94)',
                        backdropFilter: 'blur(14px)',
                        WebkitBackdropFilter: 'blur(14px)',
                        border: '1px solid rgba(255, 45, 120, 0.4)',
                        borderRadius: '999px',
                        padding: '10px 14px 10px 18px',
                        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.7), 0 0 24px rgba(255, 45, 120, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        flexWrap: 'wrap',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                        <Sparkles size={15} color="#ff7aae" style={{ flexShrink: 0 }} aria-hidden="true" />
                        <span style={{
                            fontFamily: "'Poppins', sans-serif",
                            fontSize: '12.5px',
                            fontWeight: 600,
                            color: '#fff',
                            lineHeight: 1.3,
                        }}>
                            Oct–Dec Formal Season <span style={{ color: '#ff8ab8' }}>· Spots Open</span>
                        </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <Link
                            href={BOOK_SERVICE_HREF}
                            onClick={dismiss}
                            className="btn-primary"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '7px 14px',
                                borderRadius: '999px',
                                fontFamily: "'Poppins', sans-serif",
                                fontSize: '12px',
                                fontWeight: 700,
                                color: '#fff',
                                textDecoration: 'none',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            <span>Book Marine Ball ($200+)</span>
                            <ChevronRight size={13} aria-hidden="true" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setVisible(true)}
                            style={{
                                padding: '7px 12px',
                                borderRadius: '999px',
                                background: 'rgba(255, 45, 120, 0.14)',
                                border: '1px solid rgba(255, 130, 180, 0.35)',
                                color: '#ff9ec2',
                                fontFamily: "'Poppins', sans-serif",
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            View Details
                        </button>
                        <button
                            type="button"
                            onClick={dismiss}
                            aria-label="Close announcement"
                            style={{
                                width: '30px',
                                height: '30px',
                                borderRadius: '50%',
                                background: 'rgba(255, 255, 255, 0.08)',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                color: '#f0e4ea',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                flexShrink: 0,
                            }}
                        >
                            <X size={14} />
                        </button>
                    </div>
                </div>
                <style>{`
                    @media (max-width: 768px) {
                        .se-floating-pill {
                            bottom: calc(env(safe-area-inset-bottom, 0px) + 74px) !important;
                            border-radius: 20px !important;
                            padding: 10px 14px !important;
                        }
                    }
                `}</style>
            </>,
            document.body
        );
    }

    const pad = (n: number) => String(n).padStart(2, '0');

    /* compact countdown digit */
    const digit = (val: number, label: string) => (
        <div style={{ textAlign: 'center' }}>
            <div className="se-digit" style={{
                position: 'relative',
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,45,120,0.28)',
                borderRadius: '10px',
                padding: '6px 10px',
                minWidth: '38px',
                fontFamily: "'Poppins', sans-serif",
                fontWeight: 900, fontSize: '18px',
                color: '#fff', lineHeight: 1,
                letterSpacing: '-0.5px', overflow: 'hidden',
            }}>
                <div style={{
                    position: 'absolute', inset: 0,
                    background: 'radial-gradient(circle at center, rgba(255,45,120,0.2) 0%, transparent 70%)',
                    animation: 'sePulse 2s ease-in-out infinite',
                    pointerEvents: 'none',
                }} />
                <span style={{ position: 'relative', zIndex: 1 }}>{pad(val)}</span>
            </div>
            <div style={{
                fontFamily: "'Poppins', sans-serif", fontSize: '9px',
                color: '#d2c2cb', marginTop: '4px',
                textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600,
            }}>{label}</div>
        </div>
    );

    const colon = (
        <span style={{
            fontFamily: "'Poppins', sans-serif", fontWeight: 900, fontSize: '16px',
            color: '#ff7aae', marginTop: '5px',
            animation: 'seBlink 1s step-end infinite',
        }}>:</span>
    );

    return createPortal(
        <>
            {/* Backdrop */}
            <div
                onClick={dismiss}
                style={{
                    position: 'fixed', inset: 0, zIndex: 9000,
                    background: 'rgba(0,0,0,0.78)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    animation: 'seFadeIn 0.35s ease forwards',
                }}
            />

            {/* Modal */}
            <div style={{
                position: 'fixed', inset: 0, zIndex: 9001,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '16px', pointerEvents: 'none',
            }}>
                <div style={{
                    pointerEvents: 'all',
                    width: '100%', maxWidth: '410px',
                    background: '#12090f',
                    borderRadius: '24px', overflow: 'hidden',
                    boxShadow: '0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,45,120,0.24)',
                    animation: 'seSlideUp 0.45s cubic-bezier(0.16,1,0.3,1) forwards',
                    maxHeight: '94vh', overflowY: 'auto',
                }}>
                    {/* ─── HERO IMAGE ─── */}
                    <div style={{
                        position: 'relative',
                        height: 'clamp(124px, 18vh, 148px)',
                        width: '100%',
                        overflow: 'hidden',
                        background: '#12090f',
                    }}>
                        <img
                            src="/special-events/ev-marine-ball.webp"
                            alt="Formal updo hairstyling and luminous glam makeup for the Marine Corps Ball"
                            loading="eager"
                            decoding="async"
                            style={{
                                width: '100%', height: '100%',
                                objectFit: 'cover',
                                objectPosition: '62% 16%',
                                display: 'block',
                            }}
                        />
                        <div style={{
                            position: 'absolute', inset: 0, pointerEvents: 'none',
                            background: 'linear-gradient(180deg, rgba(18,9,15,0.14) 0%, rgba(18,9,15,0.28) 54%, #12090f 100%), linear-gradient(90deg, rgba(18,9,15,0.52) 0%, transparent 45%)',
                        }} />

                        {/* Season Badge */}
                        <div style={{
                            position: 'absolute', top: '12px', left: '14px',
                            display: 'inline-flex', alignItems: 'center', gap: '5px',
                            background: 'rgba(18,6,12,0.74)', border: '1px solid rgba(255,130,180,0.4)',
                            backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
                            borderRadius: '50px', padding: '4px 11px',
                        }}>
                            <span style={{
                                fontFamily: "'Poppins', sans-serif", fontSize: '9px', fontWeight: 700,
                                color: '#ff8ab8', textTransform: 'uppercase', letterSpacing: '1.5px',
                            }}>Oct–Dec Formal Season</span>
                        </div>

                        {/* Close button */}
                        <button
                            onClick={dismiss}
                            aria-label="Close popup"
                            style={{
                                position: 'absolute', top: '10px', right: '12px',
                                width: '32px', height: '32px', borderRadius: '50%',
                                background: 'rgba(18,6,12,0.72)', border: '1px solid rgba(255,255,255,0.22)',
                                backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#fff', lineHeight: 1,
                                transition: 'background 0.2s',
                            }}
                        >
                            <X size={16} />
                        </button>
                    </div>

                    {/* ─── HEADER ─── */}
                    <div style={{
                        background: '#12090f',
                        padding: '2px 20px 10px',
                        position: 'relative',
                    }}>
                        {/* Heading */}
                        <h2 style={{
                            fontFamily: "'Poppins', sans-serif", fontWeight: 800,
                            fontSize: 'clamp(1.12rem, 4.3vw, 1.38rem)',
                            color: '#fff', lineHeight: 1.18, margin: '0 0 6px',
                        }}>
                            Marine Ball, Prom {'&'}<br />
                            Homecoming{' '}
                            <span style={{
                                background: 'linear-gradient(135deg, #FF2D78, #FF6BA8)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                fontStyle: 'italic',
                            }}>Spots Open</span>
                        </h2>

                        {/* Subtext */}
                        <p style={{
                            fontFamily: "'Poppins', sans-serif", color: '#f0e4ea',
                            fontSize: '12px', lineHeight: 1.48, margin: '0 0 4px',
                        }}>
                            Marine Ball, Prom &amp; Homecoming: book your Oct–Dec appointment, limited spots available.
                        </p>

                        <p style={{
                            fontFamily: "'Poppins', sans-serif",
                            fontSize: '11.2px', lineHeight: 1.4,
                            color: '#ff9ec2', margin: 0,
                        }}>
                            Dedicated{' '}
                            <span style={{ color: '#ff7aae', fontWeight: 700 }}>
                                Hair + Makeup starting at $200
                            </span>{' '}
                            — San Marcos studio, minutes from Camp Pendleton.
                        </p>
                    </div>

                    {/* ─── BODY ─── */}
                    <div style={{ background: '#12090f', padding: '4px 20px 15px' }}>

                        {/* Highlights */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                            {HIGHLIGHTS.map((p, i) => (
                                <div key={i} style={{
                                    display: 'flex', alignItems: 'center', gap: '10px',
                                    background: 'rgba(255,255,255,0.04)',
                                    border: '1px solid rgba(255,255,255,0.09)',
                                    borderRadius: '11px', padding: '7px 11px',
                                }}>
                                    <div style={{
                                        width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
                                        background: 'rgba(255,45,120,0.12)',
                                        border: '1px solid rgba(255,130,180,0.28)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>{p.icon}</div>
                                    <p style={{
                                        fontFamily: "'Poppins', sans-serif", fontWeight: 500,
                                        fontSize: '11.5px', color: '#f0e4ea', margin: 0, lineHeight: 1.38,
                                    }}>{p.text}</p>
                                </div>
                            ))}
                        </div>

                        {/* Countdown */}
                        <div style={{
                            background: 'rgba(255,45,120,0.08)',
                            border: '1px solid rgba(255,130,180,0.22)',
                            borderRadius: '13px', padding: '9px 12px',
                            marginBottom: '12px',
                        }}>
                            <p style={{
                                fontFamily: "'Poppins', sans-serif", fontSize: '9.5px', color: '#ff8ab8',
                                fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.4px',
                                marginBottom: '6px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                            }}>
                                <Clock size={11} aria-hidden="true" />
                                <span>Oct–Dec Window Ends Dec 31</span>
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', alignItems: 'flex-start' }}>
                                {digit(days, 'days')}
                                {colon}
                                {digit(hours, 'hrs')}
                                {colon}
                                {digit(mins, 'min')}
                                {colon}
                                {digit(secs, 'sec')}
                            </div>
                        </div>

                        {/* CTA — goes straight to dedicated Marine Ball / Formal Event service */}
                        <Link
                            href={BOOK_SERVICE_HREF}
                            onClick={dismiss}
                            className="btn-primary"
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                gap: '8px', width: '100%', padding: '11px',
                                borderRadius: '50px', textDecoration: 'none',
                                fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: '13.5px',
                                color: '#fff',
                                marginBottom: '5px',
                            }}
                        >
                            <span>Book Here</span>
                            <ChevronRight size={16} aria-hidden="true" />
                        </Link>

                        <button
                            type="button"
                            onClick={dismiss}
                            style={{
                                display: 'block', width: '100%', padding: '5px',
                                background: 'none', border: 'none', cursor: 'pointer',
                                fontFamily: "'Poppins', sans-serif", fontSize: '11.5px', color: '#d2c2cb',
                            }}
                        >
                            No thanks, I&apos;ll browse first
                        </button>

                        <p style={{
                            fontFamily: "'Poppins', sans-serif", fontSize: '10px', color: '#c4b1bc',
                            textAlign: 'center', marginTop: '2px', lineHeight: 1.4,
                        }}>
                            Hair + Makeup starts at $200. Final quote for hair length, extensions, or group sessions confirmed by our team.
                        </p>
                    </div>
                </div>
            </div>

            {/* Animations */}
            <style>{`
                @keyframes seFadeIn { from { opacity: 0 } to { opacity: 1 } }
                @keyframes seSlideUp {
                    from { opacity: 0; transform: translateY(36px) scale(0.96); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes sePulse {
                    0%, 100% { opacity: 0.3; }
                    50% { opacity: 1; }
                }
                @keyframes seBlink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }
                .se-digit {
                    transition: transform 0.15s ease;
                }
            `}</style>
        </>,
        document.body
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
 *  Inline Countdown Strip — render on the Special Events page itself
 * ═══════════════════════════════════════════════════════════════════════════ */
export function EventCountdownStrip({ onLearnMore }: { onLearnMore?: () => void }) {
    const { days, hours, mins, secs } = useCountdown(MARINE_BALL_POPUP_END);

    if (!isMarineBallPopupActive()) return null;

    const pad = (n: number) => String(n).padStart(2, '0');

    const unit = (val: number, label: string) => (
        <div style={{ textAlign: 'center' }}>
            <div
                className="se-strip-digit"
                style={{
                    background: 'rgba(255,45,120,0.14)',
                    border: '1px solid rgba(255,130,180,0.3)',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    minWidth: '44px',
                    fontFamily: "'Poppins', sans-serif",
                    fontWeight: 900,
                    fontSize: '20px',
                    color: '#ff7aae',
                    lineHeight: 1,
                    letterSpacing: '-0.5px',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                <span suppressHydrationWarning style={{ position: 'relative', zIndex: 1 }}>{pad(val)}</span>
            </div>
            <div style={{
                fontFamily: "'Poppins', sans-serif",
                fontSize: '9.5px',
                color: '#d2c2cb',
                marginTop: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                fontWeight: 600,
            }}>{label}</div>
        </div>
    );

    return (
        <div style={{
            maxWidth: '1100px', margin: '0 auto',
            padding: '0 20px',
        }}>
            <div style={{
                background: 'linear-gradient(135deg, rgba(255,45,120,0.08) 0%, rgba(139,0,67,0.12) 100%)',
                border: '1px solid rgba(255,130,180,0.24)',
                borderRadius: '20px',
                padding: '24px 28px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '20px',
            }}>
                {/* Left — text */}
                <div style={{ flex: '1 1 300px', textAlign: 'center' }}>
                    <p style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: '10.5px', fontWeight: 700,
                        color: '#ff8ab8', textTransform: 'uppercase',
                        letterSpacing: '2px', marginBottom: '6px',
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                    }}>
                        <Clock size={12} aria-hidden="true" />
                        <span>Oct–Dec Formal Season</span>
                    </p>
                    <p style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: '15px', fontWeight: 700,
                        color: '#fff', lineHeight: 1.4, marginBottom: '4px',
                    }}>
                        Marine Ball, Prom &amp; Homecoming: book before <span style={{ color: '#ff7aae' }}>Dec 31st</span>
                    </p>
                    <p style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontSize: '12.5px', color: '#dfd2d9',
                    }}>
                        Limited Oct–Dec spots available · Starting at $200
                    </p>
                </div>

                {/* Center — countdown */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    {unit(days, 'days')}
                    <span style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontWeight: 900, fontSize: '20px',
                        color: '#ff7aae',
                        marginTop: '6px',
                    }}>:</span>
                    {unit(hours, 'hrs')}
                    <span style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontWeight: 900, fontSize: '20px',
                        color: '#ff7aae',
                        marginTop: '6px',
                    }}>:</span>
                    {unit(mins, 'min')}
                    <span style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontWeight: 900, fontSize: '20px',
                        color: '#ff7aae',
                        marginTop: '6px',
                    }}>:</span>
                    {unit(secs, 'sec')}
                </div>

                {/* Right — CTAs */}
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Link
                        href={BOOK_SERVICE_HREF}
                        className="btn-primary btn-pulse"
                        style={{
                            fontFamily: "'Poppins', sans-serif",
                            fontSize: '13px', fontWeight: 700,
                            padding: '12px 24px',
                            whiteSpace: 'nowrap',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                        }}
                    >
                        <span>Book Here</span>
                        <ChevronRight size={14} aria-hidden="true" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => (onLearnMore ? onLearnMore() : triggerSpecialEventPopup())}
                        style={{
                            fontFamily: "'Poppins', sans-serif",
                            fontSize: '12px', fontWeight: 600,
                            padding: '10px 18px',
                            whiteSpace: 'nowrap',
                            background: 'rgba(255,45,120,0.12)',
                            border: '1px solid rgba(255,130,180,0.32)',
                            borderRadius: '50px',
                            color: '#ff8ab8',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                    >
                        View Details
                    </button>
                </div>
            </div>
        </div>
    );
}
