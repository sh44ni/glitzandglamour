'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    Sparkles,
    Scissors,
    Sun,
    Eye,
    FileText,
    MapPin,
    HelpCircle,
    Calendar,
    ShieldCheck,
    Scale,
    Lock,
    Camera,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import '@/styles/faq.css';

function AccordionItem({ q, a, defaultOpen = false }: { q: string; a: string; defaultOpen?: boolean }) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <details open={isOpen} className={`faq-card-item${isOpen ? ' is-open' : ''}`}>
            <summary
                onClick={(e) => {
                    e.preventDefault();
                    setIsOpen(!isOpen);
                }}
            >
                <h3>{q}</h3>
                <span aria-hidden="true" className="faq-plus">+</span>
            </summary>

            <div className="faq-ans-wrap">
                <p>{a}</p>
            </div>
        </details>
    );
}

export default function FAQPage() {
    const { t } = useTranslation();
    const [activeCategory, setActiveCategory] = useState<string>('all');

    const faqData = [
        {
            id: 'general',
            category: t('faq.categories.general'),
            shortLabel: 'Studio & Booking',
            icon: <MapPin size={20} color="#ff8ab8" />,
            questions: [
                { q: t('faq.q0_1'), a: t('faq.a0_1') },
                { q: t('faq.q0_2'), a: t('faq.a0_2') },
                { q: t('faq.q0_3'), a: t('faq.a0_3') },
                { q: t('faq.q0_4'), a: t('faq.a0_4') },
                { q: t('faq.q0_5'), a: t('faq.a0_5') },
                { q: t('faq.q0_6'), a: t('faq.a0_6') },
                { q: t('faq.q0_7'), a: t('faq.a0_7') },
                { q: t('faq.q0_8'), a: t('faq.a0_8') },
                { q: t('faq.q0_9'), a: t('faq.a0_9') },
            ],
        },
        {
            id: 'nails',
            category: t('faq.categories.nails'),
            shortLabel: 'Nails & Pedicures',
            icon: <Sparkles size={20} color="#ff8ab8" />,
            questions: [
                { q: t('faq.q1_1'), a: t('faq.a1_1') },
                { q: t('faq.q1_2'), a: t('faq.a1_2') },
                { q: t('faq.q1_3'), a: t('faq.a1_3') },
                { q: t('faq.q1_4'), a: t('faq.a1_4') },
                { q: t('faq.q1_5'), a: t('faq.a1_5') },
                { q: t('faq.q1_6'), a: t('faq.a1_6') },
            ],
        },
        {
            id: 'hair',
            category: t('faq.categories.hair'),
            shortLabel: 'Hair & Color',
            icon: <Scissors size={20} color="#ff8ab8" />,
            questions: [
                { q: t('faq.q2_1'), a: t('faq.a2_1') },
                { q: t('faq.q2_2'), a: t('faq.a2_2') },
                { q: t('faq.q2_3'), a: t('faq.a2_3') },
                { q: t('faq.q2_4'), a: t('faq.a2_4') },
                { q: t('faq.q2_5'), a: t('faq.a2_5') },
            ],
        },
        {
            id: 'waxing',
            category: t('faq.categories.waxing'),
            shortLabel: 'Waxing',
            icon: <Sun size={20} color="#E2C286" />,
            questions: [
                { q: t('faq.q3_1'), a: t('faq.a3_1') },
                { q: t('faq.q3_2'), a: t('faq.a3_2') },
                { q: t('faq.q3_3'), a: t('faq.a3_3') },
                { q: t('faq.q3_4'), a: t('faq.a3_4') },
            ],
        },
        {
            id: 'lashes',
            category: t('faq.categories.lashes'),
            shortLabel: 'Lashes & Facials',
            icon: <Eye size={20} color="#ff8ab8" />,
            questions: [
                { q: t('faq.q4_1'), a: t('faq.a4_1') },
                { q: t('faq.q4_2'), a: t('faq.a4_2') },
                { q: t('faq.q4_3'), a: t('faq.a4_3') },
                { q: t('faq.q4_4'), a: t('faq.a4_4') },
                { q: t('faq.q4_5'), a: t('faq.a4_5') },
                { q: t('faq.q4_6'), a: t('faq.a4_6') },
            ],
        },
    ];

    const totalQuestions = faqData.reduce((acc, s) => acc + s.questions.length, 0);
    const visibleSections =
        activeCategory === 'all' ? faqData : faqData.filter((s) => s.id === activeCategory);
    const cleanBackLabel = t('faq.backToHome').replace(/^[←\s]+/, '');

    return (
        <main className="faq-page">
            <div className="faq-shell">
                <nav aria-label="Breadcrumb" className="faq-nav">
                    <Link href="/" className="faq-back-pill">‹ {cleanBackLabel}</Link>

                    <div className="faq-bc">
                        <Link href="/">Home</Link>
                        <span aria-hidden="true">›</span>
                        <span className="faq-bc-cur">FAQ</span>
                    </div>
                </nav>

                <header className="faq-hero-card">
                    <div className="faq-badge">
                        <HelpCircle size={14} color="#ff8ab8" aria-hidden="true" />
                        <span>Client Help Center · San Marcos, CA</span>
                    </div>

                    <h1 className="faq-h1">
                        {t('faq.heading')}{' '}
                        <span className="faq-h1-grad">
                            {t('faq.headingHighlight')} — San Marcos Salon &amp; Bridal
                        </span>
                    </h1>

                    <p className="faq-sub">{t('faq.subtext')}</p>

                    <div className="faq-meta-row">
                        <span className="faq-updated">{t('faq.lastUpdated')}</span>
                        <span className="faq-sep" aria-hidden="true">·</span>
                        <span className="faq-addr">935 W San Marcos Blvd, Suite 101 · San Marcos, CA 92078</span>
                    </div>
                </header>

                <div className="faq-filter-bar" role="group" aria-label="Filter FAQ by category">
                    <button
                        type="button"
                        onClick={() => setActiveCategory('all')}
                        aria-pressed={activeCategory === 'all'}
                        className={`faq-pill${activeCategory === 'all' ? ' is-active' : ''}`}
                    >
                        <span>All Topics ({totalQuestions})</span>
                    </button>

                    {faqData.map((sec) => {
                        const isActive = activeCategory === sec.id;
                        return (
                            <button
                                key={sec.id}
                                type="button"
                                onClick={() => setActiveCategory(sec.id)}
                                aria-pressed={isActive}
                                className={`faq-pill${isActive ? ' is-active' : ''}`}
                            >
                                <span>{sec.shortLabel} ({sec.questions.length})</span>
                            </button>
                        );
                    })}
                </div>

                <div className="faq-sections-stack">
                    {visibleSections.map((section, idx) => (
                        <section key={section.id} id={section.id} aria-labelledby={`heading-${section.id}`}>
                            <div className="faq-sec-head">
                                <div className="faq-sec-left">
                                    <div className="faq-sec-icon">{section.icon}</div>
                                    <div>
                                        <span className="faq-sec-num">Section 0{idx + 1}</span>
                                        <h2 id={`heading-${section.id}`} className="faq-sec-h2">{section.category}</h2>
                                    </div>
                                </div>

                                <span className="faq-sec-count">{section.questions.length} Q&amp;As</span>
                            </div>

                            <div>
                                {section.questions.map((faq, fIdx) => (
                                    <AccordionItem
                                        key={fIdx}
                                        q={faq.q}
                                        a={faq.a}
                                        defaultOpen={idx === 0 && fIdx === 0}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                <section className="faq-concierge-card">
                    <div className="faq-concierge-left">
                        <div className="faq-concierge-icon">
                            <FileText size={20} color="#E2C286" aria-hidden="true" />
                        </div>
                        <div>
                            <h2 className="faq-concierge-h2">{t('faq.stillHaveQuestions')}</h2>
                            <p className="faq-concierge-p">{t('faq.stillHaveQuestionsText')}</p>
                        </div>
                    </div>

                    <div className="faq-concierge-actions">
                        <Link href="/book" className="faq-cta-primary">
                            <Calendar size={15} aria-hidden="true" /> Book Appointment
                        </Link>
                        <Link href="/policy" className="faq-cta-secondary">
                            {t('faq.studioPolicies')}
                        </Link>
                    </div>
                </section>

                <section className="faq-more-card">
                    <h2 className="faq-more-h2">{t('faq.morePolicies')}</h2>
                    <p className="faq-more-p">{t('faq.morePoliciesText')}</p>
                    <div className="faq-policy-grid">
                        <Link href="/policy" className="faq-policy-link">
                            <ShieldCheck size={16} color="#ff8ab8" aria-hidden="true" />
                            <span>{t('faq.studioPolicies')}</span>
                        </Link>
                        <Link href="/waiver" className="faq-policy-link">
                            <FileText size={16} color="#E2C286" aria-hidden="true" />
                            <span>{t('faq.liabilityWaiver')}</span>
                        </Link>
                        <Link href="/terms" className="faq-policy-link">
                            <Scale size={16} color="#ff8ab8" aria-hidden="true" />
                            <span>{t('faq.termsConditions')}</span>
                        </Link>
                        <Link href="/privacy" className="faq-policy-link">
                            <Lock size={16} color="#E2C286" aria-hidden="true" />
                            <span>{t('faq.privacyPolicy')}</span>
                        </Link>
                        <Link href="/image-policy" className="faq-policy-link">
                            <Camera size={16} color="#ff8ab8" aria-hidden="true" />
                            <span>Image Release Policy</span>
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
}
