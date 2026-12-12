const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {browser,page}=require('./browser.cjs');const {run}=require('./environment.cjs');
(async()=>{
 const b=await browser(),results=[];fs.mkdirSync(path.join(run,'screenshots/reviews-and-bridal'),{recursive:true});
 try{for(const viewport of [{width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true},{width:1280,height:900,deviceScaleFactor:1}]){
  let total;
  for(const route of ['/','/reviews','/special-events/weddings-bridal']){
   const {page:p,context}=await page(b,viewport);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const response=await p.goto('http://127.0.0.1:3211'+route,{waitUntil:'networkidle2'});assert.equal(response.status(),200);const html=await response.text();assert(!html.includes('aggregateRating'));
   const ssr=html.match(/data-review-total="(\d+)"/)?.[1];
   if(route!=='/special-events/weddings-bridal'){
    assert(ssr);if(total===undefined)total=ssr;else assert.equal(ssr,total);assert.equal(await p.$eval('[data-review-total]',e=>e.getAttribute('data-review-total')),ssr);
   }else{
    const body=await p.$eval('body',e=>e.innerText);assert(!/\(\/services\//.test(body));
    for(const selector of ['.sed-para','.sed-step-desc','.sed-faq-ans'])assert((await p.$$eval(selector+' a',els=>els.filter(e=>e.getAttribute('href')==='/services/nails').length))>0,selector);
    const faq=await p.$$eval('script[type="application/ld+json"]',scripts=>scripts.map(s=>JSON.parse(s.textContent)).flatMap(s=>s['@graph']||[s]).find(s=>s['@type']==='FAQPage'));assert(faq.mainEntity.every(q=>typeof q.acceptedAnswer.text==='string'&&!/\(\/services\//.test(q.acceptedAnswer.text)));
    await p.$eval('.sed-para a',e=>e.focus());assert(await p.$eval('.sed-para a',e=>document.activeElement===e));
    assert.equal(await p.$eval('.sed-para a',e=>getComputedStyle(e).color),'rgb(255, 178, 205)');
   }
   assert(!errors.some(e=>/hydration|did not match/i.test(e)),errors.join(';'));
   const file=`screenshots/reviews-and-bridal/${viewport.width}-${route.replaceAll('/','-')||'home'}.png`;await p.screenshot({path:path.join(run,file),fullPage:false});results.push({route,width:viewport.width,status:response.status(),serverCount:ssr,hydrationErrors:errors.filter(e=>/hydration|did not match/i.test(e)),screenshot:file});await context.close();
  }
 }}finally{await b.close();}
 fs.writeFileSync(path.join(run,'review-content-results.json'),JSON.stringify(results,null,2));console.log('Review SSR/hydration/link/browser checks passed',results.length);
})().catch(e=>{console.error(e);process.exitCode=1;});
