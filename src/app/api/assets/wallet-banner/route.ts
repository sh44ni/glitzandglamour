import {NextResponse} from 'next/server';
import {walletBanner} from '@/lib/crm/assets';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
export async function GET(){const banner=await walletBanner()||await readFile(path.join(process.cwd(),'public/loyaltycardbanner2.png')).catch(()=>null);if(!banner)return NextResponse.json({error:'Not found'},{status:404});return new NextResponse(new Uint8Array(banner),{headers:{'Content-Type':'image/png','Cache-Control':'public, max-age=300'}});}
