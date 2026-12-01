export type ReviewSnapshot = {
  available: boolean;
  totalCount: number;
  googleTotalCount: number;
  setmoreTotalCount: number;
  websiteTotalCount: number;
  rating: number | null;
  capturedAt: string | null;
  population: 'stored-review-records';
};
export const EMPTY_REVIEW_SNAPSHOT: ReviewSnapshot = { available: false, totalCount: 0, googleTotalCount: 0, setmoreTotalCount: 0, websiteTotalCount: 0, rating: null, capturedAt: null, population: 'stored-review-records' };

export function createReviewSnapshotStore(load: () => Promise<{source: string; rating: number}[]>, now = Date.now, ttl = 300_000) {
  let good: ReviewSnapshot | null = null;
  let refreshed = 0;
  let pending: Promise<ReviewSnapshot> | null = null;
  return async function read(): Promise<ReviewSnapshot> {
    if (good && now() - refreshed < ttl) return good;
    if (!pending) pending = load().then(rows => {
      const valid = rows.filter(r => Number.isFinite(r.rating) && r.rating >= 1 && r.rating <= 5);
      const google = valid.filter(r => r.source === 'google').length;
      const setmore = valid.filter(r => r.source === 'setmore').length;
      good = { available: true, totalCount: valid.length, googleTotalCount: google, setmoreTotalCount: setmore, websiteTotalCount: valid.length - google - setmore, rating: valid.length ? valid.reduce((n,r) => n+r.rating,0)/valid.length : null, capturedAt: new Date(now()).toISOString(), population: 'stored-review-records' };
      refreshed = now();
      return good;
    }).catch(() => good ?? EMPTY_REVIEW_SNAPSHOT).finally(() => { pending = null; });
    return pending;
  };
}
