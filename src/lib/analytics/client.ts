import { Measurement } from './measurement';
import type { Consent } from './contract';

declare global { interface Window { glitzMeasurement?:Measurement; dataLayer?:Array<unknown[]|IArguments>; gtag?:(...args:unknown[])=>void; } }
export const GA_MODE = process.env.NEXT_PUBLIC_GA4_MODE==='explicit'?'explicit':process.env.NEXT_PUBLIC_GA4_MODE==='off'?'off':'legacy';
export function analyticsConsent():Consent {
  if((navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl||navigator.doNotTrack==='1')return 'denied';
  try {const value=localStorage.getItem('gg_analytics_consent');if(value==='denied'||value==='unknown'||value==='revoked')return value;}catch{}
  return 'permitted'; // Preserve the existing collection policy unless explicitly denied.
}
export function getMeasurementClient():Measurement {
  if(window.glitzMeasurement)return window.glitzMeasurement;
  let storage:Storage|undefined;try{storage=window.sessionStorage;}catch{}
  const m=new Measurement({now:Date.now,id:()=>crypto.randomUUID(),origin:location.origin,url:location.href,referrer:document.referrer,device:/tablet|ipad/i.test(navigator.userAgent)?'tablet':/mobile|android|iphone/i.test(navigator.userAgent)?'mobile':'desktop',consent:analyticsConsent(),storage,mode:GA_MODE,leadsEnabled:process.env.NEXT_PUBLIC_GA4_LEADS_ENABLED==='1',send:async(visit,beacon)=>{
    const body=JSON.stringify(visit);
    if(beacon&&navigator.sendBeacon)return navigator.sendBeacon('/api/track',new Blob([body],{type:'application/json'}));
    try{return (await fetch('/api/track',{method:'POST',headers:{'content-type':'application/json'},body,keepalive:true})).ok;}catch{return false;}
  }});window.glitzMeasurement=m;
  document.addEventListener('visibilitychange',()=>m.visibility(document.visibilityState!=='hidden'));
  window.addEventListener('pagehide',()=>{m.visibility(false);m.flush(true);});
  window.addEventListener('pageshow',()=>m.visibility(document.visibilityState!=='hidden'));
  window.addEventListener('online',()=>void m.drain());
  window.addEventListener('glitz:analytics-consent',event=>{const state=(event as CustomEvent<{state:Consent}>).detail?.state;if(!['unknown','denied','permitted','revoked'].includes(state))return;try{localStorage.setItem('gg_analytics_consent',state);}catch{}m.setConsent(analyticsConsent());if(m.permitted)m.navigate(location.pathname,document.visibilityState!=='hidden');});
  window.addEventListener('storage',event=>{if(event.key==='gg_analytics_consent'){m.setConsent(analyticsConsent());if(m.permitted)m.navigate(location.pathname,document.visibilityState!=='hidden');}});
  return m;
}
