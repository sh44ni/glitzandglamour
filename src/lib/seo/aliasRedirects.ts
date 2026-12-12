import { SERVICES_DETAILED } from '../../data/servicesDetailed';
import { ALL_SERVICE_CATEGORY_SLUGS } from '../../data/serviceCategories';
import { SPECIAL_EVENTS_DETAILED } from '../../data/specialEventsDetailed';
import type { NextConfig } from 'next';

type Redirect = Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>[number];

/** Catalog aliases supplement the explicit legacy/consolidation map, without overriding it. */
export function completeAliasRedirects(existing: Redirect[]): Redirect[] {
  const canonical = new Set([
    ...SERVICES_DETAILED.map(s => `/services/${s.slug}`),
    ...ALL_SERVICE_CATEGORY_SLUGS.map(s => `/services/${s}`),
    ...SPECIAL_EVENTS_DETAILED.map(e => `/special-events/${e.slug}`),
  ]);
  const aliases: Redirect[] = [
    ...SERVICES_DETAILED.flatMap(s => s.aliases.map(a => ({ source: `/services/${a}`, destination: `/services/${s.slug}`, permanent: true }))),
    ...SPECIAL_EVENTS_DETAILED.flatMap(e => e.aliases.map(a => ({ source: `/special-events/${a}`, destination: `/special-events/${e.slug}`, permanent: true }))),
  ];
  const bySource = new Map<string, Redirect>();
  for (const rule of [...existing, ...aliases]) {
    if (rule.has) continue;
    if (!rule.destination.startsWith('/') || rule.destination.startsWith('//')) throw new Error(`Redirect target outside approved site: ${rule.source}`);
    if (canonical.has(rule.source)) throw new Error(`Redirect shadows canonical page: ${rule.source}`);
    if (rule.source === rule.destination) throw new Error(`Self redirect: ${rule.source}`);
    const previous = bySource.get(rule.source);
    if (previous && previous.destination !== rule.destination) throw new Error(`Conflicting redirect: ${rule.source}`);
    bySource.set(rule.source, rule);
  }
  for (const source of bySource.keys()) {
    const visited = new Set<string>();
    let current: string | undefined = source;
    while (current && bySource.has(current)) {
      if (visited.has(current)) throw new Error(`Redirect loop: ${source}`);
      visited.add(current);
      current = bySource.get(current)?.destination;
    }
  }
  return [...existing.filter(r => r.has), ...bySource.values()];
}
