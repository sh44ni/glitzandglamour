import {NextRequest,NextResponse} from 'next/server';
import {crmConfig,secureEqual} from '@/lib/crm/config';
import {adminHost,requirePrincipal,AuthError} from '@/lib/crm/session';
import {publicRouteAllowed} from '@/lib/siteGateway';
export default async function middleware(req:NextRequest){
  try{
    const path=req.nextUrl.pathname,cfg=crmConfig(),staff=adminHost(req),api=path.startsWith('/api/');
    const auth=path==='/api/admin/auth'||path.startsWith('/api/admin/auth/');
    const staffApi=path.startsWith('/api/admin/')||path==='/api/noremail'||(path==='/api/special-events-inquiry'&&req.method!=='POST');
    const publicPage=['/admin/login','/admin/setup','/admin/forgot-password'].includes(path);
    if(staff){
      const aliases:Record<string,string>={'/login':'/admin/login','/setup':'/admin/setup','/forgot-password':'/admin/forgot-password','/activity':'/admin/activity'};
      if(aliases[path])return NextResponse.redirect(new URL(aliases[path],cfg.adminOrigin));
      if(path==='/' )return NextResponse.redirect(new URL('/admin',cfg.adminOrigin));
      if(!auth&&((path.startsWith('/admin')&&!publicPage)||path==='/noremail'||api)){
        try{await requirePrincipal(req,!['GET','HEAD','OPTIONS'].includes(req.method));}catch(error){if(!api&&error instanceof AuthError&&error.status===401)return NextResponse.redirect(new URL('/admin/login',cfg.adminOrigin));throw error;}
      }
      const headers=new Headers(req.headers);headers.set('x-gg-path',path);
      return NextResponse.next({request:{headers}});
    }
    if(staffApi||path.startsWith('/admin')||path==='/noremail')return NextResponse.json({error:'Not found'},{status:404});
    if(api||path==='/app/auth/callback'){
      const directMobile=path.startsWith('/api/mobile/'),wallet=path.startsWith('/api/apple-wallet/v1/'),directUpload=path==='/api/upload/intake';
      const internal=path==='/api/site-data';
      if(!internal&&!publicRouteAllowed(path,req.method))return NextResponse.json({error:'Not found'},{status:404});
      if(!directMobile&&!wallet&&!directUpload&&!secureEqual(req.headers.get('x-gg-origin')||'',cfg.originSecret))return NextResponse.json({error:'Unauthorized origin'},{status:401});
      return NextResponse.next();
    }
    return NextResponse.json({error:'Not found'},{status:404});
  }catch(error){return NextResponse.json({error:error instanceof AuthError?error.message:'Service temporarily unavailable'},{status:error instanceof AuthError?error.status:503,headers:{'Cache-Control':'private, no-store'}});}
}
export const config={runtime:'nodejs',matcher:['/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf|mp4|webm)).*)']};
