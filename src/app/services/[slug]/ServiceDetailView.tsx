'use client';

import Link from 'next/link';
import '@/styles/service-detail.css';

export interface ServiceDetailProps {
  name: string;
  h1Title: string;
  seoDescription: string;
  categoryLabel: string;
  priceLabel: string;
  durationMins: number | null;
  bookId: string;
  heroImage: string;
  hubSlug: string;
  hubLabel: string;
  pricingDisclaimer: string;
  overviewParagraphs: string[];
  whoItsFor: string[];
  whatsIncluded: string[];
  aftercare: string[];
  faqs: { q: string; a: string }[];
  relatedServices: { name: string; slug: string; priceLabel?: string; imageUrl: string }[];
  localCityLinks: { href: string; label: string }[];
}

export default function ServiceDetailView({ svc }: { svc: ServiceDetailProps }) {
  return (
    <div className="sp-page-shell">
      <div className="sp-wrap">
        <nav className="sp-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="sp-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/services">Services</Link>
          <span className="sp-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href={`/services/${svc.hubSlug}`}>{svc.hubLabel}</Link>
          <span className="sp-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="sp-breadcrumb-current">{svc.name}</span>
        </nav>

        <section className="sp-hero">
          <div className="sp-hero-layout">
            <div className="sp-hero-inner">
              <div className="sp-hero-badge">
                <span aria-hidden="true">✦</span>
                <span>{svc.categoryLabel}</span>
              </div>
              <h1>{svc.h1Title}</h1>
              <p className="sp-hero-desc">{svc.seoDescription}</p>
              <div className="sp-hero-meta">
                <span className="sp-hero-pill">
                  <span className="price">{svc.priceLabel}</span>
                </span>
                {svc.durationMins ? (
                  <span className="sp-hero-pill">
                    <span>Duration: {svc.durationMins} min</span>
                  </span>
                ) : null}
                <Link href={`/book?service=${svc.bookId}`} className="btn-primary sp-book-pill">
                  Book This Service <span aria-hidden="true">›</span>
                </Link>
              </div>
            </div>
            {svc.heroImage && (
              <div className="sp-hero-thumb">
                <img
                  src={svc.heroImage}
                  alt={`${svc.name} at Glitz & Glamour Studio in San Marcos, CA`}
                  width={156}
                  height={156}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            )}
          </div>
        </section>

        <section className="sp-section" id="pricing">
          <h2 className="sp-section-title">
            <span className="sp-section-icon" aria-hidden="true">01</span>
            <span>{svc.name} Pricing in San Marcos, CA</span>
          </h2>
          <p className="sp-price-highlight">{svc.priceLabel}</p>
          <p className="sp-p">{svc.pricingDisclaimer}</p>
        </section>

        <section className="sp-section">
          <h2 className="sp-section-title">
            <span className="sp-section-icon" aria-hidden="true">02</span>
            <span>About Our {svc.name} in San Marcos</span>
          </h2>
          {svc.overviewParagraphs.map((p, i) => (
            <p key={i} className="sp-p">{p}</p>
          ))}
          <p className="sp-p sp-p-note">
            All {svc.name.toLowerCase()} services are provided by Jojo at{' '}
            <Link href="/" className="sp-inline-link">
              Glitz &amp; Glamour Studio
            </Link>{' '}
            in San Marcos, CA (935 W San Marcos Blvd, Suite 101) — conveniently serving clients throughout North County San Diego including Vista, Oceanside, and Carlsbad.
          </p>
        </section>

        <div className="sp-two-col">
          <section className="sp-section">
            <h2 className="sp-section-title">
              <span className="sp-section-icon" aria-hidden="true">03</span>
              <span>Who It&apos;s For</span>
            </h2>
            <ul className="sp-ul">
              {svc.whoItsFor.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="sp-section">
            <h2 className="sp-section-title">
              <span className="sp-section-icon" aria-hidden="true">04</span>
              <span>What&apos;s Included in Your Appointment</span>
            </h2>
            <ul className="sp-ul">
              {svc.whatsIncluded.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </section>
        </div>

        {svc.aftercare.length > 0 && (
          <section className="sp-section">
            <h2 className="sp-section-title">
              <span className="sp-section-icon" aria-hidden="true">05</span>
              <span>Pro Aftercare &amp; Longevity Tips</span>
            </h2>
            <ul className="sp-ul">
              {svc.aftercare.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </section>
        )}

        {svc.faqs.length > 0 && (
          <section className="sp-section">
            <h2 className="sp-section-title">
              <span className="sp-section-icon" aria-hidden="true">06</span>
              <span>Frequently Asked Questions</span>
            </h2>
            <div>
              {svc.faqs.map((f, i) => (
                <details key={i} className="sp-faq">
                  <summary>
                    <span>{f.q}</span>
                    <span className="sp-faq-chevron" aria-hidden="true">▾</span>
                  </summary>
                  <div className="sp-faq-answer">{f.a}</div>
                </details>
              ))}
            </div>
          </section>
        )}

        {svc.relatedServices.length > 0 && (
          <section className="sp-section">
            <div className="sp-section-head-row">
              <h2 className="sp-section-title">
                <span className="sp-section-icon" aria-hidden="true">07</span>
                <span>More {svc.hubLabel} Services</span>
              </h2>
              <Link href={`/services/${svc.hubSlug}`} className="sp-hub-viewall">
                View Full {svc.hubLabel} Menu →
              </Link>
            </div>
            <div className="sp-related-grid">
              {svc.relatedServices.map((r, i) => (
                <Link key={i} href={`/services/${r.slug}`} className="sp-related-card">
                  {r.imageUrl && (
                    <div className="sp-related-img">
                      <img
                        src={r.imageUrl}
                        alt={r.name}
                        width={56}
                        height={56}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  )}
                  <div className="sp-related-body">
                    <p className="sp-related-name">{r.name}</p>
                    <p className="sp-related-price">{r.priceLabel}</p>
                  </div>
                  <span className="sp-related-arrow" aria-hidden="true">›</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="sp-section">
          <h2 className="sp-section-title">
            <span className="sp-section-icon" aria-hidden="true">08</span>
            <span>San Marcos Studio Standards &amp; First-Visit Info</span>
          </h2>
          <p className="sp-p">
            Your {svc.name.toLowerCase()} appointment takes place one-on-one with Jojo in our quiet, private suite at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078 — just off Highway 78 with free on-site client parking and quick access from Vista, Carlsbad, Escondido, and Oceanside. Because we operate as a calm private studio rather than a high-volume walk-in shop, every tool undergoes medical-grade sterilization and single-use files and buffers are opened fresh for each guest.
          </p>
          <p className="sp-p">
            Before any work starts, we walk through exact length, product selection, timing, and final price transparently so there are zero surprise add-ons at checkout. We accept Cash, Cash App, Venmo, Zelle and cards, and every completed service earns a digital stamp on your{' '}
            <Link href="/card" className="sp-inline-link">VIP Loyalty Card</Link> toward a complimentary full nail set. Need to adjust your time? View our 24-to-48-hour retainer transfer window under{' '}
            <Link href="/policy" className="sp-inline-link">Studio Policies</Link>.
          </p>
        </section>

        <section className="sp-section sp-section-center">
          <h2>Serving San Marcos, Vista &amp; North County San Diego</h2>
          <p className="sp-p sp-p-sm">
            Located at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078 — explore our local salon guides:
          </p>
          <div className="sp-city-row">
            {svc.localCityLinks.map((city) => (
              <Link key={city.href} href={city.href} className="sp-city-pill">
                <span className="sp-city-dot" aria-hidden="true" />
                <span>{city.label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="sp-cta-section">
          <h2>Ready to Book Your {svc.name}?</h2>
          <p>
            Reserve your appointment online with instant confirmation. Final pricing is always discussed and confirmed before we begin.
          </p>
          <Link href={`/book?service=${svc.bookId}`} className="btn-primary sp-book-cta-lg">
            Book Your Appointment Online <span aria-hidden="true">›</span>
          </Link>
          <div className="sp-links">
            <Link href={`/services/${svc.hubSlug}`}>{svc.hubLabel} Hub</Link>
            <span className="sp-links-dot" aria-hidden="true">·</span>
            <Link href="/services">All Services</Link>
            <span className="sp-links-dot" aria-hidden="true">·</span>
            <Link href="/reviews">Reviews</Link>
            <span className="sp-links-dot" aria-hidden="true">·</span>
            <Link href="/gallery">Gallery</Link>
            <span className="sp-links-dot" aria-hidden="true">·</span>
            <Link href="/policy">Studio Policies</Link>
            <span className="sp-links-dot" aria-hidden="true">·</span>
            <Link href="/faq">FAQ</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
