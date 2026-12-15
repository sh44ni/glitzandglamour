'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { SiVenmo, SiZelle, SiSquare, SiCashapp } from 'react-icons/si';
import { Banknote } from 'lucide-react';

const SERVICES_LINKS: [string, string][] = [
  ['/services', 'All Services & Prices'],
  ['/services/nails', 'Nail Salon & Gel-X'],
  ['/services/pedicures', 'Spa Pedicures'],
  ['/services/hair', 'Hair Color & Haircuts'],
  ['/services/waxing', 'Waxing Studio'],
  ['/services/facials', 'Custom Facials'],
];

const EVENTS_GUIDES_LINKS: [string, string][] = [
  ['/special-events', 'Special Events'],
  ['/special-events/weddings-bridal', 'Weddings & Bridal'],
  ['/special-events/quinceaneras', 'Quinceañeras'],
  ['/special-events/marine-ball', 'Marine Corps Ball'],
  ['/card', 'VIP Loyalty Card'],
  ['/blogs', 'Beauty Blog & Guides'],
];

const STUDIO_AREAS_LINKS: [string, string][] = [
  ['/book', 'Book Appointment'],
  ['/gallery', 'Portfolio Gallery'],
  ['/reviews', 'Client Reviews'],
  ['/faq', 'Studio FAQ'],
  ['/service-areas/vista-ca', 'Vista, CA'],
  ['/service-areas', 'All Service Areas'],
];

const POLICY_NAV_LINKS: [string, string][] = [
  ['/policy', 'Studio Policies'],
  ['/waiver', 'Liability Waiver'],
  ['/terms', 'Terms & Conditions'],
  ['/privacy', 'Privacy Policy'],
  ['/image-policy', 'Image Usage & Release Policy'],
];

/** Routes where the footer should be hidden */
const HIDDEN_PREFIXES = ['/admin', '/sign'];

