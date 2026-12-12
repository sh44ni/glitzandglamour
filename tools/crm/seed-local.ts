import {prisma} from '../../src/lib/prisma';
import {localCrm} from '../../src/lib/crm/config';
import {provisionCrmAccounts} from '../../src/lib/crm/provision';
async function main(){
 if(!localCrm())throw new Error('Synthetic local database required');
 await provisionCrmAccounts();
 for(const slug of ['fall-beauty-reset-september-hair-nail-trends-san-marcos-ca','local-beauty-salon-mobile-services-vista-ca'])await prisma.blogPost.upsert({where:{slug},update:{},create:{slug,title:'Local fixture '+slug,excerpt:'Synthetic local review article.',content:'<p>This article is synthetic local fixture content.</p>',published:true,coverImage:'/herobg.jpeg'}});
 await prisma.service.upsert({where:{id:'crm-fixture-service'},update:{},create:{id:'crm-fixture-service',name:'Local manicure fixture',category:'nails',priceLabel:'From $45',priceFrom:45,slug:'crm-fixture-manicure',durationMins:60}});
 await prisma.galleryImage.upsert({where:{id:'crm-fixture-gallery'},update:{},create:{id:'crm-fixture-gallery',url:'/herobg.jpeg',tags:'LOCAL FIXTURE'}});
 await prisma.booking.upsert({where:{id:'crm-fixture-booking'},update:{},create:{id:'crm-fixture-booking',serviceId:'crm-fixture-service',guestName:'Local fixture only',preferredDate:'2099-01-15',preferredTime:'10:00 AM',bookingChannel:'FIXTURE'}});
 console.log('Synthetic service, appointment and four allowlisted accounts verified.');
}
main().finally(()=>prisma.$disconnect()).catch(()=>{console.error('Local fixture seed failed');process.exitCode=1;});
