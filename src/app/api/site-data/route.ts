import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { getReviewSnapshot } from '@/lib/seo/reviewSnapshot';
import { publicMarineBallService } from '@/lib/marineBall';
export const dynamic='force-dynamic';
export async function GET(req:NextRequest){
  const configured=process.env.CRM_ORIGIN_SECRET,received=req.headers.get('x-gg-origin')||'';
  if(!configured||received.length!==configured.length||!timingSafeEqual(Buffer.from(received),Buffer.from(configured)))return NextResponse.json({error:'Unauthorized'},{status:401});
  const q=req.nextUrl.searchParams,slug=q.get('slug')?.slice(0,180),category=q.get('category')?.slice(0,80),exclude=q.get('exclude')?.slice(0,80);
  const limit=Math.max(1,Math.min(500,Number(q.get('limit'))||500));
  let data:unknown;
  switch(q.get('resource')){
    case 'services': data=(await prisma.service.findMany({where:{isActive:true,...(slug?{slug}:{}),...(category?{category}:{}),...(exclude?{NOT:{id:exclude}}:{})},orderBy:{displayOrder:'asc'},take:limit})).map(publicMarineBallService);break;
    case 'blogs':data=await prisma.blogPost.findMany({where:{published:true,...(slug?{slug}:{})},orderBy:{createdAt:'desc'},take:limit});break;
    case 'reviews':data=await prisma.review.findMany({where:{rating:{gte:Math.max(1,Math.min(5,Number(q.get('minRating'))||1))}},orderBy:{createdAt:'desc'},take:limit,select:{id:true,rating:true,text:true,source:true,badge:true,authorName:true,authorImage:true,createdAt:true,user:{select:{name:true,image:true}},booking:{select:{service:{select:{name:true}}}}}});break;
    case 'slider':data=await prisma.sliderImage.findMany({orderBy:{order:'asc'},select:{id:true,url:true,order:true}});break;
    case 'events':data=await prisma.specialEventCategory.findMany({where:{isActive:true,...(slug?{slug}:{})},take:limit,orderBy:{displayOrder:'asc'}});break;
    case 'review-stats':data=await getReviewSnapshot();break;
    default:return NextResponse.json({error:'Unknown published resource'},{status:400});
  }
  return NextResponse.json(data,{headers:{'Cache-Control':'private, no-store'}});
}
