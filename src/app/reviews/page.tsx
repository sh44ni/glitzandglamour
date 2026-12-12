import ReviewsClient from './ReviewsClient';
import { publicData } from "@/lib/publicData";
import { getReviewSnapshot } from '@/lib/seo/publicReviewSnapshot';
export const revalidate = 300;
export default async function ReviewsPage() {
 const [stats, rows] = await Promise.all([getReviewSnapshot(), publicData.review.findMany({orderBy:{createdAt:'desc'},include:{user:{select:{name:true,image:true}},booking:{select:{service:{select:{name:true}}}}}}).catch(()=>[])]);
 return <ReviewsClient initialStats={stats} initialReviews={rows.map(r=>({...r,createdAt:r.createdAt.toISOString()}))} />;
}
