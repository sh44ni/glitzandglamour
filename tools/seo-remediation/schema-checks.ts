import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PrismaClient } from '@prisma/client';
if(!process.env.DATABASE_URL?.includes('127.0.0.1:55432/glitz_seo_fixture'))throw Error('Fixture required');
const db=new PrismaClient();
async function main(){
 const columns=await db.$queryRaw<{table_name:string;column_name:string;is_nullable:string;data_type:string}[]>`SELECT table_name,column_name,is_nullable,data_type FROM information_schema.columns WHERE table_schema='public' AND ((table_name='page_views' AND column_name IN ('entryPath','entryReferrer')) OR (table_name IN ('bookings','special_event_inquiries') AND column_name='analyticsAttribution'))`;
 assert.equal(columns.length,4);assert.ok(columns.every(c=>c.is_nullable==='YES'));
 for(const sql of ['20261201_01_page_view_entry_context.sql','20261201_02_lead_attribution.sql']){const text=fs.readFileSync('prisma/sql/'+sql,'utf8');assert.doesNotMatch(text,/DROP|DELETE|TRUNCATE|UPDATE\s+"/i);}
 const oldBusiness=JSON.parse(fs.readFileSync('artifacts/seo-remediation/2026-12-01/P5-old-business.json','utf8'));assert.equal(oldBusiness.cases.length,5);
 const legacyRows=await db.booking.findMany({where:{preferredDate:{in:['2099-01-15','2099-01-16']}},select:{id:true,analyticsAttribution:true}});assert.equal(legacyRows.length,2);assert.ok(legacyRows.every(r=>r.analyticsAttribution===null));
 fs.writeFileSync('artifacts/seo-remediation/2026-12-01/schema-compatibility.json',JSON.stringify({columns,oldProductionArtifact:'baseline c1750dad3c09649f9c4bd80b7046b1b1db773702',oldBusiness,legacyRowsNullable:true,backfill:false,productionApplied:false},null,2));
 fs.writeFileSync('artifacts/seo-remediation/2026-12-01/migration-diff.sql',['20261201_01_page_view_entry_context.sql','20261201_02_lead_attribution.sql'].map(f=>fs.readFileSync('prisma/sql/'+f,'utf8')).join('\n'));console.log('Additive schema and old application compatibility passed');
}
main().finally(()=>db.$disconnect());
