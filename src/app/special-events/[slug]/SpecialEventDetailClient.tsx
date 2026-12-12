'use client';

import Link from 'next/link';
import RealReviewsSection from '@/components/RealReviewsSection';
import ContextualText from '@/components/ContextualText';
import type { ContentText } from '@/lib/seo/contentText';
import type { RealReviewItem } from '@/lib/realReviews';
import type { PricingGuideData } from '@/data/specialEventPricing';
import { MARINE_BALL_SERVICE_ID } from '@/lib/marineBall';
import '@/styles/special-events.css';

export interface SpecialEventDetailData {
  name: string;
  tag?: string;
  h1: string;
  shortDesc: string;
  pills?: string[];
  servicesOffered?: { title: string; desc: string }[];
  overview?: ContentText[];
  whatsIncluded?: string[];
  timelineGuide?: { step: string; title: string; desc: ContentText }[];
  faqs?: { q: string; a: ContentText }[];
  serviceAreas?: { venues?: string[] };
}

export interface RelatedEventSummary {
  slug: string;
  name: string;
  tag: string;
  heroImage: string;
  shortDesc: string;
}

const EVENT_GUIDES_BY_SLUG: Record<string, { href: string; label: string }[]> = {
  'weddings-bridal': [
    { href: '/blogs/wedding-hairstyles-guide-san-diego-bridal-inspiration', label: 'Wedding Hairstyles & Bridal Guide' },
    { href: '/blogs/twin-oaks-lakehouse-vistonian-wedding-hair-makeup-guide', label: 'Twin Oaks, Lakehouse & Vistonian Bridal Guide' },
    { href: '/blogs/bridal-quinceanera-hair-makeup-prep-timeline-north-county', label: 'Bridal Beauty Prep Timeline' },
  ],
  quinceaneras: [
    { href: '/blogs/quinceanera-hair-and-makeup-packages-north-county-san-diego', label: 'Quinceañera Hair, Makeup & Nails Guide' },
    { href: '/blogs/bridal-quinceanera-hair-makeup-prep-timeline-north-county', label: 'Quinceañera Beauty Prep Timeline' },
  ],
};

const TRAVEL_CITIES = [
  'San Marcos', 'Vista', 'Carlsbad', 'Escondido', 'Oceanside',
  'Encinitas', 'San Elijo Hills', 'Rancho Santa Fe', 'Del Mar', 'Temecula',
];

