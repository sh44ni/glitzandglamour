'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ChevronRight, Info, Search, Sparkles, X } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { SERVICES_DETAILED } from '@/data/servicesDetailed';
import '@/styles/services-index.css';

const CATEGORY_KEYS = ['nails', 'pedicures', 'haircolor', 'haircuts', 'waxing', 'facials'];

const CATEGORY_HUB_MAP: Record<string, { href: string; label: string }> = {
    nails: { href: '/services/nails', label: 'Nail Salon Hub' },
    pedicures: { href: '/services/pedicures', label: 'Pedicure Hub' },
    haircolor: { href: '/services/hair', label: 'Hair Salon Hub' },
    haircuts: { href: '/services/hair', label: 'Hair Salon Hub' },
    waxing: { href: '/services/waxing', label: 'Waxing Hub' },
    facials: { href: '/services/facials', label: 'Facials Hub' },
};

type Service = {
    id: string; name: string; category: string; priceFrom: number; priceLabel: string;
    description?: string | null; imageUrl?: string | null;
    slug?: string | null;
};

const INITIAL_SERVICES: Service[] = SERVICES_DETAILED.map(s => ({
    id: s.id,
    name: s.name,
    category: s.category,
    priceFrom: s.startingAtPrice,
    priceLabel: s.priceLabel,
    description: s.seoDescription,
    imageUrl: s.imageUrl,
    slug: s.slug,
}));

const CANONICAL_BY_ID = new Map(SERVICES_DETAILED.map(s => [s.id, s]));
const CANONICAL_BY_NAME = new Map(SERVICES_DETAILED.map(s => [s.name.toLowerCase(), s]));

const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.glitzandglamours.com' },
        { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://www.glitzandglamours.com/services' },
    ],
};

