'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Star, ChevronRight, MapPin, Award, Lock, ChevronLeft, Sparkles, Gift, Smartphone, Cake, Wallet } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import '@/styles/home.css';

const EMPTY_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function resolveOptimizedHeroUrl(url: string, idx: number): string {
  if (idx === 0 && (url === '/hero-slider/slide-1.webp' || url === '/hero-slider/slide-1-hero.webp')) {
    return '/hero-slider/slide-1-hero.webp';
  }
  const m = url.match(/^\/hero-slider\/slide-([2-7])\.webp$/);
  if (m) return `/hero-slider/slide-${m[1]}-sm.webp`;
  return url;
}

const INITIAL_REVIEWS: ReviewItem[] = [
  { name: 'C. Hernandez', text: 'A true professional and master of her craft. I immediately felt comfortable and knew I was in good hands. I loved my haircut! It was better than I expected could be done with my thinning hair. And I left feeling much more confident after her guidance on styling my realistically manageable cut.', date: 'Oct 2026', initial: 'C', rating: 5, source: 'google' },
  { name: 'RO Escobar', text: 'I had my first appointment with Jojany on Monday, and I absolutely LOVE my hair! From the moment I arrived, she made me feel so comfortable, and her salon is super cute and stylish. If you’re looking for a change and want someone who makes you feel comfortable and confident, I highly recommend Jojany!', date: 'Oct 2026', initial: 'R', rating: 5, source: 'google' },
  { name: 'elizabeth ponce', text: 'i was able to get squeezed in last minute and im in love with my haircut!! very friendly service and good communication.', date: 'Oct 2026', initial: 'E', rating: 5, source: 'google' },
  { name: 'Delphine Egler', text: 'Thank you Jojo you did an amazing job! I love my new nails!', date: 'Oct 2026', initial: 'D', rating: 5, source: 'google' },
  { name: 'Ruth Quinones', text: 'First time EVER getting gel-x nails and she did NOT disappoint. Very clean and explained well the whole process since it was my first time. Very detailed on her work. Overall Aura was very nice. Thank you so much for this wonderful experience. Definitely going back!', date: 'Jun 2026', initial: 'R', rating: 5, source: 'google' },
  { name: 'Anaid Sumano', text: 'This was my first time getting my nails done in years and Jojany did the EXACT design I requested. Truly, so shocked to see how incredible my nails came out and how sweet she was throughout the entire appointment. I look forward to dropping in for a fill soon!', date: 'May 2026', initial: 'A', rating: 5, source: 'google' },
  { name: 'Lilith Jane', text: 'Jo is the BEST nail tech. She’s incredibly talented in her gelx work and the retention is incredible. The nails last, they’re strong, they’re beautiful, and for a hell of a price too! Book with Jo!!!', date: 'Apr 2026', initial: 'L', rating: 5, source: 'google' },
  { name: 'Evelyn Nunez', text: 'My girl JoJo ateee downnn with all my sets she has done. She’s such a kinda sweet soul that does amazing in her job. Every time I have gone with her she has always made me feel welcomed and does my nails exactly how I want them!!!', date: 'Apr 2026', initial: 'E', rating: 5, source: 'google' },
  { name: 'Diana Ortiz', text: 'I love my nail sets that I get done by jojo! She always does so much better than the inspo!!! She did an amazing job on my hair as well, I went from brown highlights to honey blonde!', date: 'Apr 2026', initial: 'D', rating: 5, source: 'google' },
  { name: 'Meredith Weissberg', text: 'Jojo does an amazing job at all my nail sets! I love my new set she just did and can\'t stop looking at them. She is super affordable and takes her time with every step! I love getting my nails done by her!', date: 'Apr 2026', initial: 'M', rating: 5, source: 'google' },
  { name: 'Rosita M.', text: 'My girl was AMAZING! I booked Jojany for both makeup and hair... I requested a soft glam look, and she nailed it! My makeup was flawless, and my hair was absolutely on point. Highly recommend her services!', date: 'Mar 2026', initial: 'R', rating: 5, source: 'setmore' },
  { name: 'Cheyanne Jauregui', text: 'She did an AMAZING job. I asked for an updo and glam and she delivered. Not only is her skill set incredible, she is so sociable and enjoyable. Def rec female Marines to book her for your makeup and updos for the ball!', date: 'Mar 2026', initial: 'C', rating: 5, source: 'setmore' },
];

const SIGNATURE_SLIDER_IDS = new Set([
  'acrylic-set',
  'gelx',
  'jelly-hydrating-foot-detox',
  'balayage',
  'eyebrow-wax',
  'deep-cleansing-extraction-facial',
]);

const INITIAL_FEATURED: FeaturedService[] = [
  // Original 5 signature services first
  { name: 'Acrylic Set', price: 'From $65', image: '/services/catalog/acrylic-set.webp', href: '/services/nails', wide: true, dbName: 'Acrylic Set', id: 'acrylic-set', category: 'nails', categoryLabel: 'Nail Services' },
  { name: 'Deep Cleansing Facial', price: 'From $85', image: '/services/catalog/deep-cleansing-extraction-facial.webp', href: '/services/facials', dbName: 'Deep Cleansing + Extraction Facial', id: 'deep-cleansing-extraction-facial', category: 'facials', categoryLabel: 'Facials' },
  { name: 'Balayage', price: 'From $380', image: '/services/catalog/balayage.webp', href: '/services/hair', dbName: 'Balayage', id: 'balayage', category: 'haircolor', categoryLabel: 'Hair Color' },
  { name: 'Jelly Foot Detox', price: 'From $75', image: '/services/catalog/jelly-hydrating-foot-detox.webp', href: '/services/pedicures', dbName: 'Jelly Hydrating Foot Detox', id: 'jelly-hydrating-foot-detox', category: 'pedicures', categoryLabel: 'Pedicures' },
  { name: 'Eyebrow Wax', price: 'From $12', image: '/services/catalog/eyebrow-wax.webp', href: '/services/waxing', dbName: 'Eyebrow Wax', id: 'eyebrow-wax', category: 'waxing', categoryLabel: 'Waxing' },
  // Remaining 23 studio services across all 6 categories (all 28 total indexed in DOM)
  { name: 'Gel-X Nail Extensions', price: 'From $60', image: '/services/catalog/gelx.webp', href: '/services/nails', dbName: 'GelX', id: 'gelx', category: 'nails', categoryLabel: 'Nail Services' },
  { name: 'Acrylic Nail Fill', price: 'From $35', image: '/services/catalog/fill.webp', href: '/services/nails', dbName: 'Fill', id: 'fill', category: 'nails', categoryLabel: 'Nail Services' },
  { name: 'Acrylic Nail Rebalance', price: 'From $55', image: '/services/catalog/rebalance.webp', href: '/services/nails', dbName: 'Rebalance', id: 'rebalance', category: 'nails', categoryLabel: 'Nail Services' },
  { name: 'Classic & Gel Manicure', price: 'From $40', image: '/services/catalog/manicure.webp', href: '/services/nails', dbName: 'Manicure', id: 'manicure', category: 'nails', categoryLabel: 'Nail Services' },
  { name: 'Safe Nail Soak-Off (My Work)', price: 'From $30', image: '/services/catalog/soak-off-my-work.webp', href: '/services/nails', dbName: 'Soak Off (My Work)', id: 'soak-off-my-work', category: 'nails', categoryLabel: 'Nail Services' },
  { name: 'Foreign Nail Soak-Off', price: 'From $50', image: '/services/catalog/foreign-soak-off.webp', href: '/services/nails', dbName: 'Foreign Soak Off', id: 'foreign-soak-off', category: 'nails', categoryLabel: 'Nail Services' },
  { name: 'Classic Foot Soak Detox Pedicure', price: 'From $65', image: '/services/catalog/classic-foot-soak-detox.webp', href: '/services/pedicures', dbName: 'Classic Foot Soak Detox', id: 'classic-foot-soak-detox', category: 'pedicures', categoryLabel: 'Pedicures' },
  { name: 'Full Set Acrylic Toes', price: 'From $45', image: '/services/catalog/acrylic-toes.webp', href: '/services/pedicures', dbName: 'Acrylic Toes', id: 'acrylic-toes', category: 'pedicures', categoryLabel: 'Pedicures' },
  { name: 'Dimensional Foil Highlights', price: 'From $380', image: '/services/catalog/highlights.webp', href: '/services/hair', dbName: 'Highlights', id: 'highlights', category: 'haircolor', categoryLabel: 'Hair Color' },
  { name: 'Solid One-Tone Hair Color', price: 'From $120', image: '/services/catalog/solid-one-tone.webp', href: '/services/hair', dbName: 'Solid One Tone', id: 'solid-one-tone', category: 'haircolor', categoryLabel: 'Hair Color' },
  { name: 'Hair Gloss & Toner Refresh', price: 'From $65', image: '/services/catalog/gloss.webp', href: '/services/hair', dbName: 'Gloss', id: 'gloss', category: 'haircolor', categoryLabel: 'Hair Color' },
  { name: 'Vivid & Fashion Hair Color', price: 'From $380', image: '/services/catalog/vivids.webp', href: '/services/hair', dbName: 'Vivids', id: 'vivids', category: 'haircolor', categoryLabel: 'Hair Color' },
  { name: 'Creative Color & Color Melt', price: 'From $150', image: '/services/catalog/creative-color.webp', href: '/services/hair', dbName: 'Creative Color', id: 'creative-color', category: 'haircolor', categoryLabel: 'Hair Color' },
  { name: "Women's Haircut & Blowout", price: 'From $65', image: '/services/catalog/womens-haircut.webp', href: '/services/hair', dbName: "Women's Haircut", id: 'womens-haircut', category: 'haircuts', categoryLabel: 'Haircuts' },
  { name: 'Waxing Services', price: 'From $60', image: '/services/catalog/waxing-services.webp', href: '/services/waxing', dbName: 'Waxing Services', id: 'waxing-services', category: 'waxing', categoryLabel: 'Waxing' },
  { name: 'Kids Haircut (Girls)', price: 'From $35', image: '/services/catalog/kids-haircut-girls.webp', href: '/services/hair', dbName: 'Kids Haircut (Girls)', id: 'kids-haircut-girls', category: 'haircuts', categoryLabel: 'Haircuts' },
  { name: 'Kids Haircut (Boys)', price: 'From $35', image: '/services/catalog/kids-haircut-boys.webp', href: '/services/hair', dbName: 'Kids Haircut (Boys)', id: 'kids-haircut-boys', category: 'haircuts', categoryLabel: 'Haircuts' },
  { name: 'Anti-Aging & Enzyme Facial', price: 'From $100', image: '/services/catalog/anti-aging-and-enzyme-facial.webp', href: '/services/facials', dbName: 'Anti-Aging & Enzyme Facial', id: 'anti-aging-and-enzyme-facial', category: 'facials', categoryLabel: 'Facials' },
  { name: 'Custom Nourishing Facial', price: 'From $75', image: '/services/catalog/basic-facial.webp', href: '/services/facials', dbName: 'Basic Facial', id: 'basic-facial', category: 'facials', categoryLabel: 'Facials' },
  { name: 'Express Mini Facial (30 Min)', price: 'From $30', image: '/services/catalog/mini-facial.webp', href: '/services/facials', dbName: 'Mini Facial', id: 'mini-facial', category: 'facials', categoryLabel: 'Facials' },
  { name: 'Underarm Wax', price: 'From $20', image: '/services/catalog/underarm.webp', href: '/services/waxing', dbName: 'Underarm', id: 'underarm', category: 'waxing', categoryLabel: 'Waxing' },
  { name: 'Sideburns Wax', price: 'From $15', image: '/services/catalog/sideburns.webp', href: '/services/waxing', dbName: 'Sideburns', id: 'sideburns', category: 'waxing', categoryLabel: 'Waxing' },
  { name: 'Upper Lip Wax', price: 'From $10', image: '/services/catalog/upper-lip.webp', href: '/services/waxing', dbName: 'Upper Lip', id: 'upper-lip', category: 'waxing', categoryLabel: 'Waxing' },
];

