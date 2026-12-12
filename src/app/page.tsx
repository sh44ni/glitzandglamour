/**
 * Home Page — Server Component (SSR)
 *
 * Fetches all data server-side via Prisma so the HTML response contains
 * real content (fixes mobile LCP 7.0s → target <2.5s).
 *
 * Interactive UI (carousel, timer, session-dependent loyalty) lives in
 * HomeClient which receives the prefetched data as props.
 */

import { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import { publicData } from "@/lib/publicData";
import { resolveImageUrl } from '@/lib/imageUrl';
import { getReviewSnapshot as getDynamicReviewStats } from '@/lib/seo/publicReviewSnapshot';
import { SERVICES_DETAILED } from '@/data/servicesDetailed';
import HomeClient from '@/components/HomeClient';
import type { ReviewSnapshot } from '@/lib/seo/reviewStatistics';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Glitz & Glamour Studio | Nail & Hair Salon San Marcos, CA',
  description: 'Nail & hair salon by Jojo at 935 W San Marcos Blvd, San Marcos, CA. Gel-X $60+, acrylics, pedicures, balayage, facials & waxing. Book online!',
  keywords: 'nail salon san marcos ca, hair salon san marcos ca, gel x nails san marcos, pedicure san marcos ca, balayage san marcos, waxing san marcos ca, facials san marcos ca, bridal hair and makeup san diego',
  alternates: {
    canonical: 'https://www.glitzandglamours.com/',
  },
  openGraph: {
    title: 'Glitz & Glamour Studio | Nail & Hair Salon San Marcos, CA',
    description: 'Nail & hair salon by Jojo at 935 W San Marcos Blvd, San Marcos, CA. Gel-X $60+, acrylics, pedicures, balayage, facials & waxing. Book online!',
    url: 'https://www.glitzandglamours.com/',
    type: 'website',
    images: [
      {
        url: '/herobg.jpeg',
        width: 1200,
        height: 630,
        alt: 'Glitz & Glamour Studio — Nail, Hair & Bridal Salon in San Marcos, CA',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Glitz & Glamour Studio | Nail & Hair Salon San Marcos, CA',
    description: 'Nail & hair salon by Jojo at 935 W San Marcos Blvd, San Marcos, CA. Gel-X $60+, acrylics, pedicures, balayage, facials & waxing. Book online!',
    images: ['/herobg.jpeg'],
  },
};

const INITIAL_FEATURED = [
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

type CachedFeaturedService = {
  name: string;
  price: string;
  image: string;
  href: string;
  wide?: boolean;
  dbName: string;
  id: string;
  bookId?: string;
  category?: string;
  categoryLabel?: string;
};

type CachedReviewItem = {
  name: string;
  text: string;
  date: string;
  initial: string;
  rating: number;
  source?: string;
};

interface DbReviewRow {
  text: string;
  createdAt: Date | string;
  authorName?: string | null;
  rating?: number | null;
  source?: string | null;
  user?: { name?: string | null; image?: string | null } | null;
}

interface HomeCachedData {
  sliderImages: { id: string; url: string }[];
  featuredServices: CachedFeaturedService[];
  reviews: CachedReviewItem[];
  reviewStats?: ReviewSnapshot;
}

async function fetchHomeDataFromDB(): Promise<HomeCachedData> {
  const [sliderResult, servicesResult, reviewsResult, statsResult] = await Promise.allSettled([
    publicData.sliderImage.findMany({ orderBy: { order: 'asc' } }),
    publicData.service.findMany({ where: { isActive: true }, select: { id: true, name: true, priceLabel: true, imageUrl: true } }),
    publicData.review.findMany({
      where: { rating: { gte: 4 } },
      orderBy: { createdAt: 'desc' },
      take: 12,
      include: { user: { select: { name: true, image: true } } },
    }) as Promise<DbReviewRow[]>,
    getDynamicReviewStats(),
  ]);

  const sliderImages = sliderResult.status === 'fulfilled'
    ? sliderResult.value.map(img => ({ id: img.id, url: resolveImageUrl(img.url) ?? img.url }))
    : [];

  const dbServices = servicesResult.status === 'fulfilled' ? servicesResult.value : [];
  const featuredServices = INITIAL_FEATURED.map(item => {
    const detailedMatch = SERVICES_DETAILED.find(
      s => s.slug === item.id || s.name.toLowerCase() === item.dbName.toLowerCase()
    );
    const canonicalSlug = detailedMatch ? detailedMatch.slug : item.id;
    const dbMatch = dbServices.find(
      s => s.name.toLowerCase() === item.dbName.toLowerCase() || s.id === canonicalSlug
    );
    if (dbMatch) {
      const resolvedDbImg = resolveImageUrl(dbMatch.imageUrl);
      const useCustomImage = resolvedDbImg && (resolvedDbImg.startsWith('/api/images/') || resolvedDbImg.startsWith('/services/catalog/'));
      return {
        ...item,
        id: canonicalSlug,
        bookId: dbMatch.id,
        image: useCustomImage ? resolvedDbImg : item.image,
        price: dbMatch.priceLabel || item.price,
      };
    }
    return {
      ...item,
      id: canonicalSlug,
      bookId: canonicalSlug,
    };
  });

  const dbReviews: DbReviewRow[] = reviewsResult.status === 'fulfilled' ? reviewsResult.value : [];
  const reviews: CachedReviewItem[] = dbReviews.map((r) => ({
    name: r.user?.name || r.authorName || 'Client',
    text: r.text,
    date: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    initial: (r.user?.name || r.authorName || 'C').charAt(0).toUpperCase(),
    rating: r.rating || 5,
    source: r.source || undefined,
  }));

  const reviewStats = statsResult.status === 'fulfilled' ? statsResult.value : undefined;

  return {
    sliderImages,
    featuredServices,
    reviews,
    reviewStats,
  };
}

const getCachedHomeData = unstable_cache(
  fetchHomeDataFromDB,
  ['home-page-data'],
  { revalidate: 300 }
);

export default async function HomePage() {
  const cached = await Promise.race([
    getCachedHomeData().catch(() => undefined),
    new Promise<undefined>(resolve => setTimeout(() => resolve(undefined), 600)),
  ]);

  return (
    <HomeClient
      initialSliderImages={cached && cached.sliderImages.length > 0 ? cached.sliderImages : undefined}
      initialFeaturedServices={cached ? cached.featuredServices : INITIAL_FEATURED}
      initialReviews={cached && cached.reviews.length > 0 ? cached.reviews : undefined}
      initialReviewStats={await getDynamicReviewStats()}
    />
  );
}
