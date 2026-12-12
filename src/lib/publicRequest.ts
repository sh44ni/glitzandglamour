'use client';
// Keep the same request reference across a lost response. Storage contains only
// opaque identifiers and a SHA-256 fingerprint, never customer form content.
export async function publicRequest(path:string,init:RequestInit){
 const text=path+String(init.body||'');const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));const fingerprint=Array.from(new Uint8Array(bytes)).map(n=>n.toString(16).padStart(2,'0')).join('');const slot='gg-request:'+fingerprint;
 let key:string|null=null;try{key=sessionStorage.getItem(slot);}catch{}key||=crypto.randomUUID();try{sessionStorage.setItem(slot,key);}catch{}
 const headers=new Headers(init.headers);headers.set('idempotency-key',key);const response=await fetch(path,{...init,headers});
 if(response.status<500&&response.status!==409)try{sessionStorage.removeItem(slot);}catch{}return response;
}
