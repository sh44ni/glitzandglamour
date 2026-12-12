import {NextRequest,NextResponse} from 'next/server';
import {withCrm} from '@/lib/crm/operation';
import {saveImage,MAX_IMAGE_BYTES} from '@/lib/crm/media';
async function upload(request:NextRequest){
 if(Number(request.headers.get('content-length'))>MAX_IMAGE_BYTES+65536)return NextResponse.json({error:'Image exceeds 25 MB'},{status:413});
 try{const file=(await request.formData()).get('file');if(!(file instanceof File))return NextResponse.json({error:'Choose an image'},{status:400});return NextResponse.json(await saveImage(file,{}));}catch{return NextResponse.json({error:'Unable to process this image'},{status:400});}
}
export const POST=withCrm(upload,{route:'/api/upload',method:'POST'});