export default function SiteFooter() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const [zelleCopied, setZelleCopied] = useState(false);

  // Hide footer on admin and signing pages
  if (HIDDEN_PREFIXES.some(p => pathname.startsWith(p))) return null;

  return (
    <footer
      role="contentinfo"
      itemScope
      itemType="https://schema.org/WPFooter"
      className="site-footer-v2"
    >
      <div className="footer-top-glow" aria-hidden="true" />
      <div className="footer-watermark" aria-hidden="true" />

      <div className="footer-inner">
        {/* 1. Top Concierge & Booking Banner Card */}
        <div className="footer-concierge-banner">
          <div className="footer-brand-left">
            <div className="footer-logo-badge">
              <img src="/logo-sm.webp" alt="Glitz & Glamour Studio" width={44} height={44} loading="lazy" decoding="async" style={{ objectFit: 'contain' }} />
            </div>
            <div>
              <div className="footer-brand-name">Glitz &amp; Glamour</div>
              <div className="footer-tagline">
                <span className="footer-status-dot" aria-hidden="true" />
                <span>By Jojo · San Marcos, CA 92078</span>
              </div>
            </div>
          </div>

          <div className="footer-cta">
            <a href="/book" className="footer-btn-primary">
              {t('common.bookAppointment')} <span aria-hidden="true">›</span>
            </a>
            <button
              type="button"
              data-open-quote="true"
              className="footer-btn-outline"
            >
              <span className="footer-glyph" aria-hidden="true">✦</span>
              Request Custom Quote
            </button>
          </div>
        </div>

        {/* 2. 4-Column Single-List Directory Grid */}
        <div className="footer-directory-grid">
          {/* Column 1: Flagship Studio & Direct Contact */}
          <div className="footer-col-contact">
            <p className="footer-col-title">Flagship Studio &amp; Contact</p>
            <div className="footer-contact-stack">
              <a
                className="footer-contact-card"
                href="https://www.google.com/maps/search/?api=1&query=Glitz+%26+Glamour+Studio+935+W+San+Marcos+Blvd+Suite+101+San+Marcos+CA+92078"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="footer-contact-icon" aria-hidden="true">MAP</span>
                <span className="footer-contact-meta">
                  <span className="footer-contact-label" aria-hidden="true">San Marcos Studio</span>
                  <span className="footer-contact-val">935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078</span>
                </span>
              </a>

              <a
                className="footer-contact-card"
                href="tel:+17602905910"
              >
                <span className="footer-contact-icon" aria-hidden="true">TEL</span>
                <span className="footer-contact-meta">
                  <span className="footer-contact-label" aria-hidden="true">Call or Text</span>
                  <span className="footer-contact-val">(760) 290-5910</span>
                </span>
              </a>

              <a
                className="footer-contact-card"
                href="mailto:info@glitzandglamours.com"
              >
                <span className="footer-contact-icon" aria-hidden="true">MAIL</span>
                <span className="footer-contact-meta">
                  <span className="footer-contact-label" aria-hidden="true">Concierge Email</span>
                  <span className="footer-contact-val">Email Us</span>
                </span>
              </a>

              <a
                className="footer-contact-card"
                href="https://www.instagram.com/glitzandglamourstudio/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="footer-contact-icon" aria-hidden="true">IG</span>
                <span className="footer-contact-meta">
                  <span className="footer-contact-label" aria-hidden="true">@glitzandglamourstudio</span>
                  <span className="footer-contact-val">Follow Us</span>
                </span>
              </a>
            </div>
          </div>

          {/* Column 2: Services */}
          <nav aria-label="Services navigation">
            <p className="footer-col-title">Services</p>
            <div className="footer-link-list">
              {SERVICES_LINKS.map(([href, label]) => (
                <a key={href} href={href} className={`footer-dir-link${href === '/services' ? ' is-accent' : ''}`}>
                  <span>{label}</span>
                  {href === '/services' && <span aria-hidden="true">›</span>}
                </a>
              ))}
            </div>
          </nav>

          {/* Column 3: Events & Guides */}
          <nav aria-label="Events and guides navigation">
            <p className="footer-col-title">Events &amp; Guides</p>
            <div className="footer-link-list">
              {EVENTS_GUIDES_LINKS.map(([href, label]) => (
                <a key={href} href={href} className="footer-dir-link">
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </nav>

          {/* Column 4: Studio & Areas */}
          <nav aria-label="Studio and service areas navigation">
            <p className="footer-col-title">Studio &amp; Areas</p>
            <div className="footer-link-list">
              {STUDIO_AREAS_LINKS.map(([href, label]) => (
                <a key={href} href={href} className="footer-dir-link">
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </nav>
        </div>

        {/* 3. Accepted Payments & Studio Hours Bar */}
        <div className="footer-payments-bar">
          <div className="footer-payments" aria-label="Accepted payment methods">
            <span className="footer-pay-label" aria-hidden="true">Accepted In-Studio:</span>
            <details className="footer-payment-detail">
              <summary className="footer-pay-chip"><Banknote size={15} aria-hidden="true" /> Cash</summary>
              <div className="footer-payment-popover">Cash is accepted at the studio.</div>
            </details>
            <a className="footer-pay-chip" href="https://cash.app/$glitzandglamours" target="_blank" rel="noopener noreferrer"><SiCashapp aria-hidden="true" /> Cash App</a>
            <a className="footer-pay-chip" href="https://venmo.com/glitzandglamours" target="_blank" rel="noopener noreferrer"><SiVenmo aria-hidden="true" /> Venmo</a>
            <details className="footer-payment-detail footer-zelle">
              <summary className="footer-pay-chip"><SiZelle aria-hidden="true" /> Zelle</summary>
              <div className="footer-payment-popover">Send with your bank’s Zelle service to <a href="tel:+17602905910">(760) 290-5910</a>. <button type="button" onClick={() => { void navigator.clipboard.writeText('7602905910').then(() => setZelleCopied(true)).catch(() => setZelleCopied(false)); }}>{zelleCopied ? 'Copied' : 'Copy number'}</button></div>
            </details>
            <span className="footer-pay-chip" role="img" aria-label="Square credit and debit cards accepted" title="Square credit and debit cards"><SiSquare aria-hidden="true" /></span>
          </div>

          <div className="footer-hours-pill">
            <span className="footer-hours-dot" aria-hidden="true" />
            <span>Mon–Sun 9am–7pm</span>
          </div>
        </div>

        {/* 4. Bottom Legal, Client Policies & Attribution Bar */}
        <div className="footer-legal-bar">
          <div className="footer-copyright">
            <span>© {new Date().getFullYear()} Glitz &amp; Glamour Studio · San Marcos, CA 92078</span>
            <span aria-hidden="true">·</span>
            <span>
              Powered by <a href="https://projektsvision.com/?utm_source=glitzandglamours.com&utm_medium=referral&utm_campaign=powered_by&utm_content=footer" rel="nofollow noopener noreferrer" target="_blank">PROJEKTS</a>
            </span>
          </div>

          <div className="footer-policy-links">
            {POLICY_NAV_LINKS.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="footer-policy-link"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
