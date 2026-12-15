'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import InquiryForm from './InquiryForm';
import { EventCountdownStrip } from '@/components/SpecialEventPopup';
import SpecialEventsLightbox from '@/components/SpecialEventsLightbox';
import { CONSOLIDATED_EVENT_SLUGS } from '@/data/excludedSlugs';
import '@/styles/special-events.css';

type GalleryPhoto = { id: string; url: string; title: string; description: string; order: number };

const HERO_SLIDES = [
  { src: '/special-events/photo_5.webp', label: 'Bridal & Wedding Glam' },
  { src: '/special-events/photo_17.webp', label: 'Quinceañera & Tiara Styling' },
  { src: '/special-events/photo_20.webp', label: 'Red Carpet & Prom Styling' },
  { src: '/special-events/photo_9.webp', label: 'On-Location Mobile Suite' },
];

const DEFAULT_GALLERY_PHOTOS: GalleryPhoto[] = [
  { id: 'se-1', url: '/special-events/photo_5.webp', title: 'Bridal Glam & Veil Styling', description: 'Timeless bridal hair architecture and HD makeup in San Marcos, CA.', order: 0 },
  { id: 'se-2', url: '/special-events/photo_17.webp', title: 'Quinceañera Crown & Curls', description: 'Zero-slip tiara placement and high-volume curls for milestone celebrations.', order: 1 },
  { id: 'se-3', url: '/special-events/photo_20.webp', title: 'Red Carpet Evening Glam', description: 'Sculpted waves and luminous complexion for formal galas and prom.', order: 2 },
  { id: 'se-4', url: '/special-events/photo_9.webp', title: 'Bridal Party Collective', description: 'Coordinated bridesmaids hair and makeup across San Diego County.', order: 3 },
  { id: 'se-5', url: '/special-events/photo_1.webp', title: 'Signature Soft Glam', description: 'Camera-ready skin prep and custom faux mink lash styling.', order: 4 },
  { id: 'se-6', url: '/special-events/photo_2.webp', title: 'Editorial Updo Architecture', description: 'Intricate textured updos crafted for all-day and all-night hold.', order: 5 },
  { id: 'se-7', url: '/special-events/photo_11.webp', title: 'On-Location Bridal Suite', description: 'Mobile luxury hair and makeup delivered directly to your venue.', order: 6 },
  { id: 'se-8', url: '/special-events/photo_14.webp', title: 'Hollywood Waves & Glow', description: 'Classic sculpted waves paired with waterproof HD finishes.', order: 7 },
];

