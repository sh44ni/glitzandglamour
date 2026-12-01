import ReviewsClient from './ReviewsClient';
import { prisma } from '@/lib/prisma';
import { getReviewSnapshot } from '@/lib/seo/reviewSnapshot';
export const revalidate = 300;
export default async function ReviewsPage() {
 const [stats, rows] = await Promise.all([getReviewSnapshot(), prisma.review.findMany({orderBy:{createdAt:'desc'},include:{user:{select:{name:true,image:true}},booking:{select:{service:{select:{name:true}}}}}}).catch(()=>[])]);
 return <ReviewsClient initialStats={stats} initialReviews={rows.map(r=>({...r,createdAt:r.createdAt.toISOString()}))} />;
}