const SERVICE_CATEGORIES = [
  { id: 'all', label: 'All Services (28)' },
  { id: 'nails', label: 'Nails (7)' },
  { id: 'pedicures', label: 'Pedicures (3)' },
  { id: 'haircolor', label: 'Hair Color (6)' },
  { id: 'haircuts', label: 'Haircuts (3)' },
  { id: 'facials', label: 'Facials (4)' },
  { id: 'waxing', label: 'Waxing (5)' },
] as const;

const DEFAULT_SLIDER_IMAGES = [
  { id: 'slide-1', url: '/hero-slider/slide-1-hero.webp' },
  { id: 'slide-2', url: '/hero-slider/slide-2-sm.webp' },
  { id: 'slide-3', url: '/hero-slider/slide-3-sm.webp' },
  { id: 'slide-4', url: '/hero-slider/slide-4-sm.webp' },
  { id: 'slide-5', url: '/hero-slider/slide-5-sm.webp' },
  { id: 'slide-6', url: '/hero-slider/slide-6-sm.webp' },
  { id: 'slide-7', url: '/hero-slider/slide-7-sm.webp' },
];

const STAMP_TOTAL = 10;
const PREVIEW_STAMPS = 7;

/** Returns days until next birthday (0 = today, 1-364 = future) */
function daysUntilBirthday(dob: Date): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
  if (next < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    next.setFullYear(now.getFullYear() + 1);
  }
  const diff = next.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

/** 0-100 progress of the year toward next birthday */
function birthdayProgress(dob: Date): number {
  const days = daysUntilBirthday(dob);
  return Math.max(8, Math.round(((365 - days) / 365) * 100));
}

interface ReviewItem { name: string; text: string; date: string; initial: string; rating?: number; source?: string; }
interface FeaturedService { name: string; price: string; image: string; href: string; wide?: boolean; dbName: string; id: string; bookId?: string; category?: string; categoryLabel?: string; }
interface SliderImage { id: string; url: string; }

interface HomeClientProps {
  initialSliderImages?: SliderImage[];
  initialFeaturedServices?: FeaturedService[];
  initialReviews?: ReviewItem[];
  initialReviewStats?: {
    rating?: number;
    totalCount: number;
    googleTotalCount: number;
    setmoreTotalCount: number;
  };
}

