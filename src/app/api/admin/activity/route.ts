import {NextRequest,NextResponse} from 'next/server';
import {withCrm} from '@/lib/crm/operation';
import {readActivity} from '@/lib/crm/activityRead';
async function list(req:NextRequest){try{return NextResponse.json(await readActivity(req.nextUrl.searchParams));}catch{return NextResponse.json({error:'Invalid activity filters'},{status:400});}}
export const GET=withCrm(list,{route:'/api/admin/activity',method:'GET'});
