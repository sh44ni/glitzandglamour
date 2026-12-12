import { PrismaClient } from '@prisma/client';
import { SERVICES_DETAILED } from '../../src/data/servicesDetailed';
import { SPECIAL_EVENTS_DETAILED } from '../../src/data/specialEventsDetailed';
import { VERIFIED_FALLBACK_REVIEWS } from '../../src/lib/realReviews';
import bcrypt from 'bcryptjs';

const url=new URL(process.env.DATABASE_URL || 'http://invalid');
if(url.hostname!=='127.0.0.1'||url.port!=='55432'||url.pathname!=='/glitz_seo_fixture')throw Error('Fixture database guard rejected target');
const db=new PrismaClient();
async function main(){
 for(const [i,s] of SERVICES_DETAILED.entries())await db.service.upsert({where:{id:s.id},update:{},create:{id:s.id,slug:s.slug,name:s.name,category:s.category,priceFrom:s.startingAtPrice,priceLabel:s.priceLabel,durationMins:s.durationMins,startingAtPrice:s.startingAtPrice,imageUrl:s.imageUrl,displayOrder:i}});
 for(const [i,e] of SPECIAL_EVENTS_DETAILED.entries())await db.specialEventCategory.upsert({where:{slug:e.slug},update:{},create:{slug:e.slug,name:e.name,tag:e.tag,description:e.shortDesc,imageUrl:e.heroImage,displayOrder:i}});
 await db.specialEventCategory.upsert({where:{slug:'fixture-active-event'},update:{isActive:true},create:{slug:'fixture-active-event',name:'Fixture active event',tag:'Fixture',description:'An isolated integration fixture.'}});
 await db.specialEventCategory.upsert({where:{slug:'fixture-inactive-event'},update:{isActive:false},create:{slug:'fixture-inactive-event',name:'Fixture inactive event',tag:'Fixture',description:'An isolated integration fixture.',isActive:false}});
 for(const slug of ['fall-beauty-reset-september-hair-nail-trends-san-marcos-ca','local-beauty-salon-mobile-services-vista-ca'])await db.blogPost.upsert({where:{slug},update:{},create:{slug,title:'Fixture '+slug,excerpt:'Isolated verification article.',content:'<p>This article is a disposable database-only fixture.</p>',published:true,coverImage:'/herobg.jpeg'}});
 for(const r of VERIFIED_FALLBACK_REVIEWS)await db.review.upsert({where:{id:r.id},update:{},create:{id:r.id,rating:r.rating,text:r.quote,source:r.source==='Setmore Verified'?'setmore':'google',authorName:r.author}});
 await db.user.upsert({where:{email:'fixture@example.invalid'},update:{},create:{id:'seo-fixture-user',email:'fixture@example.invalid',name:'Fixture User',password:await bcrypt.hash('Fixture-only-password-2026',10),emailVerified:new Date('2026-01-01')}});
 console.log(JSON.stringify({services:await db.service.count(),events:await db.specialEventCategory.count(),blogs:await db.blogPost.count(),reviews:await db.review.count(),database:'disposable local fixture'}));
}
main().finally(()=>db.$disconnect());
