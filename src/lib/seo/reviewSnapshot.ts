import { prisma } from '../prisma';
import { createReviewSnapshotStore } from './reviewStatistics';

const state = globalThis as typeof globalThis & { glitzStoredReviewSnapshot?: ReturnType<typeof createReviewSnapshotStore> };
// Query-only shared cache. Synchronization belongs to the explicit review-sync operation.
export const getReviewSnapshot = state.glitzStoredReviewSnapshot ??= createReviewSnapshotStore(() => prisma.review.findMany({ select: { source: true, rating: true } }));
