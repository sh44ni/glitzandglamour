import { cache } from 'react';
import { notFound } from 'next/navigation';
import { publicData } from "../publicData";
import { getSpecialEventBySlug } from '../../data/specialEventsDetailed';

/** Resolve before a loading boundary commits headers. Query failures deliberately propagate. */
export const resolveSpecialEvent = cache(async (slug: string) => {
  const detailed = getSpecialEventBySlug(slug);
  if (detailed) return { detailed, dbCategory: null };
  const dbCategory = await publicData.specialEventCategory.findFirst({ where: { slug, isActive: true } });
  if (!dbCategory) notFound();
  return { detailed: null, dbCategory };
});
