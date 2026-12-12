import {randomBytes} from 'node:crypto';
import {NextRequest,NextResponse} from 'next/server';
import {withPublicOperation} from '@/lib/crm/operation';
import {prisma} from '@/lib/prisma';
import {crmConfig,digest} from '@/lib/crm/config';
import {cookieValue} from '@/lib/crm/session';
import {ownerCookie,MAX_IMAGE_BYTES} from '@/lib/crm/media';
import {operationContext} from '@/lib/crm/context';
import {rateLimit,getClientIp} from '@/lib/rateLimit';
async function grant(request:NextRequest){
 const cfg=crmConfig();if(request.headers.get('origin')!==cfg.webOrigin)return NextResponse.json({error:'Origin is not allowed'},{status:403});
 if(!rateLimit(getClientIp(request),'upload-grant',{limit:20,windowMs:3600000}).ok)return NextResponse.json({error:'Too many uploads'},{status:429});
 const data=await request.json();if(!Number.isInteger(data.size)||data.size<1||data.size>MAX_IMAGE_BYTES||!/^image\/(jpeg|png|webp|avif|gif)$/.test(data.type))return NextResponse.json({error:'Use a JPEG, PNG, WebP, AVIF or GIF image of at most 25 MB'},{status:400});
 const existing=cookieValue(request,ownerCookie()),owner=/^[\w-]{43}$/.test(existing)?existing:randomBytes(32).toString('base64url'),token=randomBytes(32).toString('base64url');
 const actor=operationContext.getStore()?.actor;
 await prisma.uploadGrant.create({data:{tokenHash:digest(token),ownerHash:digest(owner),userId:actor?.type==='CUSTOMER'?actor.id:null,fileSize:data.size,contentType:data.type,expiresAt:new Date(Date.now()+300000)}});
 const response=NextResponse.json({token,uploadUrl:cfg.apiOrigin+'/api/upload/intake',expiresIn:300,maxBytes:MAX_IMAGE_BYTES});response.cookies.set(ownerCookie(),owner,{httpOnly:true,secure:!cfg.local,sameSite:'lax',path:'/',maxAge:86400*30});return response;
}
export const POST=withPublicOperation(grant,{route:'/api/upload/grant',method:'POST'});
