'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';

export default function TopNav() {
    const pathname = usePathname();
    const { t, locale, setLocale } = useTranslation();

    if (pathname?.startsWith('/admin')) return null;

    const links = [
        { href: '/', label: t('nav.home') },
        { href: '/services', label: t('nav.services') },
        { href: '/gallery', label: t('nav.gallery') },
        { href: '/blogs', label: t('nav.blog') },
        { href: '/reviews', label: t('nav.reviews') },
        { href: '/special-events', label: t('nav.events') },
        { href: '/book', label: t('nav.bookNow'), isButton: true },
    ];

    const serviceDropdownLinks = [
        { href: '/services/nails', label: 'Nail Salon & Gel-X' },
        { href: '/services/pedicures', label: 'Spa Pedicures' },
        { href: '/services/hair', label: 'Hair Color & Haircuts' },
        { href: '/services/waxing', label: 'Waxing Studio' },
        { href: '/services/facials', label: 'Custom Facials' },
    ];

    const localeCode = (l: Locale) => (l === 'en' ? 'US' : 'MX');
    const localeLabel = (l: Locale) => (l === 'en' ? 'EN' : 'ES');

    return (
        <>
        <div className="topnav-spacer" aria-hidden="true" />
        <header className="topnav-shell">
            <nav className="topnav-pill" aria-label="Primary navigation">
                <Link href="/" className="topnav-logo">
                    <img
                        src="/logo-sm.webp"
                        alt="Glitz & Glamour"
                        width={62}
                        height={36}
                        fetchPriority="high"
                        decoding="sync"
                        style={{ objectFit: 'contain', height: '36px', width: '62px' }}
                    />
                </Link>

                <div className="topnav-right">
                    {links.map(({ href, label, isButton }) =>
                        isButton ? (
                            <a key={href} href={href} className="topnav-book-btn">
                                {label}
                            </a>
                        ) : href === '/services' ? (
                            <div key={href} className="topnav-item-has-dropdown">
                                <a
                                    href={href}
                                    className={`topnav-link ${pathname === href || pathname?.startsWith('/services/') ? 'is-active' : ''}`}
                                >
                                    {label}
                                </a>
                                <div className="topnav-dropdown">
                                    {serviceDropdownLinks.map((sub) => (
                                        <a
                                            key={sub.href}
                                            href={sub.href}
                                            className={pathname === sub.href ? 'is-active' : ''}
                                        >
                                            {sub.label}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <a
                                key={href}
                                href={href}
                                className={`topnav-link ${pathname === href ? 'is-active' : ''}`}
                            >
                                {label}
                            </a>
                        )
                    )}

                    {/* Minimal Language Switcher */}
                    <div className="lang-switch-capsule" role="group" aria-label="Language selector">
                        <button
                            type="button"
                            onClick={() => setLocale('en')}
                            className={`lang-pill-btn ${locale === 'en' ? 'is-active' : ''}`}
                            aria-pressed={locale === 'en'}
                            aria-label="EN — Switch language to English"
                        >
                            {localeLabel('en')}
                        </button>
                        <button
                            type="button"
                            onClick={() => setLocale('es')}
                            className={`lang-pill-btn ${locale === 'es' ? 'is-active' : ''}`}
                            aria-pressed={locale === 'es'}
                            aria-label="ES — Cambiar idioma a Español"
                        >
                            {localeLabel('es')}
                        </button>
                    </div>

                    {/* Instagram */}
                    <a
                        href="https://www.instagram.com/glitzandglamourstudio/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="topnav-ig"
                        aria-label="Follow us on Instagram"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                        </svg>
                    </a>
                </div>
            </nav>
        </header>
        </>
    );
}