export default function ServicesPage() {
    const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);
    const [loading, setLoading] = useState(false);
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const { t } = useTranslation();

    const categories = CATEGORY_KEYS.map(key => ({
        key,
        label: t(`services.categories.${key}` as any),
    }));

    useEffect(() => {
        fetch('/api/services').then(r => r.json()).then(data => {
            if (data.services && data.services.length > 0) {
                setServices(data.services.map((s: Service) => {
                    const canonical = CANONICAL_BY_ID.get(s.id) || CANONICAL_BY_NAME.get(s.name?.toLowerCase() || '');
                    return {
                        ...s,
                        imageUrl: canonical?.imageUrl || s.imageUrl,
                        slug: canonical?.slug || s.slug,
                        description: s.description || canonical?.seoDescription,
                    };
                }));
            }
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const filteredServices = useMemo(() => {
        if (!searchQuery.trim()) return services;
        const q = searchQuery.toLowerCase();
        return services.filter(s =>
            s.name.toLowerCase().includes(q) ||
            (s.description && s.description.toLowerCase().includes(q))
        );
    }, [services, searchQuery]);

    const grouped = useMemo(() => {
        const g: Record<string, Service[]> = {};
        filteredServices.forEach((s: Service) => { if (!g[s.category]) g[s.category] = []; g[s.category].push(s); });
        return g;
    }, [filteredServices]);

    const availableCategories = categories.filter(c => grouped[c.key]?.length);

    return (
        <div className="services-hub-page">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
            />

            <div className="services-hub-shell services-top-pad">
                <div className="services-hero-card">
                    <div className="services-hero-inner">
                        <div className="services-hero-pill">
                            <Sparkles size={13} color="#ff7aae" aria-hidden="true" />
                            <span>{t('services.allServicesLabel')}</span>
                        </div>

                        <h1 className="services-hero-h1">
                            Salon Services &amp; Starting Prices in San Marcos, CA
                        </h1>

                        <div className="services-hero-copy">
                            <p>
                                Welcome to <strong>Glitz &amp; Glamour Studio</strong>, North County San Diego&apos;s premier boutique destination for precision hair styling, luxury nail enhancements, rejuvenating pedicures, gentle waxing, and corrective facials. Located at <strong>935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078</strong>, our private studio was founded by master beauty artisan Jojo with a singular commitment: every guest receives dedicated one-on-one attention, hospital-grade sanitation, and premium, non-damaging formulas in an unhurried, relaxing atmosphere.
                            </p>
                            <p>
                                Whether you are visiting us for a custom full set of sculpted acrylics, feather-light Gel-X extensions, a lived-in dimensional balayage, gray coverage, or a deep pore-clearing extraction facial, we tailor every technique to your unique anatomy, hair texture, and lifestyle. We proudly welcome clients from throughout North County San Diego, including <strong>San Marcos, Vista, Carlsbad, Oceanside, and Escondido</strong>.
                            </p>
                            <p>
                                All services are offered by appointment to guarantee our undivided focus during your visit. The prices below represent transparent starting points; we consult with you in person and confirm all final details before work begins. Explore our complete 28-service catalog below and book your appointment online.
                            </p>
                        </div>

                        <div className="services-quick-hubs">
                            {[
                                { label: 'Nail Salon & Gel‑X', href: '/services/nails' },
                                { label: 'Detox Pedicures', href: '/services/pedicures' },
                                { label: 'Hair Color & Cuts', href: '/services/hair' },
                                { label: 'Brazilian & Facial Waxing', href: '/services/waxing' },
                                { label: 'Custom Facials', href: '/services/facials' },
                            ].map(x => (
                                <Link key={x.href} href={x.href} className="services-quick-hub">{x.label}</Link>
                            ))}
                        </div>

                        <div className="services-search-wrap">
                            <Search size={18} aria-hidden="true" className="services-search-icon" />
                            <input
                                type="search"
                                inputMode="search"
                                aria-label="Search for a service"
                                placeholder={t('services.searchPlaceholder')}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="services-search-input"
                            />
                            {searchQuery.trim() && (
                                <button
                                    type="button"
                                    aria-label="Clear search"
                                    onClick={() => setSearchQuery('')}
                                    className="services-search-clear"
                                >
                                    <X size={16} color="#f5ecf0" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {!loading && availableCategories.length > 0 && (
                <nav aria-label="Service categories" className="services-sticky-bar">
                    <div className="services-hub-shell">
                        <div className="services-filter-row">
                            {availableCategories.map(cat => {
                                const isActive = activeCategory === cat.key;
                                const count = grouped[cat.key]?.length || 0;
                                return (
                                    <a
                                        key={cat.key}
                                        href={`#${cat.key}`}
                                        onClick={() => setActiveCategory(cat.key)}
                                        className={`services-filter-pill${isActive ? ' is-active' : ''}`}
                                    >
                                        <span>{cat.label}</span>
                                        <span className="services-filter-count">{count}</span>
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </nav>
            )}

            <div className="services-hub-shell services-catalog-wrap">
                {loading ? (
                    <div className="services-cat-grid">
                        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ height: '140px', borderRadius: '20px' }} />)}
                    </div>
                ) : filteredServices.length === 0 ? (
                    <div className="services-empty-box">
                        <p style={{ color: '#e2d6dc', fontSize: '15px' }}>
                            {t('services.noResults', { query: searchQuery })}
                        </p>
                        <button onClick={() => setSearchQuery('')} className="btn-outline" style={{ marginTop: '16px' }}>
                            {t('common.clearSearch')}
                        </button>
                    </div>
                ) : (
                    availableCategories.map(cat => {
                        const catServices = grouped[cat.key];
                        if (!catServices?.length) return null;
                        return (
                            <section key={cat.key} id={cat.key} className="services-sec">
                                <div className="services-sec-head">
                                    <div className="services-sec-left">
                                        <span className="services-sec-bar" aria-hidden="true" />
                                        <h2 className="services-sec-h2">{cat.label}</h2>
                                        {CATEGORY_HUB_MAP[cat.key] && (
                                            <Link href={CATEGORY_HUB_MAP[cat.key].href} className="services-hub-badge">
                                                {CATEGORY_HUB_MAP[cat.key].label} ›
                                            </Link>
                                        )}
                                    </div>
                                    <span className="services-count-badge">
                                        {catServices.length} {catServices.length === 1 ? 'service' : 'services'}
                                    </span>
                                </div>

                                <div className="services-cat-grid">
                                    {catServices.map(service => {
                                        const detailHref = `/services/${service.slug || service.id}`;
                                        return (
                                            <article key={service.id} className="service-catalog-card">
                                                <div className="service-card-top">
                                                    {service.imageUrl && (
                                                        <Link href={detailHref} className="service-card-thumb-link">
                                                            <div className="service-card-thumb">
                                                                <img
                                                                    src={service.imageUrl}
                                                                    alt={service.name}
                                                                    width={72}
                                                                    height={72}
                                                                    loading="lazy"
                                                                    decoding="async"
                                                                />
                                                            </div>
                                                        </Link>
                                                    )}
                                                    <div className="service-card-copy">
                                                        <Link href={detailHref}>
                                                            <h3>{service.name}</h3>
                                                            {service.description && <p>{service.description}</p>}
                                                        </Link>
                                                    </div>
                                                </div>

                                                <div className="service-card-footer">
                                                    <div className="service-price-group">
                                                        <span className="service-price-val">{service.priceLabel}</span>
                                                        <div className="tooltip-container">
                                                            <Info
                                                                size={14}
                                                                color="#d4c3cc"
                                                                aria-label="Final price discussed before we confirm your appointment"
                                                                style={{ cursor: 'help', display: 'block' }}
                                                            />
                                                            <div className="tooltip">Final price discussed before we confirm your appointment</div>
                                                        </div>
                                                    </div>
                                                    <div className="service-actions">
                                                        <Link href={detailHref} className="btn-outline service-details-btn">
                                                            Details
                                                        </Link>
                                                        <Link href={`/book?service=${service.slug || service.id}`} className="btn-primary service-book-btn">
                                                            Book ›
                                                        </Link>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>
                        );
                    })
                )}

                <div className="services-bottom-cta">
                    <Link href="/book" className="btn-primary services-bottom-btn">
                        Book an Appointment <ChevronRight size={15} aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
