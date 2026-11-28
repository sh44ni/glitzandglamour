'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import ImageLightbox from '@/components/ImageLightbox';
import '@/styles/gallery.css';

// Define the shape of our Gallery Image from the backend API
type GalleryImage = {
    id: string;
    url: string;
    tags: string;
    createdAt: string;
    alt?: string;
    title?: string;
};

const INITIAL_GALLERY_IMAGES: GalleryImage[] = [
    {
        id: 'curated-acrylic-set',
        url: '/services/catalog/acrylic-set.webp',
        tags: 'Nails, Acrylics, Nail Art',
        createdAt: '2025-02-01T12:00:00.000Z',
        title: 'Sculpted Full Set Acrylics & Nail Art',
        alt: 'Sculpted full set acrylic nail extensions at Glitz & Glamour Studio in San Marcos, CA',
    },
    {
        id: 'curated-gelx',
        url: '/services/catalog/gelx.webp',
        tags: 'Nails, Gel-X, Nail Art',
        createdAt: '2025-02-02T12:00:00.000Z',
        title: 'Aprés Gel-X Soft Gel Extensions',
        alt: 'Apres Gel-X soft gel nail extensions crafted by Jojo in San Marcos, CA',
    },
    {
        id: 'curated-manicure',
        url: '/services/catalog/manicure.webp',
        tags: 'Nails, Gel-X',
        createdAt: '2025-02-03T12:00:00.000Z',
        title: 'Structured Rubber-Base Gel Manicure',
        alt: 'Structured rubber-base BIAB gel manicure and Russian dry cuticle prep in San Marcos, CA',
    },
    {
        id: 'curated-balayage',
        url: '/services/catalog/balayage.webp',
        tags: 'Hair Color, Balayage',
        createdAt: '2025-02-04T12:00:00.000Z',
        title: 'Hand-Painted Lived-In Balayage',
        alt: 'Seamless hand-painted lived-in balayage hair color at Glitz & Glamour Studio in San Marcos, CA',
    },
    {
        id: 'curated-highlights',
        url: '/services/catalog/highlights.webp',
        tags: 'Hair Color, Highlights',
        createdAt: '2025-02-05T12:00:00.000Z',
        title: 'Dimensional Foil Highlights & Gloss',
        alt: 'Dimensional foil highlights and custom gloss toner refresh in San Marcos, CA',
    },
    {
        id: 'curated-womens-haircut',
        url: '/services/catalog/womens-haircut.webp',
        tags: 'Haircuts, Hair Color',
        createdAt: '2025-02-06T12:00:00.000Z',
        title: "Women's Layered Haircut & Blowout",
        alt: 'Precision women layered haircut and blowout finish at Glitz & Glamour Studio in San Marcos, CA',
    },
    {
        id: 'curated-jelly-pedicure',
        url: '/services/catalog/jelly-hydrating-foot-detox.webp',
        tags: 'Nails, Pedicures',
        createdAt: '2025-02-07T12:00:00.000Z',
        title: 'Jelly Hydrating Foot Detox Pedicure',
        alt: 'Luxury jelly hydrating foot detox spa pedicure in San Marcos, CA',
    },
    {
        id: 'curated-acrylic-toes',
        url: '/services/catalog/acrylic-toes.webp',
        tags: 'Nails, Nail Art',
        createdAt: '2025-02-08T12:00:00.000Z',
        title: 'Sculpted French Acrylic Toes',
        alt: 'Precision sculpted French acrylic toe enhancements in San Marcos, CA',
    },
    {
        id: 'curated-custom-facial',
        url: '/services/catalog/deep-cleansing-extraction-facial.webp',
        tags: 'Facials',
        createdAt: '2025-02-09T12:00:00.000Z',
        title: 'Deep Cleansing & Extraction Facial',
        alt: 'Corrective pore-clearing deep cleansing facial treatment in San Marcos, CA',
    },
    {
        id: 'curated-weddings',
        url: '/special-events/ev-weddings.webp',
        tags: 'Bridal, Special Events',
        createdAt: '2025-02-10T12:00:00.000Z',
        title: 'Bridal Hair & Airbrush Makeup Glam',
        alt: 'Bridal hair updo and waterproof makeup styling in San Marcos and San Diego County',
    },
    {
        id: 'curated-quinceaneras',
        url: '/special-events/ev-quinceaneras.webp',
        tags: 'Bridal, Special Events',
        createdAt: '2025-02-11T12:00:00.000Z',
        title: 'Quinceañera Crown Hair & Full Glam',
        alt: 'Quinceanera crown styling and full event glam in North County San Diego',
    },
    {
        id: 'curated-prom',
        url: '/special-events/ev-prom.webp',
        tags: 'Special Events, Nail Art',
        createdAt: '2025-02-12T12:00:00.000Z',
        title: 'Prom & Formal Event Hair & Makeup',
        alt: 'Prom and formal special event hair and makeup glam in San Marcos, CA',
    },
];

