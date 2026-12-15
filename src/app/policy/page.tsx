'use client';

import Link from 'next/link';
import '@/styles/policy.css';

const CROSS_POLICY_LINKS = [
    { href: '/policy', label: 'Studio Policies', active: true },
    { href: '/waiver', label: 'Liability Waiver', active: false },
    { href: '/terms', label: 'Terms & Conditions', active: false },
    { href: '/privacy', label: 'Privacy Policy', active: false },
    { href: '/image-policy', label: 'Image Release Policy', active: false },
];

export default function PolicyPage() {
    return (
        <main className="policy-page">
            <div className="policy-shell">
                <nav aria-label="Breadcrumb" className="policy-nav">
                    <Link href="/" className="policy-back-pill">‹ Back to Home</Link>

                    <div className="policy-bc">
                        <Link href="/">Home</Link>
                        <span aria-hidden="true">›</span>
                        <span className="policy-bc-cur">Studio Policies</span>
                    </div>
                </nav>

                <nav className="policy-pill-bar" aria-label="Legal and studio policy pages">
                    {CROSS_POLICY_LINKS.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={item.active ? 'page' : undefined}
                            className={`policy-nav-pill${item.active ? ' is-active' : ''}`}
                        >
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <header className="policy-hero-card">
                    <div className="policy-badge">
                        <span aria-hidden="true">✦</span>
                        <span>Appointment Guidelines &amp; Studio Standards</span>
                    </div>

                    <h1 className="policy-h1">
                        Studio <span className="policy-h1-grad">Policies</span>
                    </h1>

                    <p className="policy-lead">
                        These Studio Policies apply to regular website bookings and routine non-event appointments with
                        Glitz &amp; Glamour Studio for services such as nails, hair, waxing, lashes, brows, facials,
                        pedicures, and similar beauty services.
                    </p>

                    <p className="policy-updated">Last Updated: April 2026 · Glitz &amp; Glamour Studio</p>

                    <div className="policy-notes-grid">
                        <p className="policy-note">
                            These policies are for regular website bookings only. Separate event inquiries, bridal
                            bookings, and Beauty Events Agreements are handled outside this website booking flow and are
                            governed separately.
                        </p>
                        <p className="policy-note is-gold">
                            By booking or receiving services, you agree to these Studio Policies in addition to the{' '}
                            <Link href="/terms">Terms &amp; Conditions</Link>,{' '}
                            <Link href="/privacy">Privacy Policy</Link>, and{' '}
                            <Link href="/waiver">Liability Waiver</Link> applicable to regular website service bookings.
                        </p>
                    </div>
                </header>

                <div className="policy-sections">
                    <section aria-labelledby="sec-general">
                        <SectionHeader num="01" id="sec-general" title="General Policies" />
                        <div className="policy-card-grid">
                            <PolicyCard num="01.1" tone="gold" title="No-Shows" text="No-Shows may be charged and may be blocked from future bookings." />
                            <PolicyCard num="01.2" tone="pink" title="Right To Refuse Service" text="We reserve the right to refuse service for inappropriate behavior or safety concerns." />
                            <PolicyCard num="01.3" tone="mint" title="Results" text="Results may vary and are not guaranteed." />
                        </div>
                    </section>

                    <section aria-labelledby="sec-nails">
                        <SectionHeader num="02" id="sec-nails" title="Nail Services" />
                        <div className="policy-card-grid">
                            <PolicyCard num="02.1" tone="gold" title="Appointments" text="A retainer is required to secure your appointment. Walk-ins are not available at this time. Please note that the retainer is non-refundable; however, it will be applied toward your total service amount." />
                            <PolicyCard num="02.2" tone="pink" title="Cancellations & Rescheduling" text="24-hour notice is required to transfer your retainer. No-shows forfeit the retainer and may be required to prepay in full for future bookings." />
                            <PolicyCard num="02.3" tone="mint" title="Late Policy" text="A 10-minute grace period is allowed. After that, a $10 late fee applies. Beyond 15 minutes, your appointment may be canceled." />
                            <PolicyCard num="02.4" tone="gold" title="Payment" text="Cash, Cash App, Venmo, Zelle and cards accepted. No refunds once the service is completed." />
                            <PolicyCard num="02.5" tone="pink" title="Fixes" text="Must be requested within 48 hours. Fixes due to personal nail care or accidents will have a fee." />
                        </div>
                    </section>

                    <section aria-labelledby="sec-hair">
                        <SectionHeader num="03" id="sec-hair" title="Hairstyling & Makeup" />
                        <div className="policy-card-grid">
                            <PolicyCard num="03.1" tone="mint" title="Location" text="Mobile services based in Oceanside. Travel fees may apply outside the area." />
                            <PolicyCard num="03.2" tone="gold" title="Booking" text="A non-refundable retainer is required to secure your appointment. The remaining balance is due on the day of service." />
                            <PolicyCard num="03.3" tone="pink" title="Cancellations" text="Must be made at least 48 hours in advance to transfer your retainer to a future appointment. Last-minute cancellations or no-shows will forfeit the retainer." />
                            <PolicyCard num="03.4" tone="gold" title="Late Policy" text="A 10-minute grace period is allowed. After that, a $15 late fee applies. Beyond 20 minutes, your appointment may be canceled." />
                            <PolicyCard num="03.5" tone="pink" title="Prep" text="Please arrive with clean, dry hair and a makeup-free face. A prep fee may apply if additional work is needed." />
                            <PolicyCard num="03.6" tone="mint" title="Payment" text="Cash, Cash App, Venmo, Zelle and cards accepted. No refunds once the service is completed." />
                        </div>
                    </section>

                    <section aria-labelledby="sec-facials">
                        <SectionHeader num="04" id="sec-facials" title="Facials & Skincare" />
                        <div className="policy-card-grid">
                            <PolicyCard num="04.1" tone="gold" title="Contraindications" text="Please arrive with a clean face if possible. Discontinue use of retinoids, AHAs, BHAs, and avoid excessive sun exposure at least 3-5 days prior to your facial. We cannot perform certain peels if you are currently using Accutane." />
                            <PolicyCard num="04.2" tone="mint" title="Aftercare" text="Avoid direct sunlight, saunas, and strenuous exercise for 24-48 hours after treatment. Always apply SPF daily as instructed." />
                        </div>
                    </section>

                    <section aria-labelledby="sec-lashes">
                        <SectionHeader num="05" id="sec-lashes" title="Lash Services" />
                        <div className="policy-card-grid">
                            <PolicyCard num="05.1" tone="gold" title="Preparation" text="Arrive with completely clean lashes—no mascara, eyeliner, or oils. A $15 makeup removal fee will apply if deep cleaning is required before your set." />
                            <PolicyCard num="05.2" tone="mint" title="Fills vs. Full Sets" text="You must have at least 40% of your extensions remaining to be considered a fill. If less than 40% remain, you will be charged for a new full set." />
                            <PolicyCard num="05.3" tone="pink" title="Aftercare & Fixes" text="Do not wet lashes for the first 24 hours. Avoid oil-based products around the eyes. We offer a 48-hour grace period for complimentary fixes related to application issues (not poor aftercare). Fixes requested after 48 hours will incur a fee." />
                        </div>
                    </section>

                    <section aria-labelledby="sec-waxing">
                        <SectionHeader num="06" id="sec-waxing" title="Waxing" />
                        <div className="policy-card-grid">
                            <PolicyCard num="06.1" tone="pink" title="Hair Length" text="Hair must be at least 1/4 inch long (about the size of a grain of rice) for effective waxing. Please do not trim prior to your appointment." />
                            <PolicyCard num="06.2" tone="gold" title="Contraindications" text="We cannot wax clients using Accutane, Retin-A, or other thinning medications. Please inform us of any prescription skincare routines beforehand." />
                            <PolicyCard num="06.3" tone="mint" title="Aftercare" text="Avoid sun exposure, tight clothing, heavy exercise, saunas, and hot baths for at least 24 hours post-wax to prevent irritation or breakouts." />
                        </div>
                    </section>

                    <section aria-labelledby="sec-photo">
                        <SectionHeader num="07" id="sec-photo" title="Photo & Image Policy" />
                        <p className="policy-photo-intro">
                            At Glitz &amp; Glamour Studio, we may photograph or record service results, such as nails,
                            hair, makeup, lashes, brows, or other beauty work, only when you have provided separate
                            optional consent.
                        </p>
                        <div className="policy-card-grid">
                            <PolicyCard num="07.1" tone="pink" title="Optional Consent" text="Photo and video consent is not required to book or receive services. If you choose to opt in, your consent and image usage rights are governed by our separate Image Usage & Release Policy." />
                            <PolicyCard num="07.2" tone="gold" title="No Effect on Services" text="Declining photo or video consent will not affect your appointment or service experience." />
                            <PolicyCard num="07.3" tone="mint" title="Minors" text="If a minor is receiving a service, a parent or legal guardian must provide consent before any identifiable photo or video is captured or used." />
                            <PolicyCard num="07.4" tone="pink" title="Separate Policy" text="For full details about capture, use, editing, withdrawal, and restrictions, please review our Image Usage & Release Policy." />
                        </div>
                    </section>
                </div>

                <section className="policy-more-card">
                    <h2 className="policy-more-h2">More Studio Policies</h2>
                    <p className="policy-more-p">Explore our other policies and guidelines below, or book your appointment today.</p>

                    <div className="policy-footer-grid">
                        <Link href="/faq" className="policy-footer-link">FAQ</Link>
                        <Link href="/waiver" className="policy-footer-link">Liability Waiver</Link>
                        <Link href="/terms" className="policy-footer-link">Terms &amp; Conditions</Link>
                        <Link href="/privacy" className="policy-footer-link">Privacy Policy</Link>
                        <Link href="/image-policy" className="policy-footer-link">Image Release Policy</Link>
                    </div>

                    <div className="policy-book-wrap">
                        <Link href="/book" className="policy-book-btn">
                            Book Appointment <span aria-hidden="true">›</span>
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
}

function SectionHeader({ num, id, title }: { num: string; id: string; title: string }) {
    return (
        <div className="policy-sec-head">
            <div className="policy-sec-icon" aria-hidden="true">{num}</div>
            <div>
                <span className="policy-sec-num">Section {num}</span>
                <h2 id={id} className="policy-sec-h2">{title}</h2>
            </div>
        </div>
    );
}

function PolicyCard({ num, tone = 'pink', title, text }: { num: string; tone?: 'pink' | 'gold' | 'mint'; title: string; text: string }) {
    return (
        <div className="policy-clause-card">
            <div className="policy-clause-icon" aria-hidden="true">
                <span className={`policy-clause-mark is-${tone}`}>◆</span>
            </div>
            <div className="policy-clause-body">
                <div className="policy-clause-top">
                    <span className="policy-clause-num">{num}</span>
                    <h3 className="policy-clause-h3">{title}</h3>
                </div>
                <p className="policy-clause-p">{text}</p>
            </div>
        </div>
    );
}
