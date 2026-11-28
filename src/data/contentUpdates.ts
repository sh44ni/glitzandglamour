// Dates of substantive content revisions, not build times or request times.
// Keep unchanged pages at the previous sitemap baseline. Add a path here when
// its published content changes instead of marking the whole site as updated.
const PREVIOUS_CONTENT_REVISION = '2026-11-13T00:00:00Z';

const CONTENT_UPDATES: Readonly<Record<string, string>> = {
  '/': '2026-11-28T00:00:00Z',
  '/services': '2026-11-28T00:00:00Z',
  '/services/nails': '2026-11-28T00:00:00Z',
  '/services/pedicures': '2026-11-28T00:00:00Z',
  '/services/hair': '2026-11-28T00:00:00Z',
  '/services/waxing': '2026-11-28T00:00:00Z',
  '/services/facials': '2026-11-28T00:00:00Z',
  '/services/eyebrow-wax': '2026-11-28T00:00:00Z',
  '/special-events': '2026-11-28T00:00:00Z',
  '/special-events/weddings-bridal': '2026-11-28T00:00:00Z',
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
