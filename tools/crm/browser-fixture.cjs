const fs=require('node:fs'),path=require('node:path');
const puppeteer=require('puppeteer-core');
const {artifacts:run}=require('./environment.cjs');
async function browser(){return puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-sandbox','--disable-background-networking','--disable-component-update','--disable-features=Translate','--no-first-run']});}
async function page(browser,viewport={width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true}){
 const context=await browser.createBrowserContext(),page=await context.newPage();await page.bringToFront();await page.setViewport(viewport);await page.setCacheEnabled(false);
 await page.setRequestInterception(true);
 page.on('request',request=>{const url=new URL(request.url());if(['localhost','127.0.0.1'].includes(url.hostname)||request.url().startsWith('data:'))return request.continue();
  if(request.method()!=='GET'||/google-analytics|googletagmanager|pingram|resend|doubleclick/.test(url.hostname))return request.respond({status:200,contentType:'application/javascript',body:''});
  return request.respond({status:200,contentType:'text/plain',body:''});
 });
 return {page,context};
}
async function performance(base,file){
 const b=await browser(),results=[];
 try{for(const route of ['/','/services/nails','/special-events/weddings-bridal'])for(let i=0;i<3;i++){
  const {page:p,context}=await page(b);
  await p.evaluateOnNewDocument(()=>{window.__seoMetrics={lcp:0,cls:0};new PerformanceObserver(list=>{for(const e of list.getEntries())window.__seoMetrics.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__seoMetrics.cls+=e.value;}).observe({type:'layout-shift',buffered:true});});
  const response=await p.goto(base+route,{waitUntil:'networkidle2',timeout:60000});if(response.status()!==200)throw Error('Performance route failed: '+route+' '+response.status());await new Promise(r=>setTimeout(r,1000));
  results.push({route,iteration:i+1,status:response.status(),...await p.evaluate(()=>window.__seoMetrics)});await context.close();
 }}finally{await b.close();}
 fs.writeFileSync(path.join(run,file),JSON.stringify({viewport:{width:390,height:844},network:'local server, no throttling; external collectors stubbed',cache:'fresh context and disabled cache for each cold navigation',results},null,2));console.log(file,JSON.stringify(results));
}
module.exports={browser,page,performance};
if(require.main===module)performance(process.argv[2]||'http://localhost:3210',process.argv[3]||'performance.json').catch(e=>{console.error(e.message);process.exitCode=1;});