export default function HomeClient({ initialSliderImages, initialFeaturedServices, initialReviews, initialReviewStats }: HomeClientProps = {}) {
  const router = useRouter();
  const [session, setSession] = useState<{ user?: { name?: string | null; email?: string | null } } | null>(null);
  const { t } = useTranslation();
  const [loyaltyCount, setLoyaltyCount] = useState(0);
  const [spinAvailable, setSpinAvailable] = useState(false);
  const [isInsider, setIsInsider] = useState(false);
  const [userDob, setUserDob] = useState<Date | null>(null);
  const [userToggledPreview, setUserToggledPreview] = useState(false);
  const [featuredServices] = useState<FeaturedService[]>(
    initialFeaturedServices && initialFeaturedServices.length >= 28
      ? initialFeaturedServices
      : INITIAL_FEATURED
  );
  const [activeServiceCat, setActiveServiceCat] = useState<string>('all');
  const servicesScrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollServicesBy = (dir: -1 | 1) => {
    if (!servicesScrollerRef.current) return;
    servicesScrollerRef.current.scrollBy({ left: dir * 640, behavior: 'smooth' });
  };

  // Slider state — defaults to the 7 studio slideshow photos
  const [sliderImages] = useState<SliderImage[]>(
    initialSliderImages && initialSliderImages.length > 0
      ? initialSliderImages
      : DEFAULT_SLIDER_IMAGES
  );
  const [sliderIdx, setSliderIdx] = useState(0);
  const sliderTouchStartX = useRef<number | null>(null);

  // Reviews state
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>(
    initialReviews && initialReviews.length >= 8 ? initialReviews : INITIAL_REVIEWS
  );
  const [reviewStats, setReviewStats] = useState<{ totalCount: number; googleTotalCount: number; setmoreTotalCount: number }>(
    initialReviewStats ?? { totalCount: 167, googleTotalCount: 51, setmoreTotalCount: 116 }
  );

  // Loyalty card scroll-in, interactive preview stamps, and 3D tilt state
  const loyaltyCardRef = useRef<HTMLDivElement | null>(null);
  const introGridRef = useRef<HTMLDivElement | null>(null);
  const [loyaltyInView, setLoyaltyInView] = useState(true);
  const [previewStamps, setPreviewStamps] = useState<number>(PREVIEW_STAMPS);

  // Hydrate live loyalty card & birthday data on first user interaction
  useEffect(() => {
    let triggered = false;
    const loadSessionData = () => {
      if (triggered) return;
      triggered = true;
      fetch('/api/reviews')
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          if (d?.stats?.totalCount) {
            setReviewStats({
              totalCount: d.stats.totalCount,
              googleTotalCount: d.stats.googleTotalCount ?? 51,
              setmoreTotalCount: d.stats.setmoreTotalCount ?? 116,
            });
          }
          if (Array.isArray(d?.reviews) && d.reviews.length >= 8) {
            setReviewsList(
              d.reviews.slice(0, 12).map((r: {
                text: string;
                createdAt: string | Date;
                authorName?: string | null;
                rating?: number | null;
                source?: string | null;
                user?: { name?: string | null } | null;
              }) => ({
                name: r.user?.name || r.authorName || 'Client',
                text: r.text,
                date: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                initial: (r.user?.name || r.authorName || 'C').charAt(0).toUpperCase(),
                rating: r.rating || 5,
                source: r.source || undefined,
              }))
            );
          }
        })
        .catch(() => {});

      fetch('/api/auth/session')
        .then(r => (r.ok ? r.json() : null))
        .then(s => {
          if (!s?.user) return;
          setSession(s);
          fetch('/api/loyalty')
            .then(r => (r.ok ? r.json() : null))
            .then(d => {
              if (d?.loyaltyCard) {
                setLoyaltyCount(d.loyaltyCard.currentStamps ?? 0);
                setSpinAvailable(!!d.loyaltyCard.spinAvailable);
                setIsInsider(!!d.loyaltyCard.isInsider);
              }
            })
            .catch(() => {});

          fetch('/api/profile')
            .then(r => (r.ok ? r.json() : null))
            .then(d => {
              if (d?.user?.dateOfBirth) {
                setUserDob(new Date(d.user.dateOfBirth));
              }
            })
            .catch(() => {});
        })
        .catch(() => {});
    };
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'] as const;
    events.forEach(ev => window.addEventListener(ev, loadSessionData, { once: true, passive: true }));
    return () => {
      events.forEach(ev => window.removeEventListener(ev, loadSessionData));
    };
  }, []);

  // Slider auto-advance (starts after first user interaction so initial LCP paint is never interrupted)
  useEffect(() => {
    if (sliderImages.length <= 1) return;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const startSlider = () => {
      if (intervalId) return;
      intervalId = setInterval(() => {
        setSliderIdx(i => (i + 1) % sliderImages.length);
      }, 5000);
    };
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown'] as const;
    events.forEach(ev => window.addEventListener(ev, startSlider, { once: true, passive: true }));
    return () => {
      events.forEach(ev => window.removeEventListener(ev, startSlider));
      if (intervalId) clearInterval(intervalId);
    };
  }, [sliderImages]);

  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewAnim, setReviewAnim] = useState<'in' | 'out'>('in');
  const [reviewExpanded, setReviewExpanded] = useState(false);
  const reviewExpandedRef = useRef(false);
  reviewExpandedRef.current = reviewExpanded;
  const reviewTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStartX = useRef<number | null>(null);

  const goToReview = (next: number) => {
    setReviewAnim('out');
    setTimeout(() => {
      setReviewExpanded(false);
      setReviewIdx((next + reviewsList.length) % reviewsList.length);
      setReviewAnim('in');
    }, 220);
  };

  const startReviewTimer = () => {
    if (reviewTimerRef.current) clearInterval(reviewTimerRef.current);
    reviewTimerRef.current = setInterval(() => {
      if (reviewExpandedRef.current) return;
      setReviewAnim('out');
      setTimeout(() => {
        setReviewExpanded(false);
        setReviewIdx(i => (i + 1) % reviewsList.length);
        setReviewAnim('in');
      }, 220);
    }, 7500);
  };

  useEffect(() => {
    const onInteract = () => startReviewTimer();
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown'] as const;
    events.forEach(ev => window.addEventListener(ev, onInteract, { once: true, passive: true }));
    return () => {
      events.forEach(ev => window.removeEventListener(ev, onInteract));
      if (reviewTimerRef.current) clearInterval(reviewTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 3D pointer tilt for loyalty card (up to 8deg)
  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!loyaltyCardRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = loyaltyCardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = xPct * 16; // -8deg to +8deg
    const rotateX = -yPct * 16; // -8deg to +8deg
    loyaltyCardRef.current.style.transform = `rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(2)}deg)`;
  };

  const handleCardPointerLeave = () => {
    if (!loyaltyCardRef.current) return;
    loyaltyCardRef.current.style.transform = '';
  };

  // Display user's actual stamp count when logged in (unless they clicked to test stamps), or interactive preview stamps
  const visualStampCount = userToggledPreview ? previewStamps : (session?.user ? loyaltyCount : previewStamps);
  const isRewardReady = spinAvailable || visualStampCount >= STAMP_TOTAL;

  return (
    <div className="home-v2-root" style={{ position: 'relative', zIndex: 1, overflowX: 'hidden' }}>
      {/* ============ 2. HERO BANNER (FULL-BLEED) ============ */}
      <section className="hero-fullbleed">
        <div className="hero-bg-layer" aria-hidden="true">
          <div className="hero-bg-overlay" />
        </div>

        <div className="hero-inner">
          {/* Left Column: All Hero Copy & CTAs (exact wording preserved) */}
          <div className="hero-copy-col">
            <div className="hero-sticker-badge">
              <MapPin size={14} color="#ff2d87" strokeWidth={2.5} />
              <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '13px', color: '#fff', fontWeight: 700 }}>
                {t('home.locationPill')}
              </span>
            </div>

            <h1 className="hero-h1">
              Nail &amp; Hair Salon in{' '}
              <span className="hero-hl-chip">San Marcos, CA</span>
              {' '}— Glitz &amp; Glamour Studio
            </h1>

            <p className="hero-addr-line">
              935 W San Marcos Blvd, Suite 101 · Serving Vista &amp; North County · Gel-X, Acrylics, Pedicures, Balayage, Facials &amp; Bridal
            </p>

            <p className="hero-tagline">
              {t('home.heroTagline').split('\n').map((line, i) => (
                <span key={i}>{line}{i === 0 && <br />}</span>
              ))}
            </p>

            <div className="hero-actions">
              <Link href="/book" className="pop-btn-primary btn-pulse">
                {t('common.bookNow')} <ChevronRight size={16} />
              </Link>
              <Link href="/services" className="pop-btn-outline">
                {t('common.viewServices')}
              </Link>
            </div>
          </div>

          {/* Right Column: Live Interactive Slideshow Showcase */}
          <div className="hero-slider-stage" aria-hidden="true">
            <div
              className="hero-slider-frame"
              onTouchStart={e => { sliderTouchStartX.current = e.touches[0].clientX; }}
              onTouchEnd={e => {
                if (sliderTouchStartX.current === null) return;
                const diff = sliderTouchStartX.current - e.changedTouches[0].clientX;
                if (Math.abs(diff) > 36) {
                  setSliderIdx(prev => (prev + (diff > 0 ? 1 : -1) + sliderImages.length) % sliderImages.length);
                }
                sliderTouchStartX.current = null;
              }}
            >
              {sliderImages.map((img, i) => (
                <div
                  key={`stage-${img.id}`}
                  className={`hero-slide-item ${i === sliderIdx ? 'is-active' : ''}`}
                >
                  {(i === 0 || i === sliderIdx) && (
                    <img
                      src={resolveOptimizedHeroUrl(img.url, i)}
                      alt={i === 0 ? 'Glitz & Glamour Studio — Nail, Hair & Bridal Salon in San Marcos, CA' : ''}
                      decoding={i === 0 ? 'sync' : 'async'}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      fetchPriority={i === 0 ? 'high' : 'auto'}
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center' }}
                    />
                  )}
                </div>
              ))}
              <div className="hero-slider-vignette" />

              {sliderImages.length > 1 && (
                <div className="hero-slider-controls">
                  <div className="hero-slider-dots">
                    {sliderImages.map((img, idx) => (
                      <button
                        key={`dot-${img.id}`}
                        type="button"
                        tabIndex={-1}
                        className={`hero-slider-dot ${idx === sliderIdx ? 'is-active' : ''}`}
                        onClick={() => setSliderIdx(idx)}
                      />
                    ))}
                  </div>
                  <div className="hero-slider-arrows">
                    <button
                      type="button"
                      tabIndex={-1}
                      className="hero-slider-arrow"
                      onClick={() => setSliderIdx(prev => (prev - 1 + sliderImages.length) % sliderImages.length)}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      className="hero-slider-arrow"
                      onClick={() => setSliderIdx(prev => (prev + 1) % sliderImages.length)}
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="hero-big-star" aria-hidden="true">
          <svg width="260" height="260" viewBox="0 0 100 100" fill="currentColor" style={{ width: '1em', height: '1em', display: 'block' }}>
            <path d="M50 0C54 36 64 46 100 50C64 54 54 64 50 100C46 64 36 54 0 50C36 46 46 36 50 0Z" />
          </svg>
        </div>
      </section>

      {/* ============ 3. SLANTED MARQUEE TICKER (DECORATIVE) ============ */}
      <div className="ticker-bar" aria-hidden="true">
        <div className="ticker-track">
          <span>NAIL SALON &bull; HAIR COLOR &bull; BRIDAL STUDIO &bull; SAN MARCOS &amp; VISTA, CA &bull;</span>
          <span>NAIL SALON &bull; HAIR COLOR &bull; BRIDAL STUDIO &bull; SAN MARCOS &amp; VISTA, CA &bull;</span>
          <span>NAIL SALON &bull; HAIR COLOR &bull; BRIDAL STUDIO &bull; SAN MARCOS &amp; VISTA, CA &bull;</span>
          <span>NAIL SALON &bull; HAIR COLOR &bull; BRIDAL STUDIO &bull; SAN MARCOS &amp; VISTA, CA &bull;</span>
        </div>
      </div>

      {/* ============ 4. STUDIO ABOUT / OVERVIEW (LUXURY BENTO EDITORIAL) ============ */}
      <section className="section-shell intro-editorial">
        <div className="section-wrap">
          <div className="intro-header">
            <p className="eyebrow-pill">
              Welcome to Glitz &amp; Glamour
            </p>
            <h2 className="section-h2">
              San Diego&apos;s Boutique Destination for Nails, Hair &amp; Skin
            </h2>
          </div>

          <div className="intro-bento-grid" ref={introGridRef}>
            {/* Card 01: Wide Horizontal Split (Photo Left + Copy Right) */}
            <article className="intro-photo-card card-span-7">
              <div className="intro-card-media">
                <img
                  src="/hero-slider/slide-7-sm.webp"
                  alt="Boutique nail, hair and beauty studio interior at Glitz & Glamour Studio in San Marcos, CA"
                  loading="lazy"
                  decoding="async"
                  className="intro-card-img"
                />
                <div className="intro-card-media-fade" />
                <span className="intro-card-num" aria-hidden="true">01</span>
              </div>
              <div className="intro-card-body">
                <p className="intro-p rvl">
                  Welcome to <strong>Glitz &amp; Glamour Studio</strong>, North County San Diego&apos;s premier boutique salon specializing in luxury nails, precision hair coloring, tailored haircuts, gentle waxing, and therapeutic facials. Located at <strong>935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078</strong> and proudly serving guests across San Marcos, Vista, Oceanside, Carlsbad, Escondido, and greater San Diego County. Our private studio is led by master stylist and esthetician Jojany, better known as Jojo.
                </p>
              </div>
            </article>

            {/* Card 02: Vertical Portrait Photo Header + Copy */}
            <article className="intro-photo-card card-span-5">
              <div className="intro-card-media">
                <img
                  src="/hero-slider/slide-4-sm.webp"
                  alt="Custom balayage and hair color artistry by Jojo in San Marcos, CA"
                  loading="lazy"
                  decoding="async"
                  className="intro-card-img"
                />
                <div className="intro-card-media-fade" />
                <span className="intro-card-num" aria-hidden="true">02</span>
              </div>
              <div className="intro-card-body">
                <p className="intro-p rvl">
                  If you are searching for exceptional <strong>San Diego hair</strong> or exploring top-rated <strong>hair salons in San Marcos, CA</strong>, Glitz &amp; Glamour Studio provides an elevated alternative to crowded, rushed franchise salons. We believe beauty services should never feel like an assembly line. When you sit in our chair, you receive dedicated one-on-one attention, thoughtful consultations, and custom-blended formulations tailored precisely to your facial symmetry, hair porosity, and daily lifestyle.
                </p>
              </div>
            </article>

            {/* Card 03: Vertical Portrait Photo Header + Copy */}
            <article className="intro-photo-card card-span-5">
              <div className="intro-card-media">
                <img
                  src="/hero-slider/slide-5-sm.webp"
                  alt="Sculpted Gel-X, acrylic nail art and structured gel manicure in San Marcos, CA"
                  loading="lazy"
                  decoding="async"
                  className="intro-card-img"
                />
                <div className="intro-card-media-fade" />
                <span className="intro-card-num" aria-hidden="true">03</span>
              </div>
              <div className="intro-card-body">
                <p className="intro-p rvl">
                  Our specialty menu includes sculpted full sets of <strong>acrylic nails</strong>, lightweight <strong>Gel-X extensions</strong>, Russian-style cuticle manicures, and indulgent jelly detox pedicures. On the hair side, we are renowned for seamless hand-painted <strong>balayage</strong>, brilliant dimensional highlights, radiant single-process color, and precision women&apos;s and kids&apos; haircuts that grow out gracefully. For complete skincare and wellness, our menu extends to professional pore-clearing facials, anti-aging enzyme resurfacing, and hygienic, gentle Brazilian waxing.
                </p>
              </div>
            </article>

            {/* Card 04: Wide Horizontal Split Reversed (Copy Left + Photo Right) */}
            <article className="intro-photo-card card-span-7 card-reverse">
              <div className="intro-card-body">
                <p className="intro-p rvl">
                  What sets our <strong>nail salon San Marcos, CA</strong> and <strong>hair salon San Marcos, CA</strong> apart is our uncompromising standard for health, safety, and transparent pricing. We use only premium, non-damaging products, maintain hospital-grade sanitation protocols, and communicate all service options upfront before we begin. Experience why clients across San Marcos, Vista, and North County award us 5-star reviews — reserve your appointment online with Glitz &amp; Glamour Studio today.
                </p>
              </div>
              <div className="intro-card-media">
                <img
                  src="/hero-slider/slide-2-sm.webp"
                  alt="5-star private beauty salon care in San Marcos, CA"
                  loading="lazy"
                  decoding="async"
                  className="intro-card-img"
                />
                <div className="intro-card-media-fade" />
                <span className="intro-card-num" aria-hidden="true">04</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ============ 5. REVIEWS (TWO-COLUMN SPLIT + LUXURY STAGE) ============ */}
      <section className="section-shell reviews-section" id="reviews">
        <div className="section-wrap reviews-split">
          {/* Left Column: Eyebrow, H2, Sculpted 5.0 Score Panel */}
          <div className="reviews-left-col">
            <div>
              <p className="eyebrow-pill">
                {t('home.testimonialsLabel')}
              </p>
              <h2 className="section-h2">
                {t('home.testimonialsHeading')}
              </h2>
            </div>

            <div className="reviews-score-panel">
              <div className="reviews-score-bg-photo" aria-hidden="true">
                <img
                  src="/hero-slider/slide-3-sm.webp"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div className="reviews-giant-score">5.0</div>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }} aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={24} fill="#ffb800" color="#ffb800" />
                ))}
              </div>
              <div className="reviews-verified-pill">
                <span style={{ fontWeight: 800, color: '#ffb800', fontSize: '15px' }}>5.0</span>
                <span style={{ color: '#e8e0e5', fontSize: '14px', fontWeight: 600 }}>
                  {t('home.ratingSuffix', { count: reviewStats.totalCount })}
                </span>
              </div>
              <div style={{ marginTop: '10px', fontFamily: 'Poppins, sans-serif', fontSize: '12px', color: '#dfd2d9', fontWeight: 600, letterSpacing: '0.2px' }}>
                {reviewStats.setmoreTotalCount}+ on Setmore · {reviewStats.googleTotalCount}+ on Google
              </div>
            </div>
          </div>

          {/* Right Column: Spotlight Review Card + Contained Marquee + CTAs */}
          <div className="reviews-note-stage">
            <div
              className={`tc-card ${reviewAnim === 'out' ? 'anim-out' : 'anim-in'} ${reviewExpanded ? 'is-expanded' : ''}`}
              onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const diff = touchStartX.current - e.changedTouches[0].clientX;
                if (Math.abs(diff) > 40) {
                  goToReview(diff > 0 ? reviewIdx + 1 : reviewIdx - 1);
                  startReviewTimer();
                }
                touchStartX.current = null;
              }}
            >
              {/* Dynamic Source badge (defaults to Setmore verified badge) */}
              {reviewsList[reviewIdx].source === 'google' ? (
                <div className="tc-google-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  <span>from <b>Google</b></span>
                </div>
              ) : (
                <div className="tc-setmore-badge">
                  <svg width="12" height="12" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="40" height="40" rx="8" fill="#0060FF" />
                    <path d="M20 8C13.37 8 8 13.37 8 20C8 26.63 13.37 32 20 32C26.63 32 32 26.63 32 20C32 13.37 26.63 8 20 8ZM24.5 22.5C24.5 23.88 23.38 25 22 25H14V23H22C22.28 23 22.5 22.78 22.5 22.5V19.5C22.5 19.22 22.28 19 22 19H18C16.62 19 15.5 17.88 15.5 16.5V15.5C15.5 14.12 16.62 13 18 13H26V15H18C17.72 15 17.5 15.22 17.5 15.5V16.5C17.5 16.78 17.72 17 18 17H22C23.38 17 24.5 18.12 24.5 19.5V22.5Z" fill="white" />
                  </svg>
                  <span>from <b>Setmore</b></span>
                </div>
              )}

              {/* Big quote mark */}
              <span className="tc-quote-mark" aria-hidden="true">&ldquo;</span>

              {/* Review text + Full review expand toggle */}
              <div className="tc-text-wrap">
                <p className={`tc-text ${reviewExpanded ? '' : 'is-clamped'}`}>
                  {reviewsList[reviewIdx].text}
                </p>
                {reviewsList[reviewIdx].text.length > 150 && (
                  <button
                    type="button"
                    className="tc-expand-btn"
                    aria-expanded={reviewExpanded}
                    onClick={() => {
                      const nextExpanded = !reviewExpanded;
                      setReviewExpanded(nextExpanded);
                      if (nextExpanded) {
                        if (reviewTimerRef.current) clearInterval(reviewTimerRef.current);
                      } else {
                        startReviewTimer();
                      }
                    }}
                  >
                    <span>{reviewExpanded ? 'Show less' : 'Full review'}</span>
                    <ChevronRight
                      size={13}
                      style={{
                        transform: reviewExpanded ? 'rotate(-90deg)' : 'rotate(90deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  </button>
                )}
              </div>

              {/* Author + Prev/Next */}
              <div className="tc-author">
                <div className="tc-author-left">
                  <div className="tc-avatar">
                    {reviewsList[reviewIdx].initial}
                  </div>
                  <div>
                    <div className="tc-name">{reviewsList[reviewIdx].name}</div>
                    <div className="tc-meta">
                      <div className="tc-stars">
                        {Array.from({ length: reviewsList[reviewIdx].rating || 5 }).map((_, j) => (
                          <Star key={j} size={12} fill="#ffb800" color="#ffb800" />
                        ))}
                      </div>
                      <span className="tc-date">· {reviewsList[reviewIdx].date}</span>
                    </div>
                  </div>
                </div>

                <div className="tc-controls">
                  <span className="tc-counter" aria-hidden="true">
                    {String(reviewIdx + 1).padStart(2, '0')} / {String(reviewsList.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className="tc-nav-btn"
                    aria-label="Previous review"
                    onClick={() => { goToReview(reviewIdx - 1); startReviewTimer(); }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="tc-nav-btn"
                    aria-label="Next review"
                    onClick={() => { goToReview(reviewIdx + 1); startReviewTimer(); }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Horizontal marquee of additional review sticker notes (aria-hidden decoration to avoid duplicating DOM screen-reader text) */}
            {reviewsList.length > 1 && (
              <div className="reviews-marquee-wrap" aria-hidden="true">
                <div
                  className="reviews-marquee-track"
                  style={{ animationDuration: `${Math.max(90, Math.min(reviewsList.length, 8) * 9)}s` }}
                >
                  {[...reviewsList.slice(0, 8), ...reviewsList.slice(0, 8)].map((rev, idx) => {
                    const realIdx = idx % Math.min(reviewsList.length, 8);
                    return (
                      <button
                        key={`${rev.name}-${idx}`}
                        type="button"
                        tabIndex={-1}
                        className={`mini-note-card ${realIdx === reviewIdx ? 'is-current' : ''}`}
                        onClick={() => { goToReview(realIdx); startReviewTimer(); }}
                      >
                        <p style={{ fontFamily: 'Poppins, sans-serif', fontSize: '12px', color: '#e5e5e5', lineHeight: 1.45, marginBottom: '8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          &ldquo;{rev.text}&rdquo;
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontFamily: 'Poppins, sans-serif' }}>
                          <strong style={{ color: '#fff' }}>{rev.name}</strong>
                          <span style={{ color: '#ffb800', letterSpacing: '1px', fontWeight: 800 }}>5.0 / 5</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Centered CTA buttons below both columns */}
        <div className="section-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', marginTop: '36px', flexWrap: 'wrap' }}>
          <a href="/reviews" className="pop-btn-outline">
            {t('common.viewAllReviews')} <ChevronRight size={15} />
          </a>
          <a href="/reviews" className="pop-btn-primary">
            <Star size={15} strokeWidth={2} fill="currentColor" /> {t('common.leaveReview')}
          </a>
        </div>
      </section>

      {/* ============ 6. PREMIUM BEAUTY SERVICES (ALL 28 SERVICES IN SEO SLIDER) ============ */}
      <section className="section-shell" id="services">
        <div className="section-wrap">
          <div className="services-top-bar">
            <div>
              <p className="eyebrow-pill">
                {t('home.whatWeDoLabel')}
              </p>
              <h2 className="section-h2">
                {t('home.servicesHeading')}
              </h2>
              <p style={{ fontFamily: 'Poppins, sans-serif', color: '#cccccc', fontSize: 'clamp(15px, 1.8vw, 18px)', maxWidth: '38em', lineHeight: 1.6 }}>
                {t('home.servicesSubtext')}
              </p>
            </div>
          </div>

          {/* Explore Our 5 Studio Specialties Hub Bar */}
          <nav className="home-hubs-bar" aria-label="Studio specialties">
            <p className="home-hubs-label">Explore Our 5 Studio Specialties</p>
            <div className="home-hubs-list">
              <Link href="/services/nails" className="home-hub-pill">Nail Salon &amp; Gel-X</Link>
              <Link href="/services/pedicures" className="home-hub-pill">Detox Spa Pedicures</Link>
              <Link href="/services/hair" className="home-hub-pill">Hair Color &amp; Haircuts</Link>
              <Link href="/services/waxing" className="home-hub-pill">Brazilian &amp; Brow Waxing</Link>
              <Link href="/services/facials" className="home-hub-pill">Custom Facials &amp; Skin Care</Link>
            </div>
          </nav>

          {/* Interactive Category Filter Pills + Prev/Next Carousel Controls */}
          <div className="services-filter-bar" aria-label="Filter services by category">
            <div className="services-cat-pills">
              {SERVICE_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  className={`services-cat-pill ${activeServiceCat === cat.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveServiceCat(cat.id);
                    if (servicesScrollerRef.current) {
                      servicesScrollerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                    }
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="services-nav-arrows">
              <button
                type="button"
                className="tc-nav-btn"
                aria-label="Scroll services left"
                onClick={() => scrollServicesBy(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="tc-nav-btn"
                aria-label="Scroll services right"
                onClick={() => scrollServicesBy(1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Full-bleed horizontal scroll-snap row of featured signature service poster cards */}
        <div className="services-scroller" ref={servicesScrollerRef}>
          {(activeServiceCat === 'all'
            ? featuredServices.filter(s => SIGNATURE_SLIDER_IDS.has(s.id))
            : featuredServices.filter(s => s.category === activeServiceCat)
          ).map((service, i) => (
              <article
                key={service.id || i}
                className="poster-card"
                data-category={service.category || 'all'}
              >
                <img
                  src={service.image}
                  alt={`${service.name} in San Marcos, CA`}
                  loading="lazy"
                  decoding="async"
                  className="poster-card-img"
                />
                <div className="poster-card-overlay" />

                <div className="poster-card-top" aria-hidden="true">
                  <span className="poster-cat-badge">{service.categoryLabel || 'Salon Service'}</span>
                  <span className="poster-price-pill">{service.price}</span>
                </div>

                <div className="poster-card-content">
                  <p className="poster-title">{service.name}</p>
                  <span className="poster-price">{service.price}</span>
                  <div className="poster-actions">
                    <Link
                      href={service.id ? `/services/${service.id}` : service.href}
                      className="poster-btn-details"
                    >
                      {t('common.details')}
                    </Link>
                    <button
                      type="button"
                      onClick={() => router.push(service.bookId || service.id ? `/book?service=${service.bookId || service.id}` : '/book')}
                      aria-label={`Book ${service.name}`}
                      className="poster-btn-book"
                    >
                      {t('common.book')}
                    </button>
                  </div>
                </div>
              </article>
            ))}
        </div>

        <div className="section-wrap" style={{ textAlign: 'center', marginTop: '12px', display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/services" className="pop-btn-outline">{t('common.browseAllServices')}</Link>
          <Link href="/book" className="pop-btn-primary">{t('common.bookAppointment')} <ChevronRight size={15} /></Link>
        </div>
      </section>

      {/* ============ 7 & 8. COMPLETE SALON MENU (ACCORDIONS) + EVENT PACKAGES & AREAS (LUXURY DIRECTORY) ============ */}
      <section className="menu-dark-panel" id="menu">
        <div className="section-wrap">
          <div className="menu-header-block">
            <p className="menu-eyebrow">
              <MapPin size={14} color="#ff2d87" strokeWidth={2.5} aria-hidden="true" />
              Full Service Directory · 935 W San Marcos Blvd, Suite 101
            </p>
            <h2 className="section-h2">
              Complete Salon Menu &amp; Starting Prices (San Marcos &amp; Vista, CA)
            </h2>
            <p style={{ fontFamily: 'Poppins, sans-serif', color: '#cccccc', fontSize: 'clamp(15px, 1.8vw, 18px)', maxWidth: '42em', margin: 0, lineHeight: 1.6 }}>
              Explore all 28 salon treatments and custom bridal &amp; special event packages available at our San Marcos flagship studio (just minutes from Vista, CA). Select any service for full details, FAQs, and instant online booking.
            </p>
          </div>

          <div className="menu-accordions-stack">
            {/* Accordion 1: Nails & Pedicures (Open by default) */}
            <details className="menu-accordion" open>
              <summary className="menu-summary">
                <div className="menu-summary-left">
                  <span className="menu-cat-num" aria-hidden="true">01</span>
                  <h3>Nails &amp; Pedicures</h3>
                  <span className="menu-cat-count" aria-hidden="true">10 Services</span>
                </div>
                <span className="menu-summary-plus" aria-hidden="true">+</span>
              </summary>
              <div className="menu-hub-banner">
                <Link href="/services/nails">Explore Nail Salon Hub &rarr;</Link>
                <Link href="/services/pedicures">Spa Pedicures Hub &rarr;</Link>
              </div>
              <ul className="menu-list">
                {[
                  { slug: 'acrylic-set', name: 'Acrylic Full Set', price: 'From $65' },
                  { slug: 'gelx', name: 'Gel-X Nail Extensions', price: 'From $60' },
                  { slug: 'fill', name: 'Acrylic Nail Fill', price: 'From $35' },
                  { slug: 'rebalance', name: 'Acrylic Nail Rebalance', price: 'From $55' },
                  { slug: 'manicure', name: 'Classic & Gel Manicure', price: 'From $40' },
                  { slug: 'soak-off-my-work', name: 'Safe Nail Soak-Off (My Work)', price: 'From $30' },
                  { slug: 'foreign-soak-off', name: 'Foreign Nail Soak-Off', price: 'From $50' },
                  { slug: 'classic-foot-soak-detox', name: 'Classic Foot Soak Detox Pedicure', price: 'From $65' },
                  { slug: 'jelly-hydrating-foot-detox', name: 'Jelly Hydrating Foot Detox Pedicure', price: 'From $75' },
                  { slug: 'acrylic-toes', name: 'Full Set Acrylic Toes', price: 'From $45' },
                ].map(item => {
                  const liveSvc = featuredServices.find(s => s.id === item.slug);
                  return (
                    <li key={item.slug}>
                      <div className="menu-row-link">
                        <span className="menu-row-left">
                          <span className="menu-row-name">{item.name}</span>
                        </span>
                        <span className="menu-row-right">
                          <span className="menu-row-price">{liveSvc?.price || item.price}</span>
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </details>

            {/* Accordion 2: Haircuts & Color */}
            <details className="menu-accordion">
              <summary className="menu-summary">
                <div className="menu-summary-left">
                  <span className="menu-cat-num" aria-hidden="true">02</span>
                  <h3>Haircuts &amp; Color</h3>
                  <span className="menu-cat-count" aria-hidden="true">9 Services</span>
                </div>
                <span className="menu-summary-plus" aria-hidden="true">+</span>
              </summary>
              <div className="menu-hub-banner">
                <Link href="/services/hair">Explore Hair Salon Hub &rarr;</Link>
              </div>
              <ul className="menu-list">
                {[
                  { slug: 'balayage', name: 'Custom Lived-In Balayage', price: 'From $380' },
                  { slug: 'highlights', name: 'Dimensional Foil Highlights', price: 'From $380' },
                  { slug: 'solid-one-tone', name: 'Solid One-Tone Hair Color', price: 'From $120' },
                  { slug: 'gloss', name: 'Hair Gloss & Toner Refresh', price: 'From $65' },
                  { slug: 'vivids', name: 'Vivid & Fashion Hair Color', price: 'From $380' },
                  { slug: 'creative-color', name: 'Creative Color & Color Melt', price: 'From $150' },
                  { slug: 'womens-haircut', name: "Women's Haircut & Blowout", price: 'From $65' },
                  { slug: 'kids-haircut-girls', name: 'Kids Haircut (Girls)', price: 'From $35' },
                  { slug: 'kids-haircut-boys', name: 'Kids Haircut (Boys)', price: 'From $35' },
                ].map(item => {
                  const liveSvc = featuredServices.find(s => s.id === item.slug);
                  return (
                    <li key={item.slug}>
                      <div className="menu-row-link">
                        <span className="menu-row-left">
                          <span className="menu-row-name">{item.name}</span>
                        </span>
                        <span className="menu-row-right">
                          <span className="menu-row-price">{liveSvc?.price || item.price}</span>
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </details>

            {/* Accordion 3: Facials, Waxing & Lashes */}
            <details className="menu-accordion">
              <summary className="menu-summary">
                <div className="menu-summary-left">
                  <span className="menu-cat-num" aria-hidden="true">03</span>
                  <h3>Facials, Waxing &amp; Lashes</h3>
                  <span className="menu-cat-count" aria-hidden="true">9 Services</span>
                </div>
                <span className="menu-summary-plus" aria-hidden="true">+</span>
              </summary>
              <div className="menu-hub-banner">
                <Link href="/services/facials">Explore Facials Hub &rarr;</Link>
                <Link href="/services/waxing">Waxing Studio Hub &rarr;</Link>
              </div>
              <ul className="menu-list">
                {[
                  { slug: 'mini-facial', name: 'Express Mini Facial (30 Min)', price: 'From $30' },
                  { slug: 'basic-facial', name: 'Custom Nourishing Facial', price: 'From $75' },
                  { slug: 'deep-cleansing-extraction-facial', name: 'Deep Cleansing + Extraction Facial', price: 'From $85' },
                  { slug: 'anti-aging-and-enzyme-facial', name: 'Anti-Aging & Enzyme Facial', price: 'From $100' },
                  { slug: 'eyebrow-wax', name: 'Eyebrow Wax & Arch Shaping', price: 'From $12' },
                  { slug: 'underarm', name: 'Underarm Wax', price: 'From $20' },
                  { slug: 'sideburns', name: 'Sideburns Wax', price: 'From $15' },
                  { slug: 'upper-lip', name: 'Upper Lip Wax', price: 'From $10' },
                  { slug: 'waxing-services', name: 'Waxing Services', price: 'From $60' },
                ].map(item => {
                  const liveSvc = featuredServices.find(s => s.id === item.slug);
                  return (
                    <li key={item.slug}>
                      <div className="menu-row-link">
                        <span className="menu-row-left">
                          <span className="menu-row-name">{item.name}</span>
                        </span>
                        <span className="menu-row-right">
                          <span className="menu-row-price">{liveSvc?.price || item.price}</span>
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </details>
          </div>

          {/* 8. Special Events & Bridal Packages + North County Service Areas */}
          <div className="menu-two-col">
            <div className="menu-subcol">
              <h3>Bridal &amp; Special Event Hair &amp; Makeup</h3>
              <div className="sticker-chip-group">
                {[
                  { href: '/special-events/weddings-bridal', name: 'Weddings & Bridal HMUA' },
                  { href: '/special-events/quinceaneras', name: 'Quinceañeras' },
                  { href: '/special-events/marine-ball', name: 'Marine Ball Hair & Makeup' },
                  { href: '/special-events', name: 'All Event Packages' },
                ].map(ev => (
                  <Link
                    key={ev.href}
                    href={ev.href}
                    className="sticker-chip"
                  >
                    {ev.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="menu-subcol">
              <h3>Serving San Marcos, Vista &amp; North County</h3>
              <p style={{ fontFamily: 'Poppins, sans-serif', color: '#cccccc', fontSize: '15px', lineHeight: 1.6, marginBottom: '12px' }}>
                Visit our flagship studio at 935 W San Marcos Blvd, Suite 101, or explore our local neighborhood beauty guides across North County San Diego:
              </p>
              <div className="sticker-chip-group">
                {[
                  { href: '/service-areas/vista-ca', label: 'Vista, CA' },
                  { href: '/service-areas/escondido-ca', label: 'Escondido, CA' },
                  { href: '/service-areas/carlsbad-ca', label: 'Carlsbad, CA' },
                  { href: '/service-areas', label: 'All Service Areas' },
                ].map(loc => (
                  <Link
                    key={loc.href}
                    href={loc.href}
                    className="sticker-chip"
                  >
                    {loc.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Hairline Divider */}
      <div className="editorial-section-divider" aria-hidden="true" style={{ marginTop: 'clamp(44px, 5vw, 64px)' }}>
        <span className="editorial-divider-line" />
        <span className="editorial-divider-dot" />
        <span className="editorial-divider-line is-right" />
      </div>

      {/* ============ 9. LOYALTY CARD (2-COLUMN VIP CLUB SHOWCASE + REAL HELLO KITTY STAMPS) ============ */}
      <section className="section-shell loyalty-showcase-shell">
        <div className="section-wrap">
          <div className="loyalty-split">
            {/* Left Column: VIP Club Pitch, 3 Tangible Perks & Primary CTA */}
            <div className="loyalty-pitch-col">
              <span className="eyebrow-pill">
                <img src="/new_bowdesign.svg" alt="Bow" width={18} height={18} loading="lazy" decoding="async" style={{ objectFit: 'contain' }} />
                {t('home.loyaltyLabel')}
              </span>
              <h2 className="section-h2" style={{ marginBottom: '12px' }}>
                {t('home.loyaltyHeading')}
              </h2>
              <p style={{ fontFamily: 'Poppins, sans-serif', color: '#dcd0d6', fontSize: 'clamp(15px, 1.6vw, 17.5px)', maxWidth: '480px', margin: 0, lineHeight: 1.65 }}>
                {t('home.loyaltySubtext')}
              </p>

              {/* 3 Tangible Program Pillars (visual showcase, aria-hidden so SEO copy stays untouched) */}
              <div className="loyalty-perks-stack" aria-hidden="true">
                <div className="loyalty-perk-card">
                  <div className="loyalty-perk-icon">
                    <Sparkles size={20} color="#ff85bc" strokeWidth={2.2} />
                  </div>
                  <div>
                    <p className="loyalty-perk-title">
                      10 Hello Kitty Stamps = Free Nail Set
                      <span className="loyalty-perk-tag">Automatic Stamp</span>
                    </p>
                    <p className="loyalty-perk-desc">
                      Stamps are issued automatically to your account as soon as your booking is marked complete. Collect 10 stamps to unlock a complimentary full nail set.
                    </p>
                  </div>
                </div>

                <div className="loyalty-perk-card">
                  <div className="loyalty-perk-icon is-gold">
                    <Gift size={20} color="#FFD700" strokeWidth={2.2} />
                  </div>
                  <div>
                    <p className="loyalty-perk-title">
                      Birthday Spin-the-Wheel on Us
                      <span className="loyalty-perk-tag is-gold">Annual Gift</span>
                    </p>
                    <p className="loyalty-perk-desc">
                      Add your birthday to your member profile and unlock a free spin at our studio prize wheel on your special day.
                    </p>
                  </div>
                </div>

                <div className="loyalty-perk-card">
                  <div className="loyalty-perk-icon">
                    <Smartphone size={20} color="#ff85bc" strokeWidth={2.2} />
                  </div>
                  <div>
                    <p className="loyalty-perk-title">
                      Apple Wallet, Google Wallet &amp; Gold Tier
                      <span className="loyalty-perk-tag">2-Tier VIP</span>
                    </p>
                    <p className="loyalty-perk-desc">
                      Save your live stamp card to your phone&apos;s lock screen and refer friends to unlock the 24k Gold Glam Insider card.
                    </p>
                  </div>
                </div>
              </div>

              {/* CTA + Wallet Pass Badge */}
              <div className="loyalty-cta-row">
                <a href="/card" className="pop-btn-primary">
                  <img src="/new_bowdesign.svg" alt="Bow" width={20} height={20} loading="lazy" decoding="async" style={{ objectFit: 'contain' }} />{' '}
                  {session ? t('common.viewOurCard') : 'Explore VIP Loyalty Card'} <ChevronRight size={15} />
                </a>

                <div className="loyalty-wallet-badge" aria-hidden="true">
                  <Wallet size={14} color="#FF2D78" strokeWidth={2.2} />
                  <span>Works with <strong>Apple Wallet</strong> &amp; <strong>Google Wallet</strong></span>
                </div>
              </div>
            </div>

            {/* Right Column: Layered 2-Card Interactive VIP Pass Stage */}
            <div
              className="loyalty-perspective"
              onPointerMove={handleCardPointerMove}
              onPointerLeave={handleCardPointerLeave}
            >
              <div className="loyalty-ambient-glow" aria-hidden="true" />

              {/* Peeking 24k Gold Glam Insider Card behind the main card */}
              <div className="loyalty-insider-peek" aria-hidden="true">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img
                    src="/new_bowdesign.svg"
                    alt=""
                    width={18}
                    height={18}
                    loading="lazy"
                    decoding="async"
                    style={{ objectFit: 'contain', filter: 'sepia(1) saturate(2) hue-rotate(8deg) brightness(1.25)' }}
                  />
                  <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '10px', fontWeight: 800, letterSpacing: '1.8px', textTransform: 'uppercase', color: '#FFD700' }}>
                    Glam Insider · Gold Referral Card
                  </span>
                </div>
                <span style={{
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: '9.5px',
                  fontWeight: 800,
                  color: '#161108',
                  background: 'linear-gradient(135deg, #FFD700, #D4AF37)',
                  padding: '2px 9px',
                  borderRadius: '999px',
                  letterSpacing: '0.5px',
                }}>
                  TIER 2 VIP
                </span>
              </div>

              {/* Front Interactive Glam Member Card */}
              <div
                ref={loyaltyCardRef}
                className={`loyalty-card-physical ${loyaltyInView ? 'go' : ''} ${isRewardReady ? 'is-gold-ready' : ''}`}
              >
                {/* Top shimmer line & diagonal sweep */}
                <div className="loyalty-top-glow-line" aria-hidden="true" />
                <div className="loyalty-shimmer-sweep" aria-hidden="true" />

                {/* Subtle sparkle dots */}
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      pointerEvents: 'none',
                      left: `${10 + (i % 5) * 20}%`,
                      top: `${16 + Math.floor(i / 5) * 58}%`,
                      width: '2.5px',
                      height: '2.5px',
                      borderRadius: '50%',
                      background: i % 2 === 0 ? 'rgba(255, 45, 120, 0.42)' : 'rgba(255, 255, 255, 0.08)',
                    }}
                  />
                ))}

                {/* Real Hello Kitty watermark in bottom-right corner */}
                <img
                  src="/hellokitty-new.svg"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="loyalty-hk-watermark"
                />

                {/* Card header: double bows + glowing avatar + title + double bows (matching MVP /card) */}
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center', minWidth: '28px' }}>
                    <img src="/new_bowdesign.svg" alt="Bow" width={28} height={28} loading="lazy" decoding="async" style={{ display: 'inline-block', userSelect: 'none', objectFit: 'contain' }} />
                    <img src="/new_bowdesign.svg" alt="" aria-hidden="true" width={18} height={18} loading="lazy" decoding="async" style={{ display: 'inline-block', userSelect: 'none', objectFit: 'contain' }} />
                  </div>

                  <div style={{ textAlign: 'center', flex: 1 }}>
                    <p style={{ fontFamily: 'Poppins, sans-serif', color: '#FF2D78', fontSize: '10px', fontWeight: 800, letterSpacing: '2.2px', textTransform: 'uppercase', marginBottom: '3px' }}>
                      Glitz &amp; Glamour Studio
                    </p>
                    <p style={{ fontFamily: 'Poppins, sans-serif', color: '#ffffff', fontSize: '18px', fontWeight: 800, letterSpacing: '-0.01em', margin: 0 }}>
                      {session ? `${session.user?.name?.split(' ')[0] ? t('home.welcomeBack', { name: session.user?.name?.split(' ')[0] || '' }) : t('home.loyaltyLabel')}` : t('home.loyaltyLabel')}
                    </p>
                    <span
                      aria-hidden="true"
                      style={{
                        display: 'inline-block',
                        fontFamily: 'Poppins, sans-serif',
                        fontSize: '9.5px',
                        fontWeight: 800,
                        color: isInsider ? '#FFD700' : '#ff85bc',
                        letterSpacing: '1.6px',
                        textTransform: 'uppercase',
                        marginTop: '2px',
                      }}
                    >
                      {session?.user
                        ? (isInsider ? 'Glam Insider · Active VIP Pass' : 'Glam Member · Active VIP Pass')
                        : 'Glam Member · Interactive Preview'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center', minWidth: '28px' }}>
                    <img src="/new_bowdesign.svg" alt="Bow" width={28} height={28} loading="lazy" decoding="async" style={{ display: 'inline-block', userSelect: 'none', objectFit: 'contain' }} />
                    <img src="/new_bowdesign.svg" alt="" aria-hidden="true" width={18} height={18} loading="lazy" decoding="async" style={{ display: 'inline-block', userSelect: 'none', objectFit: 'contain' }} />
                  </div>
                </div>

                {/* Subtle pink divider */}
                <div aria-hidden="true" style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,45,120,0.28), transparent)', marginBottom: '12px' }} />

                {/* Big Stamp Counter Row (matching loyaltydesktop.png + Interactive Tap Hint) */}
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px', marginBottom: '6px' }}>
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ fontFamily: 'Poppins, sans-serif', color: '#a896a0', fontSize: '10px', fontWeight: 700, letterSpacing: '1.4px', textTransform: 'uppercase', margin: 0 }}>
                      {loyaltyCount} / {STAMP_TOTAL} {t('home.stampProgress', { count: loyaltyCount, total: STAMP_TOTAL }).replace(`${loyaltyCount} / ${STAMP_TOTAL} `, '')}
                    </p>
                    <span aria-hidden="true" style={{ fontFamily: 'Poppins, sans-serif', fontSize: '11px', color: '#ff85bc', fontWeight: 600 }}>
                      {session?.user && !userToggledPreview ? 'Your live stamp balance · Tap to preview' : 'Tap any circle below to test stamps'}
                    </span>
                  </div>
                  <div aria-hidden="true" style={{ display: 'flex', alignItems: 'baseline', gap: '3px' }}>
                    <span style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 900, fontSize: '32px', color: isRewardReady ? '#FFD700' : '#FF2D78', lineHeight: 1 }}>
                      {visualStampCount}
                    </span>
                    <span style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: '16px', color: '#9e8f97' }}>
                      / {STAMP_TOTAL}
                    </span>
                  </div>
                </div>

                {/* 10 Interactive Stamp Circles (5x2 grid with real /hellokitty-new.svg stamps) */}
                <div className="loyalty-stamps-grid">
                  {Array.from({ length: STAMP_TOTAL }).map((_, i) => {
                    const filled = i < visualStampCount;
                    const isLast = i === STAMP_TOTAL - 1;
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Preview ${i + 1} stamps`}
                        onClick={() => {
                          setUserToggledPreview(true);
                          setPreviewStamps(i + 1 === visualStampCount && i >= 1 ? i : i + 1);
                        }}
                        className={`stamp-slot ${filled ? 'is-earned' : ''} ${isLast ? 'is-reward' : ''}`}
                      >
                        <div
                          className={`stamp-circle ${filled ? `is-filled ${isLast ? 'is-last-earned' : ''}` : isLast ? 'is-last-slot' : 'is-dashed'}`}
                          style={{ ['--i' as string]: i }}
                        >
                          {filled ? (
                            <img
                              src="/hellokitty-new.svg"
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              decoding="async"
                              width={32}
                              height={32}
                              style={{ display: 'block', objectFit: 'contain', filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.35))' }}
                            />
                          ) : (
                            <span style={{ fontSize: isLast ? '14px' : '13px', opacity: isLast ? 0.9 : 0.45, fontWeight: 800 }}>&bull;</span>
                          )}
                        </div>
                        <span className="stamp-num-label" aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
                          {isLast ? <Gift size={11} color="#FFD700" strokeWidth={2.5} /> : i + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Progress bar that fills dynamically as stamps are clicked */}
                <div style={{ position: 'relative', zIndex: 2, height: '7px', background: 'rgba(255, 255, 255, 0.07)', borderRadius: '999px', overflow: 'hidden', marginBottom: '10px' }}>
                  <div style={{
                    height: '100%',
                    width: loyaltyInView ? `${Math.min((visualStampCount / STAMP_TOTAL) * 100, 100)}%` : '0%',
                    background: isRewardReady
                      ? 'linear-gradient(90deg, #FFD700, #FFA500)'
                      : 'linear-gradient(90deg, #FF2D78, #FF6BA8)',
                    borderRadius: '999px',
                    transition: 'width 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    boxShadow: isRewardReady ? '0 0 10px rgba(255,215,0,0.65)' : '0 0 8px rgba(255,45,120,0.55)',
                  }} />
                </div>

                <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <p style={{ fontFamily: 'Poppins, sans-serif', color: isRewardReady ? '#FFD700' : '#d6c5cf', fontSize: '12px', fontWeight: 600, margin: 0, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={13} color={isRewardReady ? '#FFD700' : '#FF2D78'} strokeWidth={2.2} aria-hidden="true" />
                    <span>
                      {isRewardReady
                        ? t('home.spinReady')
                        : session
                          ? t('home.visitsUntilSpin', { count: STAMP_TOTAL - loyaltyCount, plural: STAMP_TOTAL - loyaltyCount === 1 ? '' : 's' })
                          : t('home.earnStamp')}
                    </span>
                  </p>

                  {!session && (
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: 'rgba(255, 45, 120, 0.12)',
                      border: '1px solid rgba(255, 45, 120, 0.35)',
                      borderRadius: '999px',
                      padding: '3px 10px',
                    }}>
                      <Lock size={11} color="#FF2D78" strokeWidth={2.2} />
                      <span style={{ fontFamily: 'Poppins, sans-serif', color: '#ff85bc', fontWeight: 600, fontSize: '11px' }}>
                        {t('home.signUpToCollect')}
                      </span>
                    </span>
                  )}
                </div>

                {/* Birthday Reward Progress Strip (matching loyaltydesktop.png + Live DOB Countdown) */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    borderTop: '1px solid rgba(255, 45, 120, 0.14)',
                    marginTop: '12px',
                    paddingTop: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                    <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '10px', color: '#ff85bc', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Cake size={12} color="#ff85bc" strokeWidth={2.2} />
                      Birthday Reward · Free Spin on Us
                    </span>
                    <span style={{ fontFamily: 'Poppins, sans-serif', fontSize: '10px', color: '#FFD700', fontWeight: 700 }}>
                      {userDob
                        ? (daysUntilBirthday(userDob) === 0 ? 'Today!' : `${daysUntilBirthday(userDob)}d`)
                        : 'Annual Perk'}
                    </span>
                  </div>
                  <div style={{ height: '4px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${userDob ? birthdayProgress(userDob) : 65}%`,
                      background: 'linear-gradient(90deg, #FF2D78, #FFD700)',
                      borderRadius: '999px',
                    }} />
                  </div>
                </div>

                {/* VIP Member Card Footer Bar */}
                <div className="loyalty-footer-bar" aria-hidden="true">
                  <div>
                    <p style={{ fontFamily: 'Poppins, sans-serif', color: '#a896a0', fontSize: '9.5px', fontWeight: 700, letterSpacing: '2px', margin: 0 }}>
                      GLITZ &amp; GLAMOUR · VIP PASS
                    </p>
                    <p style={{ fontFamily: '"Courier New", monospace', color: '#7a6872', fontSize: '11px', letterSpacing: '3px', margin: '2px 0 0' }}>
                      •••• •••• •••• {session?.user?.email ? session.user.email.slice(-4).toUpperCase() : 'GLAM'}
                    </p>
                  </div>
                  <img src="/new_bowdesign.svg" alt="" width={22} height={22} loading="lazy" decoding="async" style={{ objectFit: 'contain', opacity: 0.85 }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Hairline Divider */}
      <div className="editorial-section-divider" aria-hidden="true">
        <span className="editorial-divider-line" />
        <span className="editorial-divider-dot" />
        <span className="editorial-divider-line is-right" />
      </div>

      {/* ============ 10. SAN DIEGO & NORTH COUNTY BRIDAL / REGIONAL AUTHORITY ============ */}
      <section className="section-shell bridal-authority-shell">
        <div className="bridal-showcase-panel">
          <div className="bridal-bg-ambient" aria-hidden="true" />

          <div className="section-wrap" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
            <span className="eyebrow-pill">
              <Award size={14} color="#ff2d87" />
              San Diego &amp; North County Beauty Authority
            </span>
            <h2 className="section-h2">
              Premier Hair and Makeup Artist in San Diego &amp; San Marcos, CA
            </h2>
            <p style={{
              fontFamily: 'Poppins, sans-serif',
              color: '#dcd0d6',
              fontSize: 'clamp(15.5px, 1.8vw, 19px)',
              lineHeight: 1.65,
              maxWidth: '44em',
              margin: '0 auto',
            }}>
              From our flagship bridal sanctuary at <strong>935 W San Marcos Blvd</strong> to on-location weddings and special events across San Diego County, our master stylists deliver red-carpet glam, waterproof airbrush makeup, and bespoke bridal hair designed to last from first looks to the final dance.
            </p>

            {/* 3 Luxury Editorial Bridal Photo Cards */}
            <div className="bridal-tri-grid">
              <article className="bridal-glass-card">
                <div className="bridal-card-media">
                  <img
                    src="/special-events/ev-bridal-shower.webp"
                    alt="On-location mobile bridal hair and makeup glam squad in San Diego County"
                    loading="lazy"
                    decoding="async"
                    className="bridal-card-img"
                  />
                  <div className="bridal-card-media-fade" />
                  <span className="bridal-card-badge" aria-hidden="true">
                    <Sparkles size={12} color="#ff85bc" />
                    01 · Mobile Glam
                  </span>
                </div>
                <div className="bridal-card-body">
                  <h3>On-Location Mobile Glam Squad</h3>
                  <p>
                    Full mobile team traveling directly to your bridal suite or venue across San Diego, La Jolla, Carlsbad, and Vista with daylight vanity lighting.
                  </p>
                </div>
              </article>

              <article className="bridal-glass-card is-middle">
                <div className="bridal-card-media">
                  <img
                    src="/special-events/ev-weddings.webp"
                    alt="Bridal hair and makeup preview trials at Glitz & Glamour Studio in San Marcos, CA"
                    loading="lazy"
                    decoding="async"
                    className="bridal-card-img"
                  />
                  <div className="bridal-card-media-fade" />
                  <span className="bridal-card-badge" aria-hidden="true">
                    <Award size={12} color="#ffffff" />
                    02 · Flagship Studio
                  </span>
                </div>
                <div className="bridal-card-body">
                  <h3>Flagship Studio Preview Trials</h3>
                  <p>
                    Relax in our San Marcos studio for dedicated 3-hour hair &amp; makeup trials, luxury facials, Gel-X nails, and balayage prep.
                  </p>
                </div>
              </article>

              <article className="bridal-glass-card">
                <div className="bridal-card-media">
                  <img
                    src="/special-events/ev-photo-shoots.webp"
                    alt="Custom bridal, quinceañera and special event beauty packages in San Diego"
                    loading="lazy"
                    decoding="async"
                    className="bridal-card-img"
                  />
                  <div className="bridal-card-media-fade" />
                  <span className="bridal-card-badge" aria-hidden="true">
                    <Star size={12} color="#FFD700" fill="#FFD700" />
                    03 · Bespoke Quotes
                  </span>
                </div>
                <div className="bridal-card-body">
                  <h3>Transparent Custom Quotes</h3>
                  <p>
                    Clear, itemized proposals based on your party size and timeline constraints—no rigid tiers or unexpected fees.
                  </p>
                </div>
              </article>
            </div>

            {/* Centered Action CTAs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center', marginTop: '36px' }}>
              <Link href="/special-events/weddings-bridal" className="pop-btn-primary">
                Explore Weddings &amp; Bridal <ChevronRight size={15} />
              </Link>
              <Link href="/service-areas" className="pop-btn-outline">
                All Service Areas
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
