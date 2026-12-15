import {randomBytes} from 'node:crypto';
import {S3Client,PutObjectCommand,GetObjectCommand,CreateBucketCommand,HeadBucketCommand} from '@aws-sdk/client-s3';
import sharp from 'sharp';
import {prisma} from '../prisma';
import {crmConfig,digest,localCrm} from './config';
import {cookieValue,principal} from './session';
import {operationContext} from './context';
export const MAX_IMAGE_BYTES=25*1024*1024;
export const ownerCookie=()=>localCrm()?'gg_upload_owner':'__Host-gg_upload_owner';
export const ownerHash=(request:Request)=>{const value=cookieValue(request,ownerCookie());return /^[\w-]{43}$/.test(value)?digest(value):null;};
const client=()=>new S3Client({endpoint:`${process.env.MINIO_USE_SSL==='true'?'https':'http'}://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT||'9000'}`,region:'us-east-1',credentials:{accessKeyId:process.env.MINIO_ACCESS_KEY||'',secretAccessKey:process.env.MINIO_SECRET_KEY||''},forcePathStyle:true,maxAttempts:1});
const bucket=()=>process.env.MINIO_BUCKET||'glitz-images';
export async function ensureLocalBucket(){if(!localCrm())throw Error('Fixture required');const s3=client();try{await s3.send(new HeadBucketCommand({Bucket:bucket()}));}catch{await s3.send(new CreateBucketCommand({Bucket:bucket()}));}}
export async function saveImage(file:File,owner:{ownerHash?:string|null;userId?:string|null}){
 if(!file.size||file.size>MAX_IMAGE_BYTES)throw Error('Image must be at most 25 MB');
 if(/heic|heif/i.test(file.type)||/\.(heic|heif)$/i.test(file.name))throw Error('Please convert HEIC photos to JPEG or PNG first');
 const converted=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:40_000_000}).rotate().resize(2400,2400,{fit:'inside',withoutEnlargement:true}).webp({quality:82,effort:4}).toBuffer();
 const key='uploads/'+randomBytes(24).toString('hex')+'.webp';
 if(localCrm()){
  const fs=await import('node:fs/promises'),path=await import('node:path');const root=path.join(process.env.CRM_ASSET_DIR!,'media');await fs.mkdir(root,{recursive:true});await fs.writeFile(path.join(root,key.slice(8)),converted);
 }else await client().send(new PutObjectCommand({Bucket:bucket(),Key:key,Body:converted,ContentType:'image/webp'}));
 await prisma.mediaAsset.create({data:{storageKey:key,ownerHash:owner.ownerHash,userId:owner.userId,contentType:'image/webp',size:converted.length}});
 return {url:'/api/images/'+key,filename:key,originalSize:file.size,convertedSize:converted.length,savedBytes:file.size-converted.length};
}
export async function publicImageReference(key:string){
 const values=[`/api/images/${key}`,`/images/${key}`];
 const legacyOrigin=process.env.MINIO_PUBLIC_URL?.replace(/\/$/,'');
 if(legacyOrigin) values.push(`${legacyOrigin}/${bucket()}/${key}`);
 const url={in:values};
 const checks=await Promise.all([
  prisma.sliderImage.count({where:{url}}),prisma.galleryImage.count({where:{url}}),prisma.service.count({where:{isActive:true,OR:[{imageUrl:url},{ogImageUrl:url}]}}),prisma.serviceCategory.count({where:{imageUrl:url}}),prisma.blogPost.count({where:{published:true,OR:[{coverImage:url},...values.map(value=>({content:{contains:value}}))]}}),prisma.specialEventHero.count({where:{imageUrl:url}}),prisma.specialEventCategory.count({where:{isActive:true,imageUrl:url}}),prisma.specialEventHeroImage.count({where:{url}}),prisma.specialEventGalleryPhoto.count({where:{url}}),prisma.review.count({where:{OR:[{authorImage:url},{user:{image:url}}]}}),
 ]);return checks.some(Boolean);
}
export async function mayReadImage(request:Request,key:string){
 if(await publicImageReference(key))return {allowed:true,public:true};
 if(await principal(request))return {allowed:true,public:false};
 const actor=operationContext.getStore()?.actor;
 if(actor?.type==='CUSTOMER'&&await prisma.user.count({where:{id:actor.id,image:{in:[`/api/images/${key}`,`/images/${key}`]}}}))return {allowed:true,public:false};
 const asset=await prisma.mediaAsset.findUnique({where:{storageKey:key}});if(!asset)return {allowed:false,public:false};
 return {allowed:!!((asset.ownerHash&&asset.ownerHash===ownerHash(request))||(asset.userId&&actor?.type==='CUSTOMER'&&actor.id===asset.userId)),public:false};
}
export async function readImage(key:string){
 if(localCrm()&&/^uploads\/[a-f0-9]{48}\.webp$/.test(key)){const fs=await import('node:fs/promises'),path=await import('node:path');return {body:await fs.readFile(path.join(process.env.CRM_ASSET_DIR!,'media',key.slice(8))),type:'image/webp'};}
 const response=await client().send(new GetObjectCommand({Bucket:bucket(),Key:key}));return {body:await response.Body!.transformToByteArray(),type:response.ContentType||'image/webp'};
}
export function directCors(request:Request){const origin=request.headers.get('origin');return origin===crmConfig().webOrigin?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'300',Vary:'Origin'}:null;}
