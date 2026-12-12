import type { ReviewSnapshot } from './seo/reviewStatistics';
import {assertWebsiteBackend} from './siteBoundary';

// Read-only published-data client. No database driver, auth secrets or provider SDKs.
export type PublicService = { id:string; name:string; slug:string|null; category:string; priceFrom:number; priceLabel:string; description:string|null; imageUrl:string|null; ogImageUrl:string|null; seoTitle:string|null; seoDescription:string|null; seoKeywords:string|null; longDescription:string|null; benefits:string|null; faqs:unknown; durationMins:number|null; startingAtPrice:number|null; isActive:boolean; displayOrder:number; createdAt:Date };
export type PublicBlog = { id:string; slug:string; title:string; excerpt:string|null; content:string; coverImage:string|null; author:string; published:boolean; seoConfig:string|null; tags:string|null; views:number; createdAt:Date; updatedAt:Date };
export type PublicReview = { id:string; rating:number; text:string; source:string; badge:string|null; authorName:string|null; authorImage:string|null; createdAt:Date; user:{name:string;image:string|null}|null; booking:{service:{name:string}}|null };
export type PublicEventCategory = { id:string; name:string; slug:string|null; description:string; longDescription:string|null; imageUrl:string|null; benefits:string|null; faqs:unknown; tag:string; pills:string; wide:boolean; gradient:string; displayOrder:number; isActive:boolean; createdAt:Date; updatedAt:Date };
type ReadArgs = {where?:{slug?:string;category?:string;NOT?:{id?:string};rating?:{gte?:number};[key:string]:unknown};take?:number;[key:string]:unknown};
function dates(value:unknown):unknown {
  if(Array.isArray(value))return value.map(dates);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,/(?:createdAt|updatedAt)$/.test(k)&&typeof v==='string'?new Date(v):dates(v)]));
  return value;
}
async function read<T>(resource:string,args:ReadArgs={}):Promise<T>{
  const origin=process.env.CRM_API_ORIGIN;
  const secret=process.env.CRM_ORIGIN_SECRET;
  if(!origin||!secret)throw new Error('Published-data backend is not configured');
  assertWebsiteBackend(origin);
  const url=new URL('/api/site-data',origin);url.searchParams.set('resource',resource);
  for(const [key,value] of Object.entries({slug:args.where?.slug,category:args.where?.category,exclude:args.where?.NOT?.id,minRating:args.where?.rating?.gte,limit:args.take}))if(value!==undefined)url.searchParams.set(key,String(value));
  const response=await fetch(url,{headers:{'x-gg-origin':secret},next:{revalidate:300,tags:['published-data',resource]},signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw new Error('Published-data backend unavailable ('+response.status+')');
  return dates(await response.json()) as T;
}
export const publicData={
  service:{findMany:(args:ReadArgs={})=>read<PublicService[]>('services',args),findUnique:async(args:ReadArgs)=>(await read<PublicService[]>('services',args))[0]??null},
  blogPost:{findMany:(args:ReadArgs={})=>read<PublicBlog[]>('blogs',args),findFirst:async(args:ReadArgs)=>(await read<PublicBlog[]>('blogs',args))[0]??null},
  review:{findMany:(args:ReadArgs={})=>read<PublicReview[]>('reviews',args)},
  sliderImage:{findMany:(args:ReadArgs={})=>read<{id:string;url:string;order:number}[]>('slider',args)},
  specialEventCategory:{findFirst:async(args:ReadArgs)=>(await read<PublicEventCategory[]>('events',args))[0]??null},
  reviewSnapshot:()=>read<ReviewSnapshot>('review-stats'),
};
