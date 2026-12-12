import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';
import {NextRequest} from 'next/server';
import {POST as grant} from '../../src/app/api/upload/grant/route';
import {POST as intake,OPTIONS} from '../../src/app/api/upload/intake/route';
import {GET as image} from '../../src/app/api/images/[...path]/route';
import {MAX_IMAGE_BYTES} from '../../src/lib/crm/media';
import {prisma} from '../../src/lib/prisma';
import {crmConfig,localCrm} from '../../src/lib/crm/config';
async function main(){
 assert(localCrm());const cfg=crmConfig(),png=await sharp({create:{width:20,height:20,channels:3,background:'#ff6688'}}).png().toBuffer();
 const bytes=Buffer.alloc(MAX_IMAGE_BYTES);png.copy(bytes); // A real valid image with a 25 MB input body.
 async function permission(size=bytes.length,type='image/png'){return grant(new NextRequest(cfg.webOrigin+'/api/upload/grant',{method:'POST',headers:{origin:cfg.webOrigin,'content-type':'application/json'},body:JSON.stringify({size,type})}));}
 const allowed=await permission();assert.equal(allowed.status,200);const data=await allowed.json(),cookie=allowed.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');
 const upload=(token:string,input:Uint8Array=bytes,origin=cfg.webOrigin)=>{const form=new FormData();form.set('file',new File([new Uint8Array(input)],'local-fixture.png',{type:'image/png'}));return intake(new NextRequest(cfg.apiOrigin+'/api/upload/intake',{method:'POST',headers:{origin,authorization:'Bearer '+token},body:form}));};
 assert.equal((await OPTIONS(new NextRequest(cfg.apiOrigin+'/api/upload/intake',{method:'OPTIONS',headers:{origin:cfg.webOrigin}}))).status,204);
 assert.equal((await upload(data.token,bytes,'https://hostile.invalid')).status,403);
 const uploaded=await upload(data.token);assert.equal(uploaded.status,200,await uploaded.clone().text());const asset=await uploaded.json();assert(asset.convertedSize<MAX_IMAGE_BYTES);assert.equal((await upload(data.token)).status,401);
 const params={params:Promise.resolve({path:asset.filename.split('/')})};const owner=await image(new NextRequest(cfg.webOrigin+asset.url,{headers:{cookie}}),params);assert.equal(owner.status,200);assert((owner.headers.get('cache-control')||'').includes('private'));assert.equal((await image(new NextRequest(cfg.webOrigin+asset.url),params)).status,404);
 const published=await prisma.sliderImage.create({data:{url:asset.url}});assert.equal((await image(new NextRequest(cfg.webOrigin+asset.url),params)).status,200);await prisma.sliderImage.delete({where:{id:published.id}});
 assert.equal((await permission(MAX_IMAGE_BYTES+1)).status,400);assert.equal((await permission(42,'text/html')).status,400);
 const invalidGrant=await (await permission(20)).json();assert.equal((await upload(invalidGrant.token,Buffer.alloc(20))).status,400);
 const expired=await (await permission()).json();await prisma.uploadGrant.update({where:{tokenHash:(await import('../../src/lib/crm/config')).digest(expired.token)},data:{expiresAt:new Date(0)}});assert.equal((await upload(expired.token)).status,401);
 const result={scope:'LOCAL',result:'PASS',at:new Date().toISOString(),actualInputBytes:bytes.length,convertedBytes:asset.convertedSize,singleUseGrant:true,wrongOriginRejected:true,expiryAndInvalidFileRejected:true,oversizeRejected:true,privateOwnerOnly:true,publishedMarketingReferenceReadable:true,storage:'local disk fixture; production S3/MinIO remains pending'};fs.writeFileSync('artifacts/crm-local/p7-media.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
main().finally(()=>prisma.$disconnect()).then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
