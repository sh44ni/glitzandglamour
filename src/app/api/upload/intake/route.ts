import {NextRequest,NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {digest} from '@/lib/crm/config';
import {directCors,MAX_IMAGE_BYTES,saveImage} from '@/lib/crm/media';
import {withPublicOperation} from '@/lib/crm/operation';
export async function OPTIONS(request:NextRequest){const headers=directCors(request);return new NextResponse(null,{status:headers?204:403,headers:headers||{}});}
async function intake(request:NextRequest){
 const cors=directCors(request);if(!cors)return NextResponse.json({error:'Origin is not allowed'},{status:403});
 const reply=(body:unknown,status:number)=>NextResponse.json(body,{status,headers:{...cors,'Cache-Control':'private, no-store'}});
 const token=request.headers.get('authorization')?.replace(/^Bearer /,'')||'';if(!/^[\w-]{43}$/.test(token))return reply({error:'Upload permission expired'},401);
 const grant=await prisma.uploadGrant.findUnique({where:{tokenHash:digest(token)}});if(!grant||grant.consumedAt||grant.expiresAt<=new Date())return reply({error:'Upload permission expired'},401);
 if(Number(request.headers.get('content-length'))>MAX_IMAGE_BYTES+65536)return reply({error:'Image exceeds 25 MB'},413);
 const claimed=await prisma.uploadGrant.updateMany({where:{id:grant.id,consumedAt:null,expiresAt:{gt:new Date()}},data:{consumedAt:new Date()}});if(claimed.count!==1)return reply({error:'Upload permission already used'},409);
 try{
  const reader=request.body?.getReader();if(!reader)return reply({error:'File is missing'},400);const chunks:Uint8Array[]=[];let size=0;for(;;){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>MAX_IMAGE_BYTES+65536){await reader.cancel();return reply({error:'Image exceeds 25 MB'},413);}chunks.push(part.value);}
  const bounded=new Request(request.url,{method:'POST',headers:{'content-type':request.headers.get('content-type')||''},body:Buffer.concat(chunks)});const form=await bounded.formData(),file=form.get('file');
  if(!(file instanceof File)||file.size!==grant.fileSize||file.type!==grant.contentType)return reply({error:'File does not match upload permission'},400);
  return reply(await saveImage(file,grant),200);
 }catch{return reply({error:'Unable to process image. Use a valid JPEG or PNG photo.'},400);}
}
export const POST=withPublicOperation(intake,{route:'/api/upload/intake',method:'POST'});