const EVENTS = [
  {
    slug: 'weddings-bridal',
    tag: 'Most Popular',
    tone: 'pink' as const,
    name: 'Weddings & Bridal',
    desc: 'Full glam for the bride, bridesmaids, and the entire wedding party. Hair, makeup, lashes — we do it all.',
    img: '/special-events/ev-weddings.webp',
    pills: ['Hair', 'Makeup', 'Lashes', 'Updo'],
  },
  {
    slug: 'quinceaneras',
    tag: 'Celebration',
    tone: 'gold' as const,
    name: 'Quinceañeras',
    desc: 'Celebrate her big day with show-stopping curls, flawless makeup, and the perfect tiara-ready look.',
    img: '/special-events/ev-quinceaneras.webp',
    pills: ['Updo', 'Makeup', 'Nails'],
  },
  {
    slug: 'prom-homecoming',
    tag: 'Red Carpet',
    tone: 'pink' as const,
    name: 'Prom & Homecoming',
    desc: 'Hollywood-ready glam for prom night, homecoming, and every formal occasion that calls for perfection.',
    img: '/special-events/ev-prom.webp',
    pills: ['Hair', 'Makeup', 'Styling'],
  },
  {
    slug: 'marine-ball',
    tag: 'Oct–Dec Season',
    tone: 'gold' as const,
    name: 'Marine Corps Ball',
    desc: 'Flash-proof HD makeup & structured updos near Camp Pendleton. Dedicated Hair + Makeup starting at $200.',
    img: '/special-events/ev-marine-ball.webp',
    pills: ['From $200', 'Camp Pendleton', 'Updos', 'Glam'],
  },
  {
    slug: 'on-location-hair-makeup',
    tag: 'VIP Mobile',
    tone: 'gold' as const,
    name: 'On-Location & Mobile Glam',
    desc: 'We bring the salon to you. Complete hair and makeup stations at your venue, hotel suite, or home across San Diego County.',
    img: '/special-events/photo_5.webp',
    pills: ['We Come to You', 'Venues', 'Hotels', 'Airbnbs'],
  },
  {
    slug: 'baby-showers',
    tag: 'Milestone',
    tone: 'gold' as const,
    name: 'Baby Showers & Maternity',
    desc: 'Radiant, gentle looks for the mom-to-be and her closest loved ones. Glow from the inside out.',
    img: '/special-events/ev-baby-showers.webp',
    pills: ['Makeup', 'Hair', 'Glow'],
  },
  {
    slug: 'corporate-gala',
    tag: 'Professional',
    tone: 'gold' as const,
    name: 'Corporate & Gala Events',
    desc: 'Polished, refined looks for award nights, galas, networking events, and company celebrations.',
    img: '/special-events/ev-corporate.webp',
    pills: ['Polished Glam', 'Hair', 'Makeup'],
  },
  {
    slug: 'bridal-showers-bachelorettes',
    tag: 'Party',
    tone: 'pink' as const,
    name: 'Bridal Showers & Bachelorettes',
    desc: 'Pamper the bride-to-be and her girls with coordinated glam — from soft & romantic to full beat.',
    img: '/special-events/ev-bridal-shower.webp',
    pills: ['Group Glam', 'Hair', 'Makeup'],
  },
  {
    slug: 'sweet-16-birthdays',
    tag: 'Sweet',
    tone: 'pink' as const,
    name: 'Sweet 16 & Birthdays',
    desc: 'Make her 16th birthday legendary with age-appropriate glam that steals every photo.',
    img: '/special-events/ev-sweet16.webp',
    pills: ['Makeup', 'Hair', 'Nails'],
  },
  {
    slug: 'photo-video-shoots',
    tag: 'Creative',
    tone: 'gold' as const,
    name: 'Photo & Video Shoots',
    desc: 'Editorial, lifestyle, or content — we create camera-ready looks that pop in every frame.',
    img: '/special-events/ev-photo-shoots.webp',
    pills: ['Editorial', 'HD Makeup', 'Styling'],
  },
];

const SERVICES = [
  { num: '01', title: 'Full Glam Makeup', desc: 'HD, natural, and editorial — every finish, every skin tone, every occasion.', href: '/special-events/weddings-bridal' },
  { num: '02', title: 'Hair Styling', desc: 'Updos, blowouts, braids, curls, and extensions. Precision work that lasts all night.', href: '/special-events/quinceaneras' },
  { num: '03', title: 'On-Location Service', desc: 'We come to your venue, hotel, or home — no travel stress on your big day.', href: '/special-events/on-location-hair-makeup' },
  { num: '04', title: 'Group Packages', desc: 'Coordinated timelines for bridal parties, courts, and groups of any size.', href: '/special-events/weddings-bridal' },
];

const STEPS = [
  { n: '01', t: 'Submit Your Inquiry', d: 'Fill out the questionnaire below with your event details. Takes less than 2 minutes.' },
  { n: '02', t: 'Receive a Quote', d: 'We will review your details and reach out within 48 hours with pricing and availability.' },
  { n: '03', t: 'Sign & Secure', d: 'Review your contract, sign, and pay your retainer to lock in your date.' },
  { n: '04', t: 'Look Stunning', d: 'Our team arrives ready. You relax and let the magic happen.' },
];

