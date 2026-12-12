import {randomUUID,randomBytes,createHmac} from 'node:crypto';
import {NextRequest,NextResponse} from 'next/server';
import {Prisma} from '@prisma/client';
import {prisma} from '../prisma';
import {requirePrincipal,AuthError,principal,cookieValue} from './session';
import {digest,crmConfig} from './config';
import {operationContext,type OperationContext} from './context';
import {primaryModels,CrmConflict} from './contracts';
import {activity} from './events';
import {basePrisma} from './database';
import {enqueue} from './outbox';
import {leadReceipt} from '../analytics/receipt';
type Handler=(request:NextRequest,context:unknown)=>Promise<Response>;
class RollbackResponse extends Error{constructor(public response:Response){super('Request did not commit');}}
async function flush(context:OperationContext){let index=0;while(index<(context.pending?.length||0)){const end=context.pending!.length;await Promise.all(context.pending!.slice(index,end));index=end;}}
export function trackAsync<H>(handler:H):H{return ((...args:unknown[])=>{const promise=(handler as (...a:unknown[])=>Promise<unknown>)(...args);operationContext.getStore()?.pending?.push(promise);return promise;}) as H;}
function versions(request:Request){const text=request.headers.get('x-crm-versions');if(!text)return {};if(text.length>16000)throw new AuthError('Version snapshot is too large',413);const object=JSON.parse(text);if(!object||typeof object!=='object'||Array.isArray(object))throw new AuthError('Invalid version snapshot');for(const value of Object.values(object))if(typeof value!=='number'||!Number.isSafeInteger(value)||value<0)throw new AuthError('Invalid version snapshot');return object as Record<string,number>;}
export function withCrm<H>(handler:H,contract:{route:string;method:string}):H{
 return (async(request:NextRequest,nextContext:unknown)=>{
  let context:OperationContext|undefined;
  try{
   const write=!['GET','HEAD','OPTIONS'].includes(request.method),current=await requirePrincipal(request,write);
   context={actor:current.actor,sessionId:current.session.id,requestId:randomUUID(),action:request.method+' '+contract.route,expectedVersions:versions(request),checkedVersions:new Set(),readVersions:{},failure:{},primaryModels:primaryModels(contract.route),pending:[]};
   const active=context;
   return await operationContext.run(active,async()=>{
    const key=request.headers.get('idempotency-key');let id:string|undefined,requestHash='';
    if(write&&key){if(key.length>100)throw new AuthError('Invalid operation key');id=digest(current.user.id+':'+request.method+':'+new URL(request.url).pathname+':'+key);requestHash=digest(await request.clone().text());}
    const run=async()=>{
     if(id){const existing=await prisma.idempotencyRecord.findUnique({where:{id}});if(existing){if(existing.requestHash!==requestHash)throw new CrmConflict('That operation key belongs to a different request.');if(existing.state==='COMPLETED')return NextResponse.json(existing.response,{status:existing.statusCode||200});throw new CrmConflict('This operation is already in progress.');}await prisma.idempotencyRecord.create({data:{id,requestHash,expiresAt:new Date(Date.now()+86_400_000)}});}
     let response=await (handler as Handler)(request,nextContext);if(active.failure?.error)throw active.failure.error;await flush(active);
     if(response.status>=400)throw new RollbackResponse(response);
     if(write&&/\/api\/admin\/(services|categories|blogs|slider|gallery|gallery-photos|special-events-content|sync-reviews|sync-google-reviews)/.test(contract.route))await enqueue('REVALIDATE',{}, {dedupeKey:'revalidate:'+active.requestId});
     if(!write&&/export|health|\/pdf/.test(contract.route))await activity('crm.sensitive_read','SUCCESS','Sensitive CRM data accessed',{metadata:{route:contract.route,method:request.method}});
     if((response.headers.get('content-type')||'').includes('application/json')){const json=await response.clone().json();if(json&&typeof json==='object'&&!Array.isArray(json))response=NextResponse.json({...json,__crmVersions:active.readVersions},{status:response.status,headers:response.headers});else{const snapshot=JSON.stringify(active.readVersions);if(snapshot.length<10000)response.headers.set('x-crm-versions',snapshot);}}
     if(id){const type=response.headers.get('content-type')||'';if(!type.includes('application/json'))throw new AuthError('This operation cannot use a JSON operation key');await prisma.idempotencyRecord.update({where:{id},data:{state:'COMPLETED',statusCode:response.status,response:await response.clone().json()}});}
     response.headers.set('x-request-id',active.requestId);response.headers.set('Cache-Control','private, no-store');return response;
    };
    return write?prisma.$transaction(run,{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:20_000}):run();
   });
  }catch(error){
   if(error instanceof RollbackResponse){if(context)await operationContext.run({...context,tx:undefined,pending:[]},()=>activity('crm.operation_failed','FAILURE','CRM request was rejected; changes were rolled back',{severity:error.response.status>=500?'ERROR':'WARNING',metadata:{route:contract.route,status:error.response.status}})).catch(()=>{});return error.response;}
   const serialization=typeof error==='object'&&error&&'code' in error&&['P2034','P2002'].includes(String(error.code));
   const status=error instanceof AuthError||error instanceof CrmConflict?error.status:serialization?409:503;
   if(context)await operationContext.run({...context,tx:undefined,pending:[]},()=>activity('crm.operation_failed','FAILURE','CRM operation did not commit',{severity:status>=500?'ERROR':'WARNING',metadata:{route:contract.route,status}})).catch(()=>{});
   return NextResponse.json({error:error instanceof AuthError||error instanceof CrmConflict?error.message:serialization?'Another user changed this record. Refresh and try again.':'The change could not be saved. Please try again.',requestId:context?.requestId},{status,headers:{'Cache-Control':'private, no-store'}});
  }
 }) as H;
}
export function withPublicOperation<H>(handler:H,contract:{route:string;method:string}):H{
 return (async(request:NextRequest,nextContext:unknown)=>{
  const staff=await principal(request).catch(()=>null);
  // Shared catalog reads are also used by CRM editors (for example Gallery).
  // Return the same trusted version snapshot as a dedicated staff read.
  if(staff&&request.method==='GET')return (withCrm(handler,contract) as Handler)(request,nextContext);
  let customer:{id:string;email:string}|null=null;
  if(!staff&&!contract.route.startsWith('/api/auth/'))try{const {auth}=await import('../../auth');const session=await Promise.resolve().then(()=>auth()).catch(()=>null);const {getMobileOrWebUser}=await import('../mobileAuth');customer=await getMobileOrWebUser(request,session?.user?.email);}catch{/* Unauthenticated public requests remain guests. */}
  const requestKey=request.headers.get('idempotency-key');
  const visitorName=crmConfig().local?'gg_upload_owner':'__Host-gg_upload_owner',existingVisitor=cookieValue(request,visitorName),visitor=/^[\w-]{43}$/.test(existingVisitor)?existingVisitor:requestKey&&['/api/chat','/api/bookings'].includes(contract.route)?createHmac('sha256',crmConfig().pepper).update('visitor:'+requestKey).digest('base64url'):randomBytes(32).toString('base64url');
  const context:OperationContext={actor:staff?.actor||(customer?{type:'CUSTOMER',id:customer.id,email:customer.email}:{type:'GUEST',id:digest(visitor)}),requestId:randomUUID(),action:request.method+' '+contract.route,pending:[],committed:{},failure:{}};
  return operationContext.run(context,async()=>{
   const finish=(response:Response)=>{if(['/api/chat','/api/bookings'].includes(contract.route)&&existingVisitor!==visitor){const result=new NextResponse(response.body,{status:response.status,headers:response.headers});result.cookies.set(visitorName,visitor,{httpOnly:true,secure:!crmConfig().local,sameSite:'lax',path:'/',maxAge:86400*30});response=result;}response.headers.set('x-request-id',context.requestId);return response;};
   const durable=request.method==='POST'&&['/api/chat','/api/bookings'].includes(contract.route),key=request.headers.get('idempotency-key');
   const recover=async(id:string)=>{const booking=await prisma.booking.findUnique({where:{id},include:{service:true}});if(!booking)return NextResponse.json({error:'Please contact the studio to reconcile this request.'},{status:503});return contract.route==='/api/chat'?NextResponse.json({reply:'Your booking request has been saved. The studio will contact you to finalize it.',emote:'celebrate',bookingCard:{bookingId:booking.id,service:booking.service.name,priceLabel:booking.service.priceLabel,date:booking.preferredDate,time:booking.preferredTime,guestName:booking.guestName||'Customer',status:'pending'},conversationId:null,quickReplies:[]}):NextResponse.json({success:true,bookingId:booking.id,analyticsReceipt:leadReceipt('booking_request',booking.id)},{status:201});};
   if(durable&&key){
    if(!/^[\w-]{16,100}$/.test(key))return NextResponse.json({error:'Invalid request reference'},{status:400});
    const id=digest(contract.route+':'+key),hash=digest((customer?.id||'guest')+':'+await request.clone().text());context.operationId=id;
    try{await basePrisma.idempotencyRecord.create({data:{id,requestHash:hash,expiresAt:new Date(Date.now()+86400000)}});}catch(error){
     if(!(error&&typeof error==='object'&&'code' in error&&error.code==='P2002'))throw error;
     const existing=await basePrisma.idempotencyRecord.findUniqueOrThrow({where:{id}});if(existing.requestHash!==hash)return NextResponse.json({error:'This request reference belongs to different content'},{status:409});
     if(existing.state==='COMPLETED')return finish(NextResponse.json(existing.response,{status:existing.statusCode||200}));
     if(existing.state==='COMMITTED'){const saved=existing.response as {bookingId:string};return finish(await recover(saved.bookingId));}
     return NextResponse.json({error:'This request is being processed. Please wait or contact the studio before submitting again.'},{status:409});
    }
   }
   let response:Response;
   try{
    const run=async()=>{const result=await (handler as Handler)(request,nextContext);if(context.failure?.error)throw context.failure.error;await flush(context);if(contract.route==='/api/bookings'&&request.method==='POST'&&result.status>=400)throw new RollbackResponse(result);return result;};
    response=contract.route==='/api/bookings'&&request.method==='POST'?await prisma.$transaction(run,{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,timeout:20000}):await run();
   }catch(error){
    if(error instanceof RollbackResponse)response=error.response;
    else if(error&&typeof error==='object'&&'code' in error&&error.code==='P2034'){if(context.committed)context.committed.booking=undefined;response=NextResponse.json({error:'Availability changed while this request was being saved. Refresh the available times and try again.'},{status:409});}
    else if(context.committed?.booking)response=await recover(String(context.committed.booking.id));
    else response=NextResponse.json({error:'The request could not be completed. Please try again later.'},{status:503});
   }
   if(context.committed?.booking&&response.status>=500)response=await recover(String(context.committed.booking.id));
   if(context.operationId)await basePrisma.idempotencyRecord.update({where:{id:context.operationId},data:{state:'COMPLETED',statusCode:response.status,response:await response.clone().json()}});
   return finish(response);
  });
 }) as H;
}
