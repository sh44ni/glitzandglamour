import {NextRequest,NextResponse} from 'next/server';
import {withPublicOperation} from '@/lib/crm/operation';
import {mayReadImage,readImage} from '@/lib/crm/media';
async function image(request:NextRequest,{params}:{params:Promise<{path:string[]}>}){
 const key=(await params).path.join('/');if(!/^(uploads|gallery|slider|avatars|blogs|services|content)\/[\w/.-]+$/.test(key)||key.includes('..'))return NextResponse.json({error:'Not found'},{status:404});
 const permission=await mayReadImage(request,key);if(!permission.allowed)return NextResponse.json({error:'Not found'},{status:404,headers:{'Cache-Control':'private, no-store'}});
 try{const object=await readImage(key);return new NextResponse(new Uint8Array(object.body),{headers:{'Content-Type':object.type,'X-Content-Type-Options':'nosniff','Cache-Control':permission.public?'public, max-age=300':'private, no-store'}});}catch{return NextResponse.json({error:'Not found'},{status:404});}
}
export const GET=withPublicOperation(image,{route:'/api/images/[...path]',method:'GET'});
