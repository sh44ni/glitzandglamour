import assert from 'node:assert/strict';
import fs from 'node:fs';
import sitemap from '../../src/app/sitemap';
import { prisma } from '../../src/lib/prisma';
import { ALL_CANONICAL_SLUGS } from '../../src/data/servicesDetailed';
import { FALLBACK_BLOGS } from '../../src/data/fallbackBlogs';
import { getContentUpdatedAt } from '../../src/data/contentUpdates';
async function main(){
 const first=await sitemap(),second=await sitemap();assert.deepEqual(first,second);
 const inventory=JSON.parse(fs.readFileSync('artifacts/seo-remediation/2026-12-01/url-inventory.json','utf8'));
 assert.deepEqual(first.map(r=>r.url).sort(),[...inventory.canonical].sort());assert.equal(new Set(first.map(r=>r.url)).size,first.length);
 for(const slug of ALL_CANONICAL_SLUGS){const date=getContentUpdatedAt('/services/'+slug);assert(date.getTime()<=Date.now());assert(date>=new Date('2026-11-28'));}
 assert.equal(getContentUpdatedAt('/policy').toISOString(),'2026-11-13T00:00:00.000Z');
 for(const slug of Object.keys(FALLBACK_BLOGS)){const entry=first.find(r=>r.url.endsWith('/blogs/'+slug));assert(entry);assert.equal(new Date(entry.lastModified!).toISOString(),FALLBACK_BLOGS[slug].updatedAt.toISOString());}
 const unpublished=await prisma.blogPost.create({data:{slug:'fixture-unpublished-sitemap',title:'Unpublished fixture',content:'fixture',published:false}});
 try {assert(!(await sitemap()).some(r=>r.url.endsWith('/'+unpublished.slug)));} finally{await prisma.blogPost.delete({where:{id:unpublished.id}});}
 const published=await prisma.blogPost.findMany({where:{published:true},select:{id:true,updatedAt:true}});
 await prisma.blogPost.updateMany({where:{id:{in:published.map(p=>p.id)}},data:{published:false}});
 let emptyCount=0;
 try{const empty=await sitemap();emptyCount=empty.filter(r=>r.url.includes('/blogs/')).length;assert.equal(emptyCount,Object.keys(FALLBACK_BLOGS).length);}finally{for(const post of published)await prisma.blogPost.update({where:{id:post.id},data:{published:true,updatedAt:post.updatedAt}});}
 await prisma.$executeRawUnsafe('ALTER TABLE blog_posts RENAME TO seo_fixture_posts_unavailable');
 let rejected=false;
 try{await assert.rejects(sitemap());rejected=true;}finally{await prisma.$executeRawUnsafe('ALTER TABLE seo_fixture_posts_unavailable RENAME TO blog_posts');}
 assert(rejected);
 const warm=await fetch('http://127.0.0.1:3212/sitemap.xml');const body=await warm.text();assert.equal(warm.status,200);assert.equal((body.match(/<loc>/g)||[]).length,first.length);
 const results={canonicalCount:first.length,stableGeneration:true,emptyBlogCount:emptyCount,failedLookupRejected:true,warmCompleteCache:{status:warm.status,count:first.length},revisionProvenance:{commit:'0a0904b1503373078583c1f4df93b992d77b45bc',sourceRevisionUTC:'2026-11-28T20:47:58Z',retainedExplicitRevisions:true,deploymentTimeClaimed:false}};
 fs.writeFileSync('artifacts/seo-remediation/2026-12-01/sitemap-results.json',JSON.stringify(results,null,2));console.log('Sitemap checks passed',results);
}
main().finally(()=>prisma.$disconnect());