const FAQS = [
  { q: 'Where are you located and did you move from Vista?', a: 'Yes! Glitz & Glamour Studio recently moved from our previous Vista location to our expanded flagship salon at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078 (just 7 minutes from our former Vista studio). We continue to welcome our beloved Vista clients in-studio, and our on-location mobile glam team travels throughout Vista, San Marcos, Carlsbad, Escondido, Oceanside, Encinitas, and all of San Diego County.' },
  { q: 'What determines hair and makeup prices for special events and weddings across San Diego?', a: 'At Glitz & Glamour Studio, we do not believe in rigid, one-size-fits-all pricing packages with hidden fees. Hair and makeup prices are custom-quoted based on your exact event needs: guest headcount, desired styling finishes (such as airbrush makeup, Hollywood glam waves, or extension work), preview trials, and whether services are hosted in our San Marcos flagship salon or on-location across San Diego County. Every quote is fully itemized so you only invest in what you need.' },
  { q: 'What do special event and wedding hair updos cost, and how does styling complexity affect pricing?', a: 'The cost of formal hair updos varies depending on hair length, texture, and technical complexity—ranging from textured boho braids and sleek low chignons to intricate pinned updos with clip-in extensions. For bridal parties, quinceañera courts, and group events, we offer streamlined per-person group rates. Every updo includes pro-grade thermal prep, architectural zero-slip pinning, and humidity-resistant hold spray.' },
  { q: 'How far in advance should I book for my event?', a: 'We recommend booking at least 4–6 weeks in advance for most events. For weddings, quinceañeras, and large bridal parties, we suggest securing your date 2–3 months ahead to guarantee availability.' },
  { q: 'Do you offer on-location services?', a: 'Absolutely! We travel to your venue, hotel, home, or any location of your choice throughout San Marcos, Vista, Oceanside, Carlsbad, Escondido, Encinitas, and all San Diego County and surrounding areas. Travel is not limited to San Diego County, and a travel fee may apply depending on the location.' },
  { q: 'How many people can you accommodate in one event?', a: 'Our team can accommodate events of different sizes — from solo glam sessions to larger bridal parties and special events. If needed, we will coordinate multiple artists to make sure everyone is camera-ready on time.' },
  { q: 'What is included in a bridal/event package?', a: 'Bridal and event packages can be customized based on your needs, service location, timeline, and party size. Packages may include hair styling, makeup application, false lashes, a trial run for weddings, on-location services, and coordination for your event day. A custom quote will be provided based on the services requested.' },
  { q: 'Do you provide trial sessions before the event?', a: 'Yes! We highly recommend trial sessions for weddings and quinceañeras. This ensures you love your final look and gives us time to perfect every detail before the big day.' },
  { q: 'What brands and products do you use?', a: 'We use a variety of professional, high-quality products selected for long wear, photography, and a flawless finish. Our kit may include brands such as Charlotte Tilbury, MAC, NARS, Anastasia Beverly Hills, Morphe, Too Faced, NYX, and other trusted beauty brands. Products are chosen based on your skin type, tone, desired look, and the needs of your event.' },
  { q: 'What is your cancellation and refund policy?', a: 'A non-refundable retainer is required to reserve your event date and secure our team\'s availability. Cancellations must be made at least 48 hours in advance to transfer your retainer to a future appointment, and last-minute cancellations or no-shows forfeit the retainer. The remaining balance is due on the day of service. Additional details will be outlined in your personalized agreement after your consultation.' },
  { q: 'Can you work with specific themes or color palettes?', a: 'Of course! We love collaborating on themed events. Share your mood board, color palette, or Pinterest inspiration and we will tailor every look to match your vision perfectly.' },
];

const jsonLdGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.glitzandglamours.com' },
        { '@type': 'ListItem', position: 2, name: 'Special Events', item: 'https://www.glitzandglamours.com/special-events' },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQS.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

