import {siteGateway} from '@/lib/siteGateway';
export async function GET(request:Request,{params}:{params:Promise<{path:string[]}>}){
 const path=(await params).path.join('/');const target=new URL(request.url);target.pathname='/api/images/'+path;return siteGateway(new Request(target,{headers:request.headers}));
}
