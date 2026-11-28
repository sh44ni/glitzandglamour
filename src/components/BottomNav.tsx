'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Sparkles, Star, User } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

function TabItem({ href, label, Icon, active }: { href: string; label: string; Icon: React.ElementType; active: boolean }) {
    return (
        <Link
            href={href}
            prefetch={false}
            className="nav-tab"
        >
            {active && <span className="nav-active-line" />}
            {active && <span className="nav-glow-dot" />}
            <span className="nav-icon">
                {active && <span className="nav-sparkle-ring" />}
                <Icon
                    size={20}
                    strokeWidth={active ? 2.5 : 1.75}
                    color={active ? '#FF2D78' : '#666'}
                />
            </span>
            <span className={`nav-tab-label${active ? ' is-active' : ''}`}>
                {label}
            </span>
        </Link>
    );
}

export default function BottomNav() {
    const pathname = usePathname();
    const { t } = useTranslation();

    if (pathname?.startsWith('/admin') || pathname?.startsWith('/sign')) return null;

    // Left side tabs
    const leftTabs = [
        { href: '/', label: t('nav.home'), Icon: Home },
        { href: '/services', label: t('nav.services'), Icon: Sparkles },
    ];

    // Right side tabs
    const rightTabs = [
        { href: '/special-events', label: t('nav.events'), Icon: Star },
        { href: '/profile', label: t('nav.profile'), Icon: User },
    ];

    const isActive = (href: string) => href === '/' ? pathname === '/' : !!pathname?.startsWith(href);

    return (
        <>
            <nav id="bottom-nav" aria-label="Main navigation">
                {/* Left tabs */}
                {leftTabs.map(({ href, label, Icon }) => (
                    <TabItem key={href} href={href} label={label} Icon={Icon} active={isActive(href)} />
                ))}

                {/* Center Book CTA */}
                <Link
                    href="/book"
                    prefetch={false}
                    className="nav-book-btn"
                    aria-label="Book an appointment"
                >
                    <span className="nav-book-ring" />
                    <span className="nav-book-circle">
                        {/* Scissor / sparkle icon */}
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                    </span>
                    <span className="nav-book-label">Book</span>
                </Link>

                {/* Right tabs */}
                {rightTabs.map(({ href, label, Icon }) => (
                    <TabItem key={href} href={href} label={label} Icon={Icon} active={isActive(href)} />
                ))}
            </nav>

            <div id="bottom-nav-spacer" />
        </>
    );
}
