'use client';

import Link from 'next/link';
import '@/styles/service-areas.css';

export interface ServiceAreaCardItem {
  slug: string;
  city: string;
  heroImage: string;
  heroTitle: string;
  region: string;
  distanceFromStudio: string;
  heroTagline: string;
  venuesSummary: string;
}

export default function ServiceAreasIndexView({ areas }: { areas: ServiceAreaCardItem[] }) {
  return (
    <div className="sai-page">
      <nav aria-label="Breadcrumb" className="sai-nav-bar">
        <div className="sai-nav-inner">
          <ol className="sai-breadcrumbs">
            <li><Link href="/">Home</Link></li>
            <li className="sai-breadcrumbs-sep">/</li>
            <li><Link href="/special-events">Special Events</Link></li>
            <li className="sai-breadcrumbs-sep">/</li>
            <li className="sai-breadcrumbs-cur" aria-current="page">Service Areas</li>
          </ol>

          <div className="sai-nav-meta">
            <span aria-hidden="true">✦</span>
            <span>San Marcos Studio · Mobile Across San Diego</span>
          </div>
        </div>
      </nav>

      <header className="sai-hero">
        <span className="sai-badge">
          <span aria-hidden="true">✦</span>
          Flagship San Marcos Salon &amp; Mobile Bridal Coverage
        </span>
        <h1 className="sai-title">North County &amp; San Diego Salon and Bridal Service Areas</h1>
        <p className="sai-subtitle">
          Headquartered at our flagship luxury salon in San Marcos (formerly on Frances Dr in Vista), Glitz &amp; Glamour Studio welcomes clients across North County for Gel-X nails, detox pedicures, dimensional balayage, haircuts, facials, and waxing—plus mobile, on-location wedding hair and makeup across every community below.
        </p>

        <div className="sai-hq-pill">
          <span>
            <strong>Flagship Studio:</strong> 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078
          </span>
        </div>
      </header>

      <section className="sai-grid" aria-label="Service Areas Directory">
        {areas.map((area) => (
          <article key={area.slug} className="sai-card">
            <div className="sai-card-img-wrap">
              <img
                src={area.heroImage}
                alt={area.heroTitle}
                width={600}
                height={400}
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                className="sai-card-img"
              />
              <div className="sai-card-img-overlay" />
              <div className="sai-card-badges">
                <span className="sai-region-badge">{area.region}</span>
                <span className="sai-dist-badge">{area.distanceFromStudio}</span>
              </div>
            </div>

            <div className="sai-card-body">
              <div>
                <h2 className="sai-card-title">{area.city}, CA</h2>
                <p className="sai-card-tagline">{area.heroTagline}</p>

                <div className="sai-venue-snippet">
                  <strong className="sai-venue-label">Venues Served:</strong>
                  {area.venuesSummary}
                </div>
              </div>

              <div className="sai-card-footer">
                <span className="sai-card-meta">Flagship Salon &amp; Mobile Bridal</span>
                <Link href={`/service-areas/${area.slug}`} className="sai-card-link">
                  Explore {area.city} ›
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="sai-coverage-card" aria-label="In-Studio and Mobile Coverage Overview">
        <h2>In-Studio Appointments vs. Mobile On-Location Bridal Coverage</h2>
        <p className="sai-coverage-lead">
          All everyday <Link href="/services/nails">Gel-X, BIAB &amp; acrylic nail sets</Link>, spa pedicures, <Link href="/services/hair">dimensional balayage &amp; hair color</Link>, facials, and body waxing take place in-studio at 935 W San Marcos Blvd, Suite 101 — just off Highway 78 with free on-site parking: roughly 7 minutes from Vista, 12 to 15 minutes from Escondido and Carlsbad, and 20 minutes from Oceanside and Encinitas.
        </p>
        <p className="sai-coverage-lead">
          For <Link href="/special-events/weddings-bridal">weddings</Link>, quinceañeras, and Marine Corps Ball groups, our{' '}
          <Link href="/special-events/on-location-hair-makeup">on-location mobile hair and makeup team</Link> brings full styling kits, touch-up chairs, and lighting directly to your getting-ready suite, hotel, or estate venue throughout North County, coastal San Diego, and Temecula wine country.
        </p>
      </section>

      <section className="sai-banner">
        <div className="sai-banner-inner">
          <h2 className="sai-banner-title">
            Book a Salon Appointment or Request a Bridal Quote
          </h2>
          <p className="sai-banner-desc">
            Visit our flagship San Marcos studio for Gel-X nails, pedicures, balayage, facials, and waxing—or request an itemized custom quote for mobile wedding hair and makeup across San Diego County.
          </p>
          <div className="sai-banner-actions">
            <Link href="/book" className="btn-primary sai-btn">
              Book Salon Appointment
            </Link>
            <button
              type="button"
              data-open-quote="true"
              data-event-type="Wedding / Bridal"
              className="btn-outline sai-btn"
            >
              Request Custom Bridal Quote
            </button>
            <a href="tel:7602905910" className="btn-outline sai-btn">
              (760) 290-5910
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
