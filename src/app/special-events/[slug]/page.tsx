import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { SALON_PROVIDER } from '@/lib/schema';
import {
  getSpecialEventBySlug,
  SPECIAL_EVENTS_DETAILED,
  ALL_SPECIAL_EVENT_SLUGS,
  type DetailedSpecialEvent,
} from '@/data/specialEventsDetailed';
import { getPricingGuide } from '@/data/specialEventPricing';
import { getDynamicRealReviews, getFilteredRealReviews } from '@/lib/realReviews';
import SpecialEventDetailClient from './SpecialEventDetailClient';

export const revalidate = 86400; // 24 hours ISR

export async function generateStaticParams() {
  return ALL_SPECIAL_EVENT_SLUGS.map((slug) => ({ slug }));
}

function canonicalUrl(slug: string) {
  return `https://www.glitzandglamours.com/special-events/${slug}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detailed = getSpecialEventBySlug(slug);

  if (detailed) {
    const canonical = canonicalUrl(detailed.slug);
    const imageUrl = detailed.heroImage.startsWith('http')
      ? detailed.heroImage
      : `https://www.glitzandglamours.com${detailed.heroImage}`;

    return {
      title: detailed.seoTitle,
      description: detailed.seoDescription,
      keywords: detailed.targetKeywords.join(', '),
      alternates: { canonical },
      openGraph: {
        title: detailed.seoTitle,
        description: detailed.seoDescription,
        type: 'website',
        url: canonical,
        images: [{ url: imageUrl, alt: `${detailed.name} in San Marcos, CA | Glitz & Glamour Studio` }],
      },
      twitter: {
        card: 'summary_large_image',
        title: detailed.seoTitle,
        description: detailed.seoDescription,
        images: [imageUrl],
      },
    };
  }

  let cat: any = null;
  try {
    cat = await prisma.specialEventCategory.findFirst({
      where: { slug, isActive: true },
      select: { name: true, slug: true, description: true, imageUrl: true, tag: true },
    });
  } catch {
    cat = null;
  }

  if (!cat) {
    return {
      title: 'Event Not Found | Glitz & Glamour Studio',
      robots: { index: false, follow: false },
    };
  }

  const title = `${cat.name} in San Marcos, CA | Glitz & Glamour`.slice(0, 60);
  const description = (
    cat.description ||
    `Special event hair and makeup for ${cat.name} in San Marcos and North County San Diego.`
  ).slice(0, 150);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl(cat.slug || slug) },
  };
}

export default async function SpecialEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detailed = getSpecialEventBySlug(slug);

  // If accessed by an alias, 301 redirect to canonical slug
  if (detailed && slug !== detailed.slug) {
    redirect(`/special-events/${detailed.slug}`);
  }

  // If not found in static dataset, check database fallback
  let dbCategory: any = null;
  if (!detailed) {
    try {
      dbCategory = await prisma.specialEventCategory.findFirst({
        where: { slug, isActive: true },
      });
    } catch {
      dbCategory = null;
    }
    if (!dbCategory) {
      notFound();
    }
  }

  const eventName = detailed ? detailed.name : dbCategory.name;
  const pricingGuide = getPricingGuide(slug, eventName);

  const relatedRaw = detailed
    ? detailed.relatedSlugs
        .map((s) => getSpecialEventBySlug(s))
        .filter((e): e is DetailedSpecialEvent => !!e)
        .slice(0, 3)
    : SPECIAL_EVENTS_DETAILED.filter((e) => e.slug !== slug).slice(0, 3);

  const relatedEvents = relatedRaw.map((e) => ({
    slug: e.slug,
    name: e.name,
    tag: e.tag,
    heroImage: e.heroImage,
    shortDesc: e.shortDesc.slice(0, 95),
  }));

  const heroImageUrl = detailed
    ? detailed.heroImage
    : (dbCategory?.imageUrl && !dbCategory.imageUrl.startsWith('http://') ? dbCategory.imageUrl : '/special-events/ev-weddings.webp');

  const allReviews = await getDynamicRealReviews();
  const realReviews = getFilteredRealReviews({
    allReviews,
    slug,
    keywords: detailed ? detailed.targetKeywords : ['bridal', 'wedding', 'hair', 'makeup', 'glam'],
    limit: 2,
  });

  const faqs = detailed?.faqs || [];
  const jsonLdGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        serviceType: eventName,
        name: eventName,
        description: detailed ? detailed.seoDescription : dbCategory.description,
        provider: SALON_PROVIDER,
        areaServed: [
          { '@type': 'City', name: 'San Marcos, CA' },
          { '@type': 'City', name: 'Vista, CA' },
          { '@type': 'City', name: 'Carlsbad, CA' },
          { '@type': 'City', name: 'Escondido, CA' },
          { '@type': 'City', name: 'Oceanside, CA' },
          { '@type': 'City', name: 'Encinitas, CA' },
          { '@type': 'City', name: 'La Jolla, CA' },
          { '@type': 'AdministrativeArea', name: 'San Diego County, CA' },
        ],
        url: canonicalUrl(detailed ? detailed.slug : dbCategory.slug || slug),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `${eventName} Styling Packages`,
          itemListElement: pricingGuide.packages.map((pkg) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: pkg.title,
              description: pkg.desc,
            },
          })),
        },
      },
      ...(faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.glitzandglamours.com' },
          { '@type': 'ListItem', position: 2, name: 'Special Events', item: 'https://www.glitzandglamours.com/special-events' },
          { '@type': 'ListItem', position: 3, name: eventName, item: canonicalUrl(detailed ? detailed.slug : slug) },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }} />
      <SpecialEventDetailClient
        slug={slug}
        eventName={eventName}
        heroImageUrl={heroImageUrl}
        dbDescription={dbCategory?.description || undefined}
        detailed={detailed ? {
          name: detailed.name,
          tag: detailed.tag,
          h1: detailed.h1,
          shortDesc: detailed.shortDesc,
          pills: detailed.pills,
          servicesOffered: detailed.servicesOffered,
          overview: detailed.overview,
          whatsIncluded: detailed.whatsIncluded,
          timelineGuide: detailed.timelineGuide,
          faqs: detailed.faqs,
          serviceAreas: detailed.serviceAreas,
        } : undefined}
        pricingGuide={pricingGuide}
        relatedEvents={relatedEvents}
        realReviews={realReviews}
      />
    </>
  );
}