export default function SpecialEventDetailClient({
  slug,
  eventName,
  heroImageUrl,
  dbDescription,
  detailed,
  pricingGuide,
  relatedEvents,
  realReviews,
}: {
  slug: string;
  eventName: string;
  heroImageUrl: string;
  dbDescription?: string;
  detailed?: SpecialEventDetailData;
  pricingGuide: PricingGuideData;
  relatedEvents: RelatedEventSummary[];
  realReviews: RealReviewItem[];
}) {
  const faqs = detailed?.faqs || [];
  const guideLinks = EVENT_GUIDES_BY_SLUG[slug] || [];

  return (
    <div className="sed-page-root">
      <div className="sed-shell">
        <div className="sed-top-bar">
          <nav aria-label="Breadcrumb" className="sed-breadcrumb">
            <Link href="/">Home</Link>
            <span className="sed-bc-sep" aria-hidden="true">›</span>
            <Link href="/special-events">Special Events</Link>
            <span className="sed-bc-sep" aria-hidden="true">›</span>
            <span className="sed-bc-cur">{eventName}</span>
          </nav>

          <div className="sed-loc-pill">
            <span aria-hidden="true">✦</span>
            <span>San Marcos Studio &amp; Mobile Across San Diego</span>
          </div>
        </div>

        <section className="sed-hero-card">
          <div className="sed-hero-layout">
            <div className="sed-hero-copy">
              {detailed?.tag && (
                <div className="sed-tag-badge">
                  <span aria-hidden="true">✦</span>
                  <span>{detailed.tag}</span>
                </div>
              )}

              <h1>{detailed?.h1 || eventName}</h1>

              <p className="sed-hero-desc">{detailed?.shortDesc || dbDescription}</p>

              {detailed?.pills && detailed.pills.length > 0 && (
                <div className="sed-pills-row">
                  {detailed.pills.map((pill) => (
                    <span key={pill} className="sed-pill">{pill}</span>
                  ))}
                </div>
              )}

              <div className="sed-cta-row">
                {slug === 'marine-ball' ? (
                  <>
                    <Link
                      href={`/book?service=${MARINE_BALL_SERVICE_ID}`}
                      className="btn-primary sed-btn-main"
                    >
                      <span>Book Here — Starting at $200</span>
                      <span aria-hidden="true">›</span>
                    </Link>
                    <button
                      type="button"
                      data-open-quote="true"
                      data-event-type={eventName}
                      className="btn-outline sed-btn-alt"
                    >
                      <span>Group / Custom Quote</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    data-open-quote="true"
                    data-event-type={eventName}
                    className="btn-primary sed-btn-main"
                  >
                    <span>Request Custom Quote</span>
                    <span aria-hidden="true">›</span>
                  </button>
                )}
                <a href="tel:+17602905910" className="btn-outline sed-btn-alt">
                  <span>(760) 290-5910</span>
                </a>
              </div>
            </div>

            <div className="sed-hero-frame">
              <img
                src={heroImageUrl}
                alt={`${eventName} in San Marcos, CA`}
                width={220}
                height={220}
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </div>
        </section>

        {detailed?.servicesOffered && detailed.servicesOffered.length > 0 && (
          <section className="sed-sec-mb">
            <div className="sed-sec-head">
              <p className="sed-eyebrow">
                <span aria-hidden="true">✦</span>
                <span>Tailored Artistry</span>
              </p>
              <h2 className="sed-h2-lg">
                Specialized Services for <span className="text-gradient">{detailed.name}</span>
              </h2>
            </div>

            <div className="sed-feature-grid">
              {detailed.servicesOffered.map((svc, i) => (
                <div key={i} className="sed-card sed-card-col">
                  <div className="sed-num-badge">0{i + 1}</div>
                  <h3 className="sed-card-h3">{svc.title}</h3>
                  <p className="sed-card-p">{svc.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="sed-content-grid">
          <div className="sed-min0">
            {detailed?.overview && (
              <section className="sed-card sed-card-mb">
                <h2 className="sed-h2-card">
                  <span aria-hidden="true">✦</span>
                  <span>Overview &amp; Experience</span>
                </h2>
                <div className="sed-stack-14">
                  {detailed.overview.map((para, i) => (
                    <p key={i} className="sed-para"><ContextualText value={para} /></p>
                  ))}
                </div>
              </section>
            )}

            {detailed?.whatsIncluded && detailed.whatsIncluded.length > 0 && (
              <section className="sed-card sed-card-mb">
                <h2 className="sed-h2-card">
                  <span>What&apos;s Included in Your Service</span>
                </h2>
                <div className="sed-inc-grid">
                  {detailed.whatsIncluded.map((item, i) => (
                    <div key={i} className="sed-inc-item">
                      <span className="sed-inc-check" aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {detailed?.timelineGuide && detailed.timelineGuide.length > 0 && (
              <section className="sed-card sed-card-mb">
                <div className="sed-sec-head" style={{ textAlign: 'left', marginBottom: '18px' }}>
                  <p className="sed-eyebrow">Stress-Free Planning</p>
                  <h2 className="sed-h2-card" style={{ marginBottom: 0 }}>Event Timeline &amp; Booking Process</h2>
                </div>
                <div className="sed-step-grid">
                  {detailed.timelineGuide.map((step, i) => (
                    <div key={i} className="sed-step-box">
                      <span className="sed-step-tag">{step.step}</span>
                      <h3 className="sed-step-title">{step.title}</h3>
                      <p className="sed-step-desc"><ContextualText value={step.desc} /></p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section id="pricing" className="sed-card sed-card-mb sed-pricing-card">
              <div className="sed-sec-head" style={{ textAlign: 'left', marginBottom: '20px' }}>
                <p className="sed-eyebrow">{pricingGuide.eyebrow}</p>
                <h2 className="sed-h2-card" style={{ fontSize: '20px', marginBottom: '8px' }}>{pricingGuide.title}</h2>
                <p className="sed-card-p" style={{ lineHeight: 1.75 }}>{pricingGuide.description}</p>
              </div>

              <h3 className="sed-pricing-sub">{pricingGuide.influencersTitle}</h3>
              <div className="sed-info-grid">
                {pricingGuide.influencers.map((inf, idx) => (
                  <div key={idx} className="sed-info-box">
                    <h4>{inf.title}</h4>
                    <p className="sed-step-desc">{inf.desc}</p>
                  </div>
                ))}
              </div>

              <h3 className="sed-pricing-sub">{pricingGuide.packagesTitle}</h3>
              <div className="sed-pkg-grid">
                {pricingGuide.packages.map((pkg, idx) => (
                  <div key={idx} className={`sed-pkg ${idx % 2 === 0 ? 'is-pink' : 'is-gold'}`}>
                    <span className="sed-pkg-badge">{pkg.badge}</span>
                    <h4>{pkg.title}</h4>
                    <p>{pkg.desc}</p>
                    <span className="sed-pkg-qt">{pkg.quoteType}</span>
                  </div>
                ))}
              </div>

              <div className="sed-pricing-cta">
                <div>
                  <h4>{pricingGuide.ctaTitle}</h4>
                  <p>{pricingGuide.ctaDesc}</p>
                </div>
                {slug === 'marine-ball' ? (
                  <Link href={`/book?service=${MARINE_BALL_SERVICE_ID}`} className="btn-primary sed-btn-sm">
                    <span>Book Here — From $200</span>
                    <span aria-hidden="true">›</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    data-open-quote="true"
                    data-event-type={eventName}
                    className="btn-primary sed-btn-sm"
                  >
                    <span>Request Custom Quote</span>
                    <span aria-hidden="true">›</span>
                  </button>
                )}
              </div>
            </section>

            {guideLinks.length > 0 && (
              <section className="sed-card sed-card-mb" aria-label="Event Planning Guides">
                <p className="sed-eyebrow">Helpful Event Planning Guides</p>
                <h2 className="sed-h2-card" style={{ marginBottom: '6px' }}>
                  Explore Our North County {eventName} Resources
                </h2>
                <div className="sed-guide-links">
                  {guideLinks.map((g) => (
                    <Link key={g.href} href={g.href} className="sed-guide-pill">
                      <span>{g.label}</span>
                      <span aria-hidden="true">›</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <RealReviewsSection
              reviews={realReviews}
              eyebrow="Client Experiences"
              title={
                slug === 'weddings-bridal'
                  ? 'What Our Clients Say'
                  : slug === 'on-location-hair-makeup'
                  ? 'What Our Clients Say'
                  : `What Our ${detailed?.name || 'Event'} Clients Say`
              }
            />

            {faqs.length > 0 && (
              <section className="sed-card-mb">
                <div className="sed-sec-head" style={{ textAlign: 'left', marginBottom: '18px' }}>
                  <p className="sed-eyebrow">Questions &amp; Answers</p>
                  <h2 className="sed-h2-card" style={{ marginBottom: 0 }}>Frequently Asked Questions</h2>
                </div>

                <div>
                  {faqs.map((faq, i) => (
                    <details key={i} className="sed-faq-card">
                      <summary className="sed-faq-summary">
                        <span>{faq.q}</span>
                        <span className="sed-bc-cur" aria-hidden="true">▾</span>
                      </summary>
                      <div className="sed-faq-ans"><ContextualText value={faq.a} /></div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="sed-min0">
            <div className="sed-sticky">
              <div className="sed-reserve-card">
                <p className="sed-eyebrow">
                  <span aria-hidden="true">✦</span>
                  <span>Reserve Your Date</span>
                </p>
                <h3 className="sed-h2-card" style={{ fontSize: '18px', marginBottom: '8px' }}>
                  Planning Your {detailed ? detailed.name.split(' ')[0] : 'Event'}?
                </h3>
                <p className="sed-card-p" style={{ marginBottom: '16px' }}>
                  Dates fill quickly across San Marcos and San Diego County. Fill out our short inquiry questionnaire to receive custom pricing and availability within 48 hours.
                </p>
                {slug === 'marine-ball' ? (
                  <Link href={`/book?service=${MARINE_BALL_SERVICE_ID}`} className="btn-primary sed-btn-full">
                    <span>Book Hair + Makeup ($200+)</span>
                    <span aria-hidden="true">›</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    data-open-quote="true"
                    data-event-type={eventName}
                    className="btn-primary sed-btn-full"
                  >
                    <span>Start Your Inquiry</span>
                    <span aria-hidden="true">›</span>
                  </button>
                )}
                <a href="tel:+17602905910" className="sed-call-side">
                  <span>Call (760) 290-5910</span>
                </a>
              </div>

              <div className="sed-card sed-side-card">
                <h3 className="sed-h2-card" style={{ fontSize: '15px', marginBottom: '10px' }}>
                  <span aria-hidden="true">✦</span>
                  <span>Location &amp; Travel Radius</span>
                </h3>
                <p className="sed-step-desc" style={{ marginBottom: '12px' }}>
                  <strong style={{ color: '#fff' }}>Flagship Studio:</strong> 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078 (just minutes from our former Vista location).
                </p>
                <p className="sed-step-desc" style={{ marginBottom: '12px' }}>
                  <strong style={{ color: '#fff' }}>On-Location Travel:</strong> We bring our glam team to venues, hotels, and homes across:
                </p>
                <div className="sed-city-row">
                  {TRAVEL_CITIES.map((city) => (
                    <span key={city} className="sed-city-tag">{city}</span>
                  ))}
                </div>
                {detailed?.serviceAreas?.venues && (
                  <div>
                    <span className="sed-step-tag" style={{ display: 'block', marginBottom: '6px' }}>
                      Featured Local Venues Served:
                    </span>
                    <ul className="sed-venue-list">
                      {detailed.serviceAreas.venues.map((v) => (
                        <li key={v}>{v}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="sed-card sed-side-card">
                <div className="sed-trust-list">
                  <div className="sed-trust-row">
                    <span className="sed-inc-check" aria-hidden="true">✓</span>
                    <span>Licensed &amp; Insured Beauty Artists</span>
                  </div>
                  <div className="sed-trust-row">
                    <span className="sed-inc-check" aria-hidden="true">✓</span>
                    <span>Punctual On-Location Arrival Guarantee</span>
                  </div>
                  <div className="sed-trust-row">
                    <span className="sed-inc-check" aria-hidden="true">★</span>
                    <span>5-Star Rated Across Google &amp; Yelp</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <section className="sed-more-sec">
          <div className="sed-more-head">
            <div>
              <p className="sed-eyebrow" style={{ marginBottom: 0 }}>Explore More</p>
              <h2 className="sed-h2-card" style={{ fontSize: '20px', marginTop: '4px', marginBottom: 0 }}>
                Other Special Events We Celebrate
              </h2>
            </div>
            <Link href="/special-events" className="real-rev-cta">
              <span>View All Special Events →</span>
            </Link>
          </div>

          <div className="sed-more-grid">
            {relatedEvents.map((r) => (
              <Link key={r.slug} href={`/special-events/${r.slug}`} className="sed-more-link">
                <div className="sed-card sed-more-card">
                  <div className="sed-more-img-box">
                    <img
                      src={r.heroImage}
                      alt={r.name}
                      width={340}
                      height={148}
                      loading="lazy"
                      fetchPriority="low"
                      decoding="async"
                    />
                    <span className="sed-more-tag">{r.tag}</span>
                  </div>
                  <div className="sed-more-body">
                    <div>
                      <h3 className="sed-card-h3" style={{ marginBottom: '6px' }}>{r.name}</h3>
                      <p className="sed-step-desc">{r.shortDesc}…</p>
                    </div>
                    <span className="sed-more-cta">Learn More →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
