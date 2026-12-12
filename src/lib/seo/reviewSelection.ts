type Review = { id: string; quote: string; serviceTag: string };
function hash(text: string) { return [...text].reduce((n,c) => (n*31+c.charCodeAt(0)) >>> 0,0); }

export function selectRelevantReviews<T extends Review>({ allReviews, slug, keywords = [], city, limit = 2 }: { allReviews: T[]; slug: string; keywords?: string[]; city?: string; limit?: number }): T[] {
  if (!allReviews.length || limit <= 0) return [];
  const context = /wedding|bridal/.test(slug) ? /wedding|bridal|bride/i : /marine|ball/.test(slug) ? /marine|ball|updo/i : /quince/.test(slug) ? /quince|court|damas/i : /nail|gel|manicure/.test(slug) ? /nail|gel|acrylic|manicure/i : null;
  const terms = [...keywords, ...(city ? [city] : [])].map(k => k.toLowerCase()).filter(k => k.length > 2);
  const grouped = new Map<number,T[]>();
  for (const review of allReviews) {
    const text = (review.quote+' '+review.serviceTag).toLowerCase();
    const tier = context?.test(text) ? 2 : /makeup|glam|updo/.test(text) ? 1 : 0;
    const score = tier*10_000 + Math.min(9_999,terms.reduce((n,t) => n+(text.includes(t)?1:0),0));
    grouped.set(score,[...(grouped.get(score) || []),review]);
  }
  const selected: T[]=[];
  for (const score of [...grouped.keys()].sort((a,b)=>b-a)) {
    const group = grouped.get(score)!.sort((a,b)=>a.id.localeCompare(b.id));
    const offset=hash(slug)%group.length;
    for(let i=0;i<group.length&&selected.length<limit;i++) { const review=group[(offset+i)%group.length];if(!selected.some(r=>r.id===review.id))selected.push(review); }
    if(selected.length>=limit)break;
  }
  return selected;
}
