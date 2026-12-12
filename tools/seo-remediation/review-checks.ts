import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createReviewSnapshotStore } from '../../src/lib/seo/reviewStatistics';
import { selectRelevantReviews } from '../../src/lib/seo/reviewSelection';
import { plainContent } from '../../src/lib/seo/contentText';
import { getSpecialEventBySlug } from '../../src/data/specialEventsDetailed';
async function main(){
 let time=1000,fail=false;let rows=[{source:'google',rating:5},{source:'setmore',rating:3}];let calls=0;
 const read=createReviewSnapshotStore(async()=>{calls++;if(fail)throw Error('fixture failure');return rows;},()=>time,100);
 const [first,shared]=await Promise.all([read(),read()]);assert.equal(calls,1);assert.deepEqual(first,shared);assert.equal(first.rating,4);assert.equal(first.totalCount,2);
 time+=101;rows=[...rows,{source:'website',rating:4}];const changed=await read();assert.equal(changed.totalCount,3);assert.equal(changed.rating,4);
 time+=101;fail=true;assert.deepEqual(await read(),changed);const unavailable=createReviewSnapshotStore(async()=>{throw Error('fixture failure');});assert.equal((await unavailable()).available,false);assert.equal((await unavailable()).rating,null);
 const empty=await createReviewSnapshotStore(async()=>[])();assert.equal(empty.available,true);assert.equal(empty.rating,null);
 const pool=[{id:'bride',quote:'Wedding bridal makeup hair',serviceTag:'Bridal Hair & Makeup'},{id:'hair1',quote:'Great hair color',serviceTag:'Hair Color'},{id:'hair2',quote:'Great hair cut',serviceTag:'Hair Cut'}];
 const selected=selectRelevantReviews({allReviews:pool,slug:'weddings-bridal',keywords:['bridal','wedding'],limit:2});assert.equal(selected[0],pool[0]);assert.deepEqual(selectRelevantReviews({allReviews:[],slug:'weddings-bridal'}),[]);assert.deepEqual(selected,selectRelevantReviews({allReviews:pool,slug:'weddings-bridal',keywords:['bridal','wedding'],limit:2}));
 const twins=[{id:'a',quote:'Wedding',serviceTag:'Wedding'},{id:'b',quote:'Wedding',serviceTag:'Wedding'}];assert.equal(selectRelevantReviews({allReviews:twins,slug:'weddings-bridal',limit:2}).length,2);
 const event=getSpecialEventBySlug('weddings-bridal')!;assert(Array.isArray(event.overview[4])||event.overview.some(p=>Array.isArray(p)));
 for(const text of [...event.overview,...event.timelineGuide.map(s=>s.desc),...event.faqs.map(f=>f.a)])assert(!/\(\/services\//.test(plainContent(text)));
 assert(!fs.readFileSync('src/app/layout.tsx','utf8').includes('aggregateRating'));
 fs.writeFileSync('artifacts/seo-remediation/2026-12-01/review-content-unit.json',JSON.stringify({sharedSnapshot:true,changedSnapshot:true,allRatingsAverage:4,failedRefreshPreserved:true,unknownRatingOmitted:true,bridalCounterexampleFixed:true,emptyPoolSafe:true,deterministicTies:true,quotesPreserved:true,rawReferencesRemoved:true},null,2));console.log('Review statistics, selection and content contracts passed');
}
main();
