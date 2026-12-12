import {NextRequest,NextResponse} from 'next/server';
export default function middleware(req:NextRequest){
  const host=(req.headers.get('host')||'').split(':')[0].toLowerCase();
  if(host==='glitzandglamours.com'&&!req.nextUrl.pathname.startsWith('/api/auth/'))return NextResponse.redirect(new URL(req.nextUrl.pathname+req.nextUrl.search,'https://www.glitzandglamours.com'),301);
  if(host==='www.glitzandglamours.com'&&req.headers.get('x-forwarded-proto')==='http'&&!req.nextUrl.pathname.startsWith('/api/auth/'))return NextResponse.redirect(new URL(req.nextUrl.pathname+req.nextUrl.search,'https://www.glitzandglamours.com'),301);
  if(req.nextUrl.pathname.startsWith('/api/admin')||req.nextUrl.pathname==='/api/noremail'||req.nextUrl.pathname.startsWith('/api/cron')||req.nextUrl.pathname==='/api/site-data')return NextResponse.json({error:'Not found'},{status:404,headers:{'Cache-Control':'private, no-store'}});
  if(req.nextUrl.pathname==='/admin'||req.nextUrl.pathname.startsWith('/admin/')||req.nextUrl.pathname==='/noremail'){
    const target=process.env.NEXT_PUBLIC_CRM_ORIGIN||'https://admin.glitzandglamours.com';
    return NextResponse.redirect(new URL(req.nextUrl.pathname+req.nextUrl.search,target),307);
  }
  return NextResponse.next();
}
export const config={matcher:['/((?!_next/static|_next/image|favicon\\.ico).*)']};
