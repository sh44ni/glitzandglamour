// Preload only in isolated verification processes; never enable in production.
const fs = require('node:fs');
const log = process.env.SEO_SINK_LOG;
const local = host => /^(localhost|127\.0\.0\.1|\[?::1\]?)$/.test(host);
const fonts = host => ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(host);
const originalFetch = globalThis.fetch;
function record(method, host) {
  if (log) fs.appendFileSync(log, JSON.stringify({method,host,intercepted:true})+'\n');
}
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  const method = init?.method || input?.method || 'GET';
  if (local(url.hostname) || (method==='GET' && fonts(url.hostname))) return originalFetch(input,init);
  record(method,url.hostname);
  return new Response('{}',{status:503,headers:{'content-type':'application/json'}});
};
for (const protocol of ['node:http','node:https']) {
  const mod=require(protocol), original=mod.request;
  mod.request=function(input,options){
    let host,method;
    if(typeof input==='string'||input instanceof URL){const u=new URL(input);host=u.hostname;method=options?.method||'GET';}
    else {host=input?.hostname||input?.host||'localhost';method=input?.method||'GET';}
    if(local(host)||(method==='GET'&&fonts(host)))return original.apply(this,arguments);
    record(method,host);
    const {PassThrough}=require('node:stream');const stream=new PassThrough();
    process.nextTick(()=>stream.destroy(new Error('Isolated verification: outbound request intercepted')));
    return stream;
  };
  mod.get=function(...args){const request=mod.request(...args);request.end();return request;};
}