export default function SpecialEventsPage() {
  const [sliderIdx, setSliderIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const id = setInterval(() => setSliderIdx(i => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(id);
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="se-page-root">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />

      <div className="se-shell">
        <section className="se-hero-card">
          <div className="se-hero-layout">
            <div className="se-hero-copy">
              <div className="se-loc-pill">
                <span aria-hidden="true">✦</span>
                <span>935 W San Marcos Blvd, Suite 101, San Marcos, CA · Serving Vista &amp; All North County</span>
              </div>
              <h1 className="se-hero-title">
                <span className="text-gradient">Special Event &amp; Bridal Hair &amp; Makeup</span>{' '}
                <span>in San Marcos, Vista &amp; San Diego</span>
              </h1>
              <p className="se-hero-tagline">
                Your most beautiful moments, made unforgettable.
              </p>
              <p className="se-hero-desc">
                Bridal parties, quinceañeras, proms, and celebrations. Premier hair and makeup in San Diego &amp; San Marcos (relocated from Vista) with top-rated makeup artists and mobile glam across Carlsbad, Oceanside, Escondido, La Jolla, and all San Diego County.
              </p>
              <div className="se-hero-actions">
                <button
                  type="button"
                  data-open-quote="true"
                  className="btn-primary btn-pulse se-hero-inquiry-btn"
                >
                  <span>Start Your Inquiry</span>
                  <span aria-hidden="true">›</span>
                </button>
                <button
                  type="button"
                  className="btn-outline se-hero-explore-btn"
                  onClick={() => scrollTo('events')}
                >
                  Explore Event Services
                </button>
              </div>
            </div>

            <div className="se-hero-showcase">
              <div
                className="se-hero-frame"
                role="img"
                aria-label={`Showcase photo: ${HERO_SLIDES[sliderIdx].label}`}
                style={{
                  backgroundImage: `url(${HERO_SLIDES[sliderIdx].src})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center 20%',
                }}
              >
                <div className="se-hero-frame-cap" aria-hidden="true">{HERO_SLIDES[sliderIdx].label}</div>
              </div>
              <div className="se-dots" role="tablist" aria-label="Showcase slides">
                {HERO_SLIDES.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    className="se-dot-btn"
                    aria-label={`Show slide ${i + 1}: ${s.label}`}
                    aria-selected={i === sliderIdx}
                    role="tab"
                    onClick={() => setSliderIdx(i)}
                  >
                    <span
                      className="se-dot-indicator"
                      style={{
                        width: i === sliderIdx ? '22px' : '8px',
                        background: i === sliderIdx ? '#ff7aae' : 'rgba(255,255,255,0.35)',
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="se-countdown-wrap">
          <EventCountdownStrip />
        </div>

        <section id="events" className="se-section">
          <div className="se-section-header">
            <p className="se-eyebrow">
              <span aria-hidden="true">✦</span>
              <span>What We Celebrate</span>
            </p>
            <h2 className="se-h2">
              Special Event <span className="text-gradient">Services &amp; Packages</span>
            </h2>
            <p className="se-sub">
              Select any event below to view detailed styling packages, pricing expectations, FAQs, and local service coverage.
            </p>
          </div>

          <div className="se-events-grid">
            {EVENTS.map((ev) => {
              const isConsolidated = CONSOLIDATED_EVENT_SLUGS.has(ev.slug);
              const href = isConsolidated ? '#inquire' : `/special-events/${ev.slug}`;
              return (
                <Link key={ev.slug} href={href} className="se-event-card">
                  <div className="se-event-img-wrap">
                    <img
                      src={ev.img}
                      alt={`${ev.name} in San Marcos, CA`}
                      width={360}
                      height={184}
                      loading="lazy"
                      fetchPriority="low"
                      decoding="async"
                      className="se-card-img"
                    />
                    <span className={`se-event-badge ${ev.tone}`}>{ev.tag}</span>
                  </div>
                  <div className="se-event-body">
                    <h3 className="se-event-title">{ev.name}</h3>
                    <p className="se-event-desc">{ev.desc}</p>
                    <div className="se-event-pills">
                      {ev.pills.map((p) => (
                        <span key={p} className="se-event-pill">{p}</span>
                      ))}
                    </div>
                    <div className="se-event-cta">
                      <span>{isConsolidated ? 'Request Custom Quote' : 'View Packages & Details'}</span>
                      <span aria-hidden="true">›</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="se-services-grid">
            {SERVICES.map((s) => (
              <Link key={s.num} href={s.href} className="se-service-card">
                <div className="se-service-icon se-svc-num" aria-hidden="true">{s.num}</div>
                <h3 className="sed-card-h3 se-svc-h3">{s.title}</h3>
                <p className="sed-card-p se-svc-p">{s.desc}</p>
                <span className="sed-more-cta se-svc-cta">
                  <span>Explore Details ›</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="se-section" aria-label="Event Beauty Planning Guides">
          <div className="se-section-header">
            <p className="se-eyebrow">Local Planning Guides</p>
            <h2 className="se-h2">
              Bridal &amp; Quinceañera <span className="text-gradient">Preparation Guides</span>
            </h2>
            <p className="se-sub">
              Detailed venue timelines, hairstyle inspiration, and group beauty planning tips for North County San Diego events.
            </p>
          </div>
          <div className="sed-more-grid">
            <Link href="/blogs/wedding-hairstyles-guide-san-diego-bridal-inspiration" className="sed-more-link">
              <div className="sed-card sed-more-body">
                <h3 className="sed-card-h3">San Diego Wedding Hairstyles &amp; Bridal Inspiration</h3>
                <p className="sed-step-desc">Compare Hollywood waves, romantic chignons, and half-up bridal silhouettes suited for coastal breezes.</p>
                <span className="sed-more-cta">Read Bridal Guide →</span>
              </div>
            </Link>
            <Link href="/blogs/twin-oaks-lakehouse-vistonian-wedding-hair-makeup-guide" className="sed-more-link">
              <div className="sed-card sed-more-body">
                <h3 className="sed-card-h3">Twin Oaks, Lakehouse &amp; Vistonian Bridal Guide</h3>
                <p className="sed-step-desc">Venue-specific ready schedules, lighting tips, and on-location bridal suite prep in San Marcos &amp; Vista.</p>
                <span className="sed-more-cta">Read Venue Guide →</span>
              </div>
            </Link>
            <Link href="/blogs/quinceanera-hair-and-makeup-packages-north-county-san-diego" className="sed-more-link">
              <div className="sed-card sed-more-body">
                <h3 className="sed-card-h3">Quinceañera Hair, Makeup &amp; Court Packages</h3>
                <p className="sed-step-desc">Zero-slip tiara anchoring, damas court group coordination, and full-day wear in North County.</p>
                <span className="sed-more-cta">Read Quince Guide →</span>
              </div>
            </Link>
          </div>
        </section>

        <section className="se-section" aria-label="Special Events Gallery">
          <div className="se-section-header">
            <p className="se-eyebrow">
              <span aria-hidden="true">✦</span>
              <span>Our Work</span>
            </p>
            <h2 className="se-h2">
              Moments We&apos;ve <span className="text-gradient">Created</span>
            </h2>
            <p className="se-sub">
              Every look, every detail, every unforgettable moment — crafted by our team.
            </p>
          </div>

          <div className="se-gallery-grid">
            {DEFAULT_GALLERY_PHOTOS.map((g, i) => (
              <button
                key={g.id}
                type="button"
                className="se-gallery-cell"
                aria-label={`View photo: ${g.title}`}
                onClick={() => setLightboxIndex(i)}
              >
                <img
                  src={g.url}
                  alt={`${g.title} — Glitz & Glamour Studio in San Marcos, CA`}
                  width={280}
                  height={210}
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  className="se-gal-img"
                />
                <div className="se-gallery-cap">
                  <p className="se-gal-cap-title">{g.title}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="se-ig-wrap">
            <a
              href="https://www.instagram.com/glitzandglamourstudio/"
              target="_blank"
              rel="noopener noreferrer"
              className="se-ig-btn"
            >
              <span>See More on Instagram</span>
              <span aria-hidden="true">›</span>
            </a>
          </div>
        </section>

        {lightboxIndex !== null && (
          <SpecialEventsLightbox
            photos={DEFAULT_GALLERY_PHOTOS}
            startIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onInquire={(photo) => {
              setLightboxIndex(null);
              if (typeof window !== 'undefined' && (window as unknown as { __openQuoteModal?: (d: { eventType: string }) => void }).__openQuoteModal) {
                (window as unknown as { __openQuoteModal: (d: { eventType: string }) => void }).__openQuoteModal({ eventType: photo?.title || 'Special Event' });
              } else {
                scrollTo('inquire');
              }
            }}
          />
        )}

        <section className="se-section">
          <div className="se-section-header">
            <p className="se-eyebrow">
              <span aria-hidden="true">✦</span>
              <span>How It Works</span>
            </p>
            <h2 className="se-h2">
              From <span className="text-gradient">Inquiry</span> to Event Day
            </h2>
            <p className="se-sub">
              A simple, stress-free process so you can focus on celebrating.
            </p>
          </div>
          <div className="se-steps-grid">
            {STEPS.map((s, i) => (
              <div key={i} className="se-step-card">
                <div className="se-step-num">{s.n}</div>
                <h3 className="se-step-h3">{s.t}</h3>
                <p className="se-step-p">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="faq" className="se-section" aria-label="Frequently Asked Questions">
          <div className="se-narrow">
            <div className="se-section-header">
              <p className="se-eyebrow">FAQ</p>
              <h2 className="se-h2">
                Frequently Asked <span className="text-gradient">Questions</span>
              </h2>
              <p className="se-sub">
                Everything you need to know about booking your special event glam with us.
              </p>
            </div>

            <div className="se-faq-list">
              {FAQS.map((faq, i) => (
                <details
                  key={i}
                  open={openFaq === i}
                  onToggle={(e) => {
                    if ((e.target as HTMLDetailsElement).open) setOpenFaq(i);
                    else if (openFaq === i) setOpenFaq(null);
                  }}
                  className="se-faq-item"
                >
                  <summary className="se-faq-summary">
                    <span className="se-faq-q">{faq.q}</span>
                    <span className="se-faq-chevron" aria-hidden="true">▾</span>
                  </summary>
                  <div className="se-faq-a">{faq.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="inquire" className="se-section">
          <div className="se-narrow">
            <div className="se-section-header se-inq-header">
              <p className="se-eyebrow">Get Started</p>
              <h2 className="se-h2">
                Tell Us About Your <span className="text-gradient">Event</span>
              </h2>
              <p className="se-sub se-inq-sub">
                Fill out this short questionnaire and we&apos;ll reach out within 48 hours. No commitment required.
              </p>
              <div className="se-inq-note">
                <span aria-hidden="true">✦</span>
                <span>This is an inquiry, not a booking.</span>
              </div>
            </div>

            <div className="se-contact-row">
              {[
                { tag: 'TEL', text: '(760) 290-5910', href: 'tel:+17602905910' },
                { tag: 'MAIL', text: 'info@glitzandglamours.com', href: 'mailto:info@glitzandglamours.com' },
                { tag: 'IG', text: '@glitzandglamourstudio', href: 'https://www.instagram.com/glitzandglamourstudio/' },
              ].map((c, i) => (
                <a
                  key={i}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="se-contact-pill"
                >
                  <span className="se-contact-tag" aria-hidden="true">{c.tag}</span>
                  <span>{c.text}</span>
                </a>
              ))}
            </div>

            <InquiryForm />
          </div>
        </section>
      </div>
    </div>
  );
}
