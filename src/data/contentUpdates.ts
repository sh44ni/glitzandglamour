import { ALL_CANONICAL_SLUGS } from './servicesDetailed';

// Dates of substantive content revisions, not build times or request times.
// Keep unchanged pages at the previous sitemap baseline. Add a path here when
// its published content changes instead of marking the whole site as updated.
const PREVIOUS_CONTENT_REVISION = '2026-11-13T00:00:00Z';
// Content revision recorded by commit 0a0904b (2026-11-29 01:47:58 +05:00).
// This is source revision provenance, not an assertion about deployment time.
const SERVICE_CONTENT_REVISION = '2026-11-28T20:47:58Z';
// Source revision for corrected review summaries and bridal references (P3).
const REVIEW_CONTENT_REVISION = '2026-12-01T05:15:25Z';

const CONTENT_UPDATES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(ALL_CANONICAL_SLUGS.map(slug => [`/services/${slug}`, SERVICE_CONTENT_REVISION])),
  '/': REVIEW_CONTENT_REVISION,
  '/reviews': REVIEW_CONTENT_REVISION,
  '/services': '2026-11-28T00:00:00Z',
  '/services/nails': '2026-11-28T00:00:00Z',
  '/services/pedicures': '2026-11-28T00:00:00Z',
  '/services/hair': '2026-11-28T00:00:00Z',
  '/services/waxing': '2026-11-28T00:00:00Z',
  '/services/facials': '2026-11-28T00:00:00Z',
  '/services/eyebrow-wax': '2026-11-28T00:00:00Z',
  '/special-events': '2026-11-28T00:00:00Z',
  '/special-events/weddings-bridal': REVIEW_CONTENT_REVISION,
  '/service-areas': '2026-11-28T00:00:00Z',
  '/service-areas/vista-ca': '2026-11-28T00:00:00Z',
  '/service-areas/carlsbad-ca': '2026-11-28T00:00:00Z',
  '/service-areas/la-jolla-ca': '2026-11-28T00:00:00Z',
  '/service-areas/san-diego-ca': '2026-11-28T00:00:00Z',
  '/service-areas/escondido-ca': '2026-11-28T00:00:00Z',
  '/service-areas/oceanside-ca': '2026-11-28T00:00:00Z',
  '/service-areas/encinitas-ca': '2026-11-28T00:00:00Z',
};

export function getContentUpdatedAt(path: string): Date {
  return new Date(CONTENT_UPDATES[path] ?? PREVIOUS_CONTENT_REVISION);
}