const INITIAL_TAGS: string[] = [
    'Nails',
    'Acrylics',
    'Gel-X',
    'Nail Art',
    'Pedicures',
    'Hair Color',
    'Balayage',
    'Highlights',
    'Haircuts',
    'Facials',
    'Bridal',
    'Special Events',
];

export default function GalleryPage() {
    const [images, setImages] = useState<GalleryImage[]>(INITIAL_GALLERY_IMAGES);
    const [allTags, setAllTags] = useState<string[]>(INITIAL_TAGS);
    const [activeTag, setActiveTag] = useState<string>('All');
    const [loading, setLoading] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
    useTranslation();

    const openLightbox = useCallback((idx: number) => setLightboxIndex(idx), []);
    const closeLightbox = useCallback(() => setLightboxIndex(null), []);

    useEffect(() => {
        fetch('/api/gallery?all=true')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data.images) && data.images.length > 0) {
                    setImages(data.images);
                    if (Array.isArray(data.tags) && data.tags.length > 0) {
                        setAllTags(data.tags);
                    }
                }
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    // Filter images locally based on the active selected tag
    const filteredImages = activeTag === 'All'
        ? images
        : images.filter(img => {
            if (!img.tags) return false;
            const imgTags = img.tags.split(',').map(tag => tag.trim().toLowerCase());
            return imgTags.includes(activeTag.toLowerCase());
        });

    return (
        <div className="gal-page">
            <main className="gal-main">
                <div className="gal-hero-card">
                    <div className="gal-eyebrow">
                        <span aria-hidden="true">✦</span>
                        <span>Authentic Studio Portfolio</span>
                    </div>

                    <h1 className="gal-title">
                        Nail Art, Balayage &amp; Bridal Gallery | <span className="text-gradient">San Marcos, CA</span>
                    </h1>

                    <div className="gal-seo-box">
                        <p>
                            Welcome to the authentic client photo gallery of <strong>Glitz &amp; Glamour Studio</strong> at <strong>935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078</strong>. Every image in our portfolio captures real, unretouched salon results crafted one-on-one by master stylist and licensed esthetician Jojo for guests visiting from San Marcos, Vista, Carlsbad, Escondido, Oceanside, and North County San Diego.
                        </p>
                        <p>
                            Filter by category below to explore sculpted <Link href="/services/nails">Gel-X, structured BIAB gel manicures, and custom acrylic nail art</Link>, mineral-rich <Link href="/services/pedicures">detox and jelly spa pedicures</Link>, seamless <Link href="/services/hair">lived-in balayage, foil highlights, and layered haircuts</Link>, corrective <Link href="/services/facials">pore-clearing and enzyme facials</Link>, and on-location <Link href="/special-events/weddings-bridal">bridal and Quinceañera hair and makeup glam</Link>.
                        </p>
                        <p>
                            Whether you want sheer neutral almond Gel-X for everyday wear, intricate 3D chrome nail art, a low-maintenance dimensional brunette melt, or camera-ready wedding glam that holds from afternoon vows through the final reception dance, save your favorite looks here and bring them to your consultation.
                        </p>
                    </div>

                    <div className="gal-hero-actions">
                        <Link href="/book" className="btn-primary gal-hero-btn">Book This Look →</Link>
                        <Link href="/services" className="btn-outline gal-hero-btn-alt">Explore Service Menu</Link>
                    </div>
                </div>

                {allTags.length > 0 && (
                    <div className="gal-filter-bar" role="toolbar" aria-label="Filter gallery by service category">
                        <button
                            type="button"
                            onClick={() => setActiveTag('All')}
                            aria-pressed={activeTag === 'All'}
                            className={`gal-filter-btn ${activeTag === 'All' ? 'gal-filter-btn-active' : ''}`}
                        >
                            All Work ({images.length})
                        </button>

                        {allTags.map(tag => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => setActiveTag(tag)}
                                aria-pressed={activeTag === tag}
                                className={`gal-filter-btn ${activeTag === tag ? 'gal-filter-btn-active' : ''}`}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                )}

                {loading ? (
                    <div className="gal-grid">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="skeleton" style={{ aspectRatio: '4/5', borderRadius: '22px' }} />
                        ))}
                    </div>
                ) : filteredImages.length === 0 ? (
                    <div className="gal-empty-state">
                        <h2 className="gal-empty-h2">
                            {activeTag === 'All' ? 'Portfolio coming soon!' : `No photos found for "${activeTag}"`}
                        </h2>
                        <p className="gal-empty-p">
                            {activeTag === 'All' ? 'Check back later to see our latest transformations.' : 'Try selecting a different filter above.'}
                        </p>
                        {activeTag !== 'All' && (
                            <button
                                type="button"
                                onClick={() => setActiveTag('All')}
                                className="btn-primary"
                                style={{ fontSize: '13px', padding: '9px 22px' }}
                            >
                                Show All Work
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="gal-grid">
                        {filteredImages.map((img, idx) => {
                            const tagList = img.tags
                                ? img.tags.split(',').map(tag => tag.trim()).filter(Boolean)
                                : [];
                            const labelTitle = img.title || (tagList.length > 0 ? tagList.join(' · ') : 'Studio Portfolio Transformation');
                            const altText = img.alt || `${labelTitle} — Glitz & Glamour Studio in San Marcos, CA`;

                            return (
                                <div
                                    key={img.id}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Open full-screen photo: ${labelTitle}`}
                                    className="gal-card"
                                    onClick={() => openLightbox(idx)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            openLightbox(idx);
                                        }
                                    }}
                                >
                                    <div className="gal-img-wrap">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={img.url}
                                            alt={altText}
                                            width={400}
                                            height={500}
                                            loading="lazy"
                                            decoding="async"
                                            fetchPriority="low"
                                            className="gal-img"
                                        />

                                        <span className="gal-zoom-badge" aria-hidden="true">⤢</span>

                                        {(img.title || tagList.length > 0) && (
                                            <div className="gal-tags-overlay">
                                                {img.title && <span className="gal-card-title">{img.title}</span>}
                                                {tagList.length > 0 && (
                                                    <div className="gal-tag-list">
                                                        {tagList.map(tag => (
                                                            <span key={tag} className="gal-tag-pill">{tag}</span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                <section className="gal-pillars" aria-label="Studio Portfolio Specialty Breakdown">
                    <h2>Portfolio Specialties at Our San Marcos Beauty Studio</h2>
                    <p className="gal-pillars-lead">
                        Every look in our gallery is completed with non-damaging preparation, salon-grade formulas, and custom shaping tailored to your everyday lifestyle or milestone event.
                    </p>
                    <div className="gal-pillars-grid">
                        <div className="gal-pillar-box">
                            <h3>Gel-X, BIAB &amp; Acrylic Nails</h3>
                            <p>Natural short almond BIAB overlays, soak-off Apres Gel-X extensions, French tips, 3D aura designs, and durable acrylic fills starting at $40–$65+.</p>
                            <Link href="/services/nails">Explore Nail Menu →</Link>
                        </div>
                        <div className="gal-pillar-box">
                            <h3>Lived-In Balayage &amp; Cuts</h3>
                            <p>Seamless blonde, bronde, and caramel balayage melts, dimensional foil highlights, shine glosses, and bouncy layered haircuts with blowout finishes.</p>
                            <Link href="/services/hair">Explore Hair Services →</Link>
                        </div>
                        <div className="gal-pillar-box">
                            <h3>Detox Pedicures &amp; Skincare</h3>
                            <p>Mineral-rich jelly foot detox pedicures ($75+), acrylic toes, pore-clearing extraction facials ($85+), and gentle hard-wax brow &amp; body grooming.</p>
                            <Link href="/services/pedicures">Explore Spa Treatments →</Link>
                        </div>
                        <div className="gal-pillar-box">
                            <h3>Bridal, Quince &amp; Marine Ball</h3>
                            <p>Long-wear HD airbrush makeup, custom lashes, sculpted Hollywood waves, and formal tiara-ready updos in studio or on-location across San Diego.</p>
                            <Link href="/special-events">Explore Special Events →</Link>
                        </div>
                    </div>

                    <div className="gal-prep-block">
                        <h3>How to Prepare Inspiration Photos for Your Visit</h3>
                        <div className="gal-prep-grid">
                            <div className="gal-pillar-box">
                                <h4>Nail Shape &amp; Design Notes</h4>
                                <p>Save 2 to 3 sets showing your preferred length, almond or coffin shape, and chrome or French art details so we can quote accurately and match timing before we begin.</p>
                            </div>
                            <div className="gal-pillar-box">
                                <h4>Balayage &amp; Hair Color History</h4>
                                <p>Bring lighting-consistent inspiration alongside notes on box dye, keratin treatments, or previous lightening over the last two years for safe, custom gloss and lift formulas.</p>
                            </div>
                            <div className="gal-pillar-box">
                                <h4>Event Trials &amp; Optional Photo Consent</h4>
                                <p>Every gallery transformation was photographed strictly with optional guest consent under our <Link href="/image-policy">Image Release Policy</Link>; read more in our <Link href="/policy">Studio Policies</Link> and <Link href="/reviews">client reviews</Link>.</p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="gal-cta-strip">
                    <div>
                        <div className="gal-cta-tag">
                            <span aria-hidden="true">✦</span> <span>Inspired by a Look?</span>
                        </div>
                        <h2 className="gal-cta-h2">Bring Your Favorite Inspiration Photo to Your Appointment</h2>
                        <p className="gal-cta-p">
                            Every set, color formula, and treatment is customized one-on-one by Jojo in our private San Marcos studio.
                        </p>
                    </div>
                    <Link href="/book" className="btn-primary gal-cta-btn">Book Your Appointment →</Link>
                </div>
            </main>

            {/* Lightbox overlay */}
            {lightboxIndex !== null && filteredImages.length > 0 && (
                <ImageLightbox
                    images={filteredImages.map(img => img.url)}
                    startIndex={lightboxIndex}
                    onClose={closeLightbox}
                />
            )}
        </div>
    );
}
