import routes from '../../packages/contracts/public-routes.json';
import {assertWebsiteBackend} from './siteBoundary';

export function publicRouteAllowed(path:string,method:string){
  if(path.startsWith('/api/admin')||path.startsWith('/api/cron')||path==='/api/noremail'||path==='/api/site-data')return false;
  if(path==='/api/special-events-inquiry'&&method!=='POST')return false;
  return routes.some(r=>new RegExp('^'+r.pattern+'$').test(path)&&r.methods.includes(method));
}
export async function siteGateway(request:Request){
  const incoming=new URL(request.url),path=incoming.pathname;
  if(!publicRouteAllowed(path,request.method))return Response.json({error:'Not found'},{status:404});
  const origin=process.env.CRM_API_ORIGIN,secret=process.env.CRM_ORIGIN_SECRET;
  if(!origin||!secret)return Response.json({error:'Service temporarily unavailable'},{status:503});
  try{assertWebsiteBackend(origin);}catch{return Response.json({error:'Preview backend is not configured'},{status:503});}
  if(Number(request.headers.get('content-length'))>1_000_000)return Response.json({error:'Use the direct upload flow for files'},{status:413});
  const target=new URL(path+incoming.search,origin),headers=new Headers();
  for(const key of ['accept','content-type','cookie','authorization','origin','user-agent','idempotency-key','if-match','x-csrf-token']){const value=request.headers.get(key);if(value)headers.set(key,value);}
  headers.set('x-gg-origin',secret);headers.set('x-gg-public-origin',process.env.CRM_WEB_ORIGIN||incoming.origin);
  headers.set('x-gg-client-ip',process.env.VERCEL==='1'?(request.headers.get('x-real-ip')||'unknown'):'127.0.0.1');
  try{
    let body:Uint8Array|undefined;
    if(!['GET','HEAD'].includes(request.method)&&request.body){const reader=request.body.getReader(),chunks:Uint8Array[]=[];let size=0;for(;;){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>1_000_000){await reader.cancel();return Response.json({error:'Request is too large; upload photos through the direct upload flow'},{status:413});}chunks.push(part.value);}body=new Uint8Array(size);let offset=0;for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.length;}}
    const response=await fetch(target,{method:request.method,headers,body:body as BodyInit|undefined,redirect:'manual',signal:AbortSignal.timeout(100_000)});
    const output=new Headers();for(const [key,value] of response.headers)if(!['connection','keep-alive','transfer-encoding','content-encoding','content-length','set-cookie'].includes(key))output.set(key,value);
    for(const cookie of response.headers.getSetCookie())output.append('set-cookie',cookie);
    output.set('Cache-Control','private, no-store');
    return new Response(response.body,{status:response.status,headers:output});
  }catch{return Response.json({error:'The studio service is temporarily unavailable. Please contact the studio before retrying a booking request.'},{status:503});}
}
