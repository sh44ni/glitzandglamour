import { Metadata } from 'next';
import { SERVICE_AREAS, ALL_SERVICE_AREA_SLUGS } from '@/data/serviceAreas';
import ServiceAreasIndexView from './ServiceAreasIndexView';

export const metadata: Metadata = {
  title: 'North County & San Diego Service Areas | Glitz & Glamour',
  description:
    'Explore Glitz & Glamour service areas across North County & San Diego. Visit our San Marcos nail, hair & facial salon or book mobile bridal HMUA.',
  alternates: {
    canonical: 'https://www.glitzandglamours.com/service-areas',
  },
  openGraph: {
    title: 'North County & San Diego Service Areas | Glitz & Glamour',
    description:
      'Explore Glitz & Glamour service areas across North County & San Diego. Visit our San Marcos nail, hair & facial salon or book mobile bridal HMUA.',
    type: 'website',
    url: 'https://www.glitzandglamours.com/service-areas',
    images: [{ url: '/herobg.jpeg', width: 1200, height: 630, alt: 'North County & San Diego Service Areas — Glitz & Glamour Studio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'North County & San Diego Service Areas | Glitz & Glamour',
    description:
      'Explore Glitz & Glamour service areas across North County & San Diego. Visit our San Marcos nail, hair & facial salon or book mobile bridal HMUA.',
    images: ['/herobg.jpeg'],
  },
};

export default function ServiceAreasIndexPage() {
  const areas = ALL_SERVICE_AREA_SLUGS.map((slug) => {
    const area = SERVICE_AREAS[slug];
    return {
      slug,
      city: area.city,
      heroImage: area.heroImage,
      heroTitle: area.heroTitle,
      region: area.region,
      distanceFromStudio: area.distanceFromStudio,
      heroTagline: area.heroTagline,
      venuesSummary: area.venues.map((v) => v.name).join(' • '),
    };
  });

  return <ServiceAreasIndexView areas={areas} />;
}
