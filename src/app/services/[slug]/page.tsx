import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { publicData } from "@/lib/publicData";
import { SALON_PROVIDER } from '@/lib/schema';
import {
  getDetailedServiceBySlug,
  ALL_CANONICAL_SLUGS,
  SERVICES_DETAILED,
  type DetailedService,
} from '@/data/servicesDetailed';
import {
  ALL_SERVICE_CATEGORY_SLUGS,
  CATEGORY_HUB_BY_SERVICE_CATEGORY,
  SERVICE_CATEGORIES,
  getServiceCategoryBySlug,
} from '@/data/serviceCategories';
import ServiceHubView, { type HubProps } from './ServiceHubView';
import ServiceDetailView, { type ServiceDetailProps } from './ServiceDetailView';

export const revalidate = 3600;

const CANONICAL_BY_ID = new Map(SERVICES_DETAILED.map((s) => [s.id, s]));
const CANONICAL_BY_SLUG = new Map(SERVICES_DETAILED.map((s) => [s.slug, s]));
const CANONICAL_BY_NAME = new Map(SERVICES_DETAILED.map((s) => [s.name.toLowerCase(), s]));

const LOCAL_CITY_LINKS = [
  { href: '/', label: 'San Marcos Flagship Studio' },
  { href: '/service-areas/vista-ca', label: 'Vista, CA' },
  { href: '/service-areas/escondido-ca', label: 'Escondido, CA' },
  { href: '/service-areas/carlsbad-ca', label: 'Carlsbad, CA' },
  { href: '/service-areas/oceanside-ca', label: 'Oceanside, CA' },
];

export async function generateStaticParams() {
  return [...ALL_SERVICE_CATEGORY_SLUGS, ...ALL_CANONICAL_SLUGS].map((slug) => ({ slug }));
}

