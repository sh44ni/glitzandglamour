import {NextRequest,NextResponse} from 'next/server';
import sharp from 'sharp';
import {prisma} from '@/lib/prisma';
import {withCrm} from '@/lib/crm/operation';
import {enqueue} from '@/lib/crm/outbox';
import {operationContext} from '@/lib/crm/context';
import {activity} from '@/lib/crm/events';
async function send(req:NextRequest){const data=await req.formData(),file=data.get('banner') as File|null,pushAll=data.get('pushAll')==='true';const operation=operationContext.getStore()!.requestId;let bannerQueued=false;if(file?.size){if(file.size>5_000_000)return NextResponse.json({error:'Banner must be under 5 MB'},{status:413});let png:Buffer;try{png=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:20_000_000}).resize({width:1200,height:500,fit:'inside',withoutEnlargement:true}).png().toBuffer();}catch{return NextResponse.json({error:'Invalid banner image'},{status:400});}await enqueue('WALLET_BANNER',{png:png.toString('base64')},{dedupeKey:'banner:'+operation});bannerQueued=true;await activity('wallet.banner_queued','SUCCESS','Wallet banner update queued',{entityType:'ManagedAsset',entityId:'wallet-banner'});}let pushedCount=0;if(pushAll){const cards=await prisma.loyaltyCard.findMany({where:{appleWalletDevices:{some:{}}},select:{id:true}});for(const card of cards){await enqueue('WALLET_CARD',{cardId:card.id},{dedupeKey:operation+':wallet:'+card.id});pushedCount++;}}return NextResponse.json({success:true,queued:true,bannerUpdated:false,bannerQueued,pushedCount,deviceCount:await prisma.appleWalletDevice.count()},{status:202});}
async function stats(){return NextResponse.json({deviceCount:await prisma.appleWalletDevice.count(),cardCount:await prisma.loyaltyCard.count({where:{appleWalletDevices:{some:{}}}})});}
export const POST=withCrm(send,{route:'/api/admin/wallet-push',method:'POST'}),GET=withCrm(stats,{route:'/api/admin/wallet-push',method:'GET'});
