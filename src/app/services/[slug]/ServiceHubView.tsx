'use client';

import Link from 'next/link';
import '@/styles/service-detail.css';

export interface HubSelectionOption {
  slug: string;
  title: string;
  description: string;
  priceLabel: string;
  durationMins: number;
  serviceName: string;
}

export interface HubChildCard {
  slug: string;
  name: string;
  imageUrl: string;
  priceLabel: string;
  seoDescription: string;
  durationMins: number;
}

export interface HubProps {
  slug: string;
  name: string;
  badge: string;
  h1: string;
  seoDescription: string;
  priceRangeLabel: string;
  heroImage: string;
  overview: string[];
  highlights: string[];
  faqs: { q: string; a: string }[];
  relatedBlogs: { slug: string; title: string }[];
  selectionGuide?: {
    title: string;
    intro: string;
    note: string;
    options: HubSelectionOption[];
  };
  childServices: HubChildCard[];
  otherHubs: { slug: string; name: string; priceRangeLabel: string }[];
  localCityLinks: { href: string; label: string }[];
}

export default function ServiceHubView({ hub }: { hub: HubProps }) {
  return (
    <div className="sp-page-shell">
      <div className="sp-wrap">
        <nav className="sp-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span className="sp-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/services">Services</Link>
          <span className="sp-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="sp-breadcrumb-current">{hub.name}</span>
        </nav>

        <section className="sp-hero">
          <div className="sp-hero-layout">
            <div className="sp-hero-inner">
              <div className="sp-hero-badge">
                <span aria-hidden="true">✦</span>
                <span>{hub.badge}</span>
              </div>
              <h1>{hub.h1}</h1>
              <p className="sp-hero-desc">{hub.seoDescription}</p>
              <div className="sp-hero-meta">
                <span className="sp-hero-pill">
                  <span className="price">{hub.priceRangeLabel}</span>
                </span>
                <span className="sp-hero-pill">
                  <span>{hub.childServices.length} Services Available</span>
                </span>
                <Link href="/book" className="btn-primary sp-book-pill">
                  Book Online <span aria-hidden="true">›</span>
                </Link>
              </div>
            </div>
            <div className="sp-hero-thumb">
              <img
                src={hub.heroImage}
                alt={`${hub.name} at Glitz & Glamour Studio in San Marcos, CA`}
                width={156}
                height={156}
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </div>
        </section>

        {hub.selectionGuide && (
          <section className="sp-section" id="choose-your-service" aria-labelledby="selection-guide-title">
            <h2 className="sp-section-title" id="selection-guide-title">{hub.selectionGuide.title}</h2>
            <p className="sp-p">{hub.selectionGuide.intro}</p>
            <div className="sp-hub-grid sp-hub-grid-spaced">
              {hub.selectionGuide.options.map((opt) => (
                <Link key={opt.slug} href={`/services/${opt.slug}`} className="sp-hub-card">
                  <div>
                    <h3 className="sp-opt-title">{opt.title}</h3>
                    <p className="sp-p">{opt.description}</p>
                    <span className="sp-opt-meta">
                      {opt.priceLabel} · {opt.durationMins} min · View {opt.serviceName}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <p className="sp-p sp-ul-spaced">{hub.selectionGuide.note}</p>
          </section>
        )}

        <section className="sp-section" id="menu">
          <h2 className="sp-section-title">
            <span className="sp-section-icon" aria-hidden="true">01</span>
            <span>{hub.name} Menu &amp; Starting Prices in San Marcos, CA</span>
          </h2>
          <p className="sp-p">
            Select any {hub.name.toLowerCase()} service below for full treatment steps, longevity tips, FAQs, and online booking at 935 W San Marcos Blvd, Suite 101:
          </p>
          <div className="sp-hub-grid sp-hub-grid-spaced">
            {hub.childServices.map((child) => (
              <Link key={child.slug} href={`/services/${child.slug}`} className="sp-hub-card">
                <div className="sp-hub-img">
                  <img
                    src={child.imageUrl}
                    alt={`${child.name} in San Marcos, CA`}
                    width={72}
                    height={72}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="sp-hub-body">
                  <div className="sp-hub-title-row">
                    <h3>{child.name}</h3>
                    <span className="sp-hub-price">{child.priceLabel}</span>
                  </div>
                  <p className="sp-hub-desc">{child.seoDescription}</p>
                  <span className="sp-hub-meta">
                    {child.durationMins} min · View service details ›
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="sp-section">
          <h2 className="sp-section-title">
            <span className="sp-section-icon" aria-hidden="true">02</span>
            <span>Why Clients Choose Our {hub.name} in San Marcos</span>
          </h2>
          {hub.overview.map((p, idx) => (
            <p key={idx} className="sp-p">{p}</p>
          ))}
          <ul className="sp-ul sp-ul-spaced">
            {hub.highlights.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="sp-section">
          <h2 className="sp-section-title">
            <span className="sp-section-icon" aria-hidden="true">03</span>
            <span>{hub.name} FAQs — San Marcos Studio</span>
          </h2>
          <div>
            {hub.faqs.map((f, idx) => (
              <details key={idx} className="sp-faq">
                <summary>
                  <span>{f.q}</span>
                  <span className="sp-faq-chevron" aria-hidden="true">▾</span>
                </summary>
                <div className="sp-faq-answer">{f.a}</div>
              </details>
            ))}
          </div>
        </section>

        <div className="sp-two-col">
          <section className="sp-section">
            <h2 className="sp-section-title">
              <span className="sp-section-icon" aria-hidden="true">04</span>
              <span>Local {hub.name} Guides</span>
            </h2>
            <ul className="sp-ul">
              {hub.relatedBlogs.map((b) => (
                <li key={b.slug}>
                  <Link href={`/blogs/${b.slug}`} className="sp-guide-link">
                    {b.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/blogs" className="sp-guide-all">
                  Browse all San Marcos beauty &amp; pricing guides →
                </Link>
              </li>
            </ul>
          </section>

          <section className="sp-section">
            <h2 className="sp-section-title">
              <span className="sp-section-icon" aria-hidden="true">05</span>
              <span>Explore Other Salon Categories</span>
            </h2>
            <ul className="sp-ul">
              {hub.otherHubs.map((h) => (
                <li key={h.slug}>
                  <Link href={`/services/${h.slug}`} className="sp-cat-link">
                    {h.name} in San Marcos, CA
                  </Link>{' '}
                  <span className="sp-cat-price">({h.priceRangeLabel})</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="sp-section">
          <h2 className="sp-section-title">
            <span className="sp-section-icon" aria-hidden="true">06</span>
            <span>Private San Marcos Studio Experience &amp; Booking Standards</span>
          </h2>
          <p className="sp-p">
            Every {hub.name.toLowerCase()} appointment at 935 W San Marcos Blvd, Suite 101 is dedicated one-on-one to a single guest in our private North County suite, with free on-site parking just off Highway 78. Hospital-grade disinfection, transparent upfront quote confirmation, Cash, Cash App, Venmo, Zelle and card acceptance, digital{' '}
            <Link href="/card" className="sp-inline-link">VIP Loyalty Card</Link> stamps on every visit, and flexible rescheduling under our{' '}
            <Link href="/policy" className="sp-inline-link">Studio Policies</Link> come standard.
          </p>
        </section>

        <section className="sp-section sp-section-center">
          <h2>Serving San Marcos, Vista &amp; North County San Diego</h2>
          <p className="sp-p sp-p-sm">
            Located at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078 — explore our local salon guides:
          </p>
          <div className="sp-city-row">
            {hub.localCityLinks.map((city) => (
              <Link key={city.href} href={city.href} className="sp-city-pill">
                <span className="sp-city-dot" aria-hidden="true" />
                <span>{city.label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="sp-cta-section">
          <h2>Ready to Book Your {hub.name} Visit?</h2>
          <p>
            Reserve your one-on-one appointment online at our private San Marcos studio. Every price is confirmed transparently before we begin.
          </p>
          <Link href="/book" className="btn-primary sp-book-cta-lg">
            Book Appointment Online <span aria-hidden="true">›</span>
          </Link>
          <div className="sp-links">
            <Link href="/services">All 28 Services</Link>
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
