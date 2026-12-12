import {NextRequest,NextResponse} from 'next/server';
import {revalidateTag} from 'next/cache';
import {PUBLISHED_TAGS,validateRevalidation} from '@/lib/crm/revalidation';
export async function POST(request:NextRequest){
 if(Number(request.headers.get('content-length'))>4096)return NextResponse.json({error:'Too large'},{status:413});const body=await request.text();if(body.length>4096||!validateRevalidation(body,request.headers.get('x-crm-timestamp')||'',request.headers.get('x-crm-signature')||'',process.env.CRM_REVALIDATE_SECRET||''))return NextResponse.json({error:'Unauthorized'},{status:401});
 let tags:unknown;try{tags=JSON.parse(body).tags;}catch{return NextResponse.json({error:'Invalid tags'},{status:400});}
 if(!Array.isArray(tags)||tags.length>7||!tags.length||!tags.every(tag=>(PUBLISHED_TAGS as readonly string[]).includes(tag)))return NextResponse.json({error:'Invalid tags'},{status:400});
 for(const tag of tags)revalidateTag(tag,{expire:0});return NextResponse.json({revalidated:true});
}