function serviceCanonical(slug: string) {
  return `https://www.glitzandglamours.com/services/${slug}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const categoryHub = getServiceCategoryBySlug(slug);
  if (categoryHub) {
    const canonical = serviceCanonical(categoryHub.slug);
    const imageUrl = `https://www.glitzandglamours.com${categoryHub.heroImage}`;
    return {
      title: categoryHub.seoTitle,
      description: categoryHub.seoDescription,
      keywords: categoryHub.targetKeywords.join(', '),
      alternates: { canonical },
      openGraph: {
        title: categoryHub.seoTitle,
        description: categoryHub.seoDescription,
        type: 'website',
        url: canonical,
        images: [{ url: imageUrl, alt: `${categoryHub.name} at Glitz & Glamour Studio in San Marcos, CA` }],
      },
      twitter: {
        card: 'summary_large_image',
        title: categoryHub.seoTitle,
        description: categoryHub.seoDescription,
        images: [imageUrl],
      },
    };
  }

  const detailed = getDetailedServiceBySlug(slug);
  if (detailed) {
    const canonical = serviceCanonical(detailed.slug);
    const imageUrl = detailed.imageUrl.startsWith('http')
      ? detailed.imageUrl
      : `https://www.glitzandglamours.com${detailed.imageUrl}`;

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
        images: [{ url: imageUrl, alt: `${detailed.name} at Glitz & Glamour Studio in San Marcos, CA` }],
      },
      twitter: {
        card: 'summary_large_image',
        title: detailed.seoTitle,
        description: detailed.seoDescription,
        images: [imageUrl],
      },
    };
  }

  // Fallback to database lookup
  // Let database failures return an error, rather than misreporting a valid
  // CMS service as permanently missing during a temporary outage.
  const svc = await publicData.service.findUnique({
    where: { slug },
    select: {
      name: true,
      slug: true,
      description: true,
      seoTitle: true,
      seoDescription: true,
      seoKeywords: true,
      ogImageUrl: true,
      imageUrl: true,
      category: true,
    },
  });

  if (!svc) {
    // This route intentionally has no loading.tsx boundary: determine existence
    // before committing the response. Keep DB-backed services valid as well.
    notFound();
  }

  const title = (svc.seoTitle?.trim() || `${svc.name} in San Marcos, CA | Glitz`).slice(0, 60);
  const description = (
    svc.seoDescription?.trim() ||
    svc.description?.trim() ||
    `${svc.name} at Glitz & Glamour Studio in San Marcos, CA (935 W San Marcos Blvd). View pricing and book online.`
  ).slice(0, 150);
  const canonical = serviceCanonical(svc.slug || slug);
  const fallbackImg = svc.ogImageUrl || svc.imageUrl || 'https://www.glitzandglamours.com/herobg.jpeg';

  return {
    title,
    description,
    keywords: svc.seoKeywords?.trim() || `${svc.name}, ${svc.category}, San Marcos CA`,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonical,
      images: [{ url: fallbackImg, alt: `${svc.name} in San Marcos, CA` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [fallbackImg],
    },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const categoryHub = getServiceCategoryBySlug(slug);
  if (categoryHub) {
    if (slug !== categoryHub.slug) {
      permanentRedirect(`/services/${categoryHub.slug}`);
    }

    const canonicalUrl = serviceCanonical(categoryHub.slug);
    const childServices = SERVICES_DETAILED.filter((s) =>
      categoryHub.childCategories.includes(s.category),
    );
    const otherHubs = SERVICE_CATEGORIES.filter((c) => c.slug !== categoryHub.slug);

    const jsonLdHubGraph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          serviceType: `${categoryHub.name} in San Marcos, CA`,
          name: `${categoryHub.name} — Glitz & Glamour Studio`,
          description: categoryHub.seoDescription,
          provider: SALON_PROVIDER,
          areaServed: [
            { '@type': 'City', name: 'San Marcos, CA' },
            { '@type': 'City', name: 'Vista, CA' },
            { '@type': 'City', name: 'Carlsbad, CA' },
            { '@type': 'City', name: 'Escondido, CA' },
            { '@type': 'City', name: 'Oceanside, CA' },
          ],
          url: canonicalUrl,
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `${categoryHub.name} Menu`,
            itemListElement: childServices.map((child) => ({
              '@type': 'Offer',
              priceCurrency: 'USD',
              price: child.startingAtPrice,
              url: serviceCanonical(child.slug),
              itemOffered: {
                '@type': 'Service',
                name: child.name,
                description: child.seoDescription,
                url: serviceCanonical(child.slug),
              },
            })),
          },
        },
        {
          '@type': 'ItemList',
          name: `${categoryHub.name} Services in San Marcos, CA`,
          itemListElement: childServices.map((child, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: child.name,
            url: serviceCanonical(child.slug),
          })),
        },
        {
          '@type': 'FAQPage',
          mainEntity: categoryHub.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.glitzandglamours.com' },
            { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://www.glitzandglamours.com/services' },
            { '@type': 'ListItem', position: 3, name: categoryHub.name, item: canonicalUrl },
          ],
        },
      ],
    };

    const hubProps: HubProps = {
      slug: categoryHub.slug,
      name: categoryHub.name,
      badge: categoryHub.badge,
      h1: categoryHub.h1,
      seoDescription: categoryHub.seoDescription,
      priceRangeLabel: categoryHub.priceRangeLabel,
      heroImage: categoryHub.heroImage,
      overview: categoryHub.overview,
      highlights: categoryHub.highlights,
      faqs: categoryHub.faqs,
      relatedBlogs: categoryHub.relatedBlogs,
      selectionGuide: categoryHub.selectionGuide
        ? {
            title: categoryHub.selectionGuide.title,
            intro: categoryHub.selectionGuide.intro,
            note: categoryHub.selectionGuide.note,
            options: categoryHub.selectionGuide.options.flatMap((opt) => {
              const matched = CANONICAL_BY_SLUG.get(opt.slug);
              if (!matched) return [];
              return [
                {
                  slug: matched.slug,
                  title: opt.title,
                  description: opt.description,
                  priceLabel: matched.priceLabel,
                  durationMins: matched.durationMins,
                  serviceName: matched.name,
                },
              ];
            }),
          }
        : undefined,
      childServices: childServices.map((child) => ({
        slug: child.slug,
        name: child.name,
        imageUrl: child.imageUrl,
        priceLabel: child.priceLabel,
        seoDescription: child.seoDescription,
        durationMins: child.durationMins,
      })),
      otherHubs: otherHubs.map((h) => ({
        slug: h.slug,
        name: h.name,
        priceRangeLabel: h.priceRangeLabel,
      })),
      localCityLinks: LOCAL_CITY_LINKS,
    };

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdHubGraph) }} />
        <ServiceHubView hub={hubProps} />
      </>
    );
  }

  const detailed = getDetailedServiceBySlug(slug);

  // If accessed via an alias, permanently redirect to canonical slug
  if (detailed && slug !== detailed.slug) {
    permanentRedirect(`/services/${detailed.slug}`);
  }

  // Only query Prisma if slug is not in static SERVICES_DETAILED catalog
  let dbService: any = null;
  let relatedDb: any[] = [];
  if (!detailed) {
    try {
      dbService = await publicData.service.findUnique({ where: { slug } });
      if (dbService?.category) {
        relatedDb = await publicData.service.findMany({
          where: {
            isActive: true,
            category: dbService.category,
            NOT: { id: dbService.id },
          },
          orderBy: { displayOrder: 'asc' },
          take: 4,
          select: { id: true, name: true, slug: true, priceLabel: true, imageUrl: true },
        });
      }
    } catch {
      // Database fallback or offline handling
    }
  }

  if (!detailed && !dbService) {
    notFound();
  }

  // Merge static curated data with dynamic database overrides
  const name = detailed?.name || dbService?.name || 'Service';
  const canonicalSlug = detailed?.slug || dbService?.slug || slug;
  const canonicalUrl = serviceCanonical(canonicalSlug);
  const category = (detailed?.category || dbService?.category || 'nails') as DetailedService['category'];
  const hubInfo = CATEGORY_HUB_BY_SERVICE_CATEGORY[category] || { slug: 'nails' as const, label: 'Nail Salon' };
  const categoryLabel = detailed?.categoryLabel || hubInfo.label;
  const priceLabel = dbService?.priceLabel || detailed?.priceLabel || 'Starting at $50';
  const startingAt = detailed?.startingAtPrice || dbService?.startingAtPrice || 50;
  const durationMins = detailed?.durationMins || dbService?.durationMins || 60;
  const bookId = dbService?.id || detailed?.id || canonicalSlug;
  const heroImage =
    detailed?.imageUrl ||
    (dbService?.imageUrl && !dbService.imageUrl.startsWith('http://') ? dbService.imageUrl : null) ||
    '/services/catalog/gelx.webp';
  const h1Title = detailed?.h1 || `${name} in San Marcos, CA`;

  const overviewParagraphs = detailed?.overview || [
    dbService?.description || `${name} at Glitz & Glamour Studio in San Marcos, CA.`,
    `Every ${name.toLowerCase()} service is customized to your preferences with precision care, unhurried attention, and premium salon-grade formulas.`,
  ];

  const whoItsFor = detailed?.whoItsFor || [
    `Clients in San Marcos, Vista, Carlsbad, and Escondido seeking high-quality ${name.toLowerCase()}`,
    `Anyone looking for clean, personalized, and unhurried salon care`,
    `Clients wanting long-lasting results using premium products`,
  ];

  const whatsIncluded = detailed?.whatsIncluded || [
    `One-on-one consultation to discuss goals and personal preferences`,
    `Professional preparation and precision technique execution`,
    `Nourishing finish and tailored aftercare advice`,
  ];

  const aftercare = detailed?.aftercare || [
    `Follow personalized care instructions provided during your visit to maximize longevity`,
    `Protect the treated area from excessive heat, harsh chemicals, or picking`,
    `Schedule routine maintenance to keep your look fresh and healthy`,
  ];

  const pricingDisclaimer =
    detailed?.pricingDisclaimer ||
    `Prices shown are starting points. Final pricing is confirmed in person before beginning, based on length, complexity, and custom requests.`;

  const faqs = detailed?.faqs || [
    {
      q: `How do I book a ${name} appointment?`,
      a: `You can easily book online through our booking page. We confirm all details and pricing transparently before your service begins.`,
    },
    {
      q: `Where is Glitz & Glamour Studio located?`,
      a: `We are located at 935 W San Marcos Blvd, Suite 101, San Marcos, CA 92078, proudly serving clients from San Marcos, Vista, Carlsbad, and North County San Diego.`,
    },
    {
      q: `What is your cancellation policy?`,
      a: `A retainer is required to secure your appointment. Nail services require 24-hour notice to transfer your retainer, and hairstyling and makeup require at least 48 hours in advance. Please see our Studio Policies for full details.`,
    },
  ];

  // Related services fallback with canonical WebP image mapping
  const curatedRelated = (detailed?.relatedSlugs || [])
    .map((s) => getDetailedServiceBySlug(s))
    .filter((s): s is NonNullable<typeof s> => !!s && s.slug !== canonicalSlug);
  const relatedServices = (relatedDb.length > 0
    ? relatedDb
    : curatedRelated.length > 0
    ? curatedRelated
    : SERVICES_DETAILED.filter((s) => s.category === category && s.slug !== canonicalSlug).slice(0, 4)
  ).map((r: any) => {
    const cMatch =
      CANONICAL_BY_SLUG.get(r.slug) ||
      CANONICAL_BY_ID.get(r.id) ||
      CANONICAL_BY_NAME.get((r.name || '').toLowerCase());
    return {
      name: r.name,
      slug: cMatch?.slug || r.slug || r.id,
      priceLabel: r.priceLabel || cMatch?.priceLabel,
      imageUrl: cMatch?.imageUrl || (r.imageUrl && !r.imageUrl.startsWith('http://') ? r.imageUrl : '/services/catalog/gelx.webp'),
    };
  });

  const parentHubUrl = serviceCanonical(hubInfo.slug);

  // JSON-LD Schema Graph
  const jsonLdGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name,
        description: (detailed?.seoDescription || dbService?.seoDescription || overviewParagraphs[0]).slice(0, 500),
        provider: SALON_PROVIDER,
        areaServed: [
          { '@type': 'City', name: 'San Marcos, CA' },
          { '@type': 'City', name: 'Vista, CA' },
          { '@type': 'City', name: 'Carlsbad, CA' },
          { '@type': 'City', name: 'Oceanside, CA' },
          { '@type': 'AdministrativeArea', name: 'North County San Diego' },
        ],
        url: canonicalUrl,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'USD',
          price: startingAt,
          url: canonicalUrl,
          availability: 'https://schema.org/InStock',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.glitzandglamours.com' },
          { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://www.glitzandglamours.com/services' },
          { '@type': 'ListItem', position: 3, name: hubInfo.label, item: parentHubUrl },
          { '@type': 'ListItem', position: 4, name, item: canonicalUrl },
        ],
      },
    ],
  };

  const detailProps: ServiceDetailProps = {
    name,
    h1Title,
    seoDescription:
      detailed?.seoDescription ||
      `Premium ${name.toLowerCase()} by Jojo at Glitz & Glamour Studio in San Marcos, CA. Serving North County.`,
    categoryLabel,
    priceLabel,
    durationMins,
    bookId,
    heroImage,
    hubSlug: hubInfo.slug,
    hubLabel: hubInfo.label,
    pricingDisclaimer,
    overviewParagraphs,
    whoItsFor,
    whatsIncluded,
    aftercare,
    faqs,
    relatedServices,
    localCityLinks: LOCAL_CITY_LINKS,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }} />
      <ServiceDetailView svc={detailProps} />
    </>
  );
}
