'use client';
import {createContext,useContext,useLayoutEffect,useState} from 'react';
import {primaryModels} from '@/lib/crm/contracts';
type Identity={id:string;email:string;name:string;devBadge:boolean};
const SessionContext=createContext<{user:Identity|null;localPreview:boolean}>({user:null,localPreview:false});
export const useCrmSession=()=>useContext(SessionContext);
export function CrmIdentity(){const {user,localPreview}=useCrmSession();return user?<div style={{padding:'14px 20px',borderBottom:'1px solid #ffffff10',fontSize:11,color:'#aaa'}}><div style={{display:'flex',alignItems:'center',gap:7,color:'#eee',fontSize:12,fontWeight:600}}>{user.name}{user.devBadge&&<span style={{color:'#61d9ef',background:'#61d9ef14',border:'1px solid #61d9ef44',borderRadius:4,padding:'1px 5px',fontSize:8}}>DEV</span>}</div><div style={{fontSize:9,marginTop:5,wordBreak:'break-all'}}>{user.email}</div>{localPreview&&<div style={{marginTop:8,color:'#ffbb70',fontSize:9}}>LOCAL PREVIEW · TEST DATA</div>}</div>:null;}
export default function CrmSessionProvider({children}:{children:React.ReactNode}){
  const [user,setUser]=useState<Identity|null>(null),[localPreview,setLocalPreview]=useState(false),[conflict,setConflict]=useState('');
  useLayoutEffect(()=>{
    const original=window.fetch.bind(window);let csrf='',loading:Promise<void>|undefined;
    const snapshots=new Map<string,number>(),pendingKeys=new Map<string,string>();
    const remember=(value:unknown)=>{if(!value||typeof value!=='object'||Array.isArray(value))return;const root=value as {__crmVersions?:unknown};if(root.__crmVersions&&typeof root.__crmVersions==='object')for(const [key,version] of Object.entries(root.__crmVersions))if(typeof version==='number')snapshots.set(key,version);};
    const refresh=()=>loading??=original('/api/admin/auth/me',{cache:'no-store'}).then(async response=>{if(response.ok){const data=await response.json();csrf=data.csrfToken;setUser(data.user);setLocalPreview(data.localPreview===true);}}).finally(()=>{loading=undefined;});
    const patched:typeof window.fetch=async(input,init)=>{
      const url=new URL(typeof input==='string'?input:input instanceof URL?input.toString():input.url,window.location.origin);
      const method=(init?.method||(input instanceof Request?input.method:'GET')).toUpperCase();
      const staff=url.origin===window.location.origin&&url.pathname.startsWith('/api/');
      const publicAuth=/\/auth\/(login|setup\/|password\/)/.test(url.pathname);
      const headers=new Headers(init?.headers||(input instanceof Request?input.headers:undefined));
      if(staff&&!['GET','HEAD'].includes(method)&&!publicAuth){if(!csrf)await refresh();if(csrf)headers.set('x-csrf-token',csrf);}
      let fingerprint:string|undefined;
      if(staff&&!['GET','HEAD'].includes(method)&&!url.pathname.startsWith('/api/admin/auth')){
        const ids=new Set([...url.pathname.split('/'),...url.searchParams.values()]);const collect=(value:unknown)=>{if(typeof value==='string')ids.add(value);else if(Array.isArray(value))value.forEach(collect);else if(value&&typeof value==='object')Object.values(value).forEach(collect);};
        const body=init?.body;
        if(typeof body==='string'){try{collect(JSON.parse(body));}catch{/* Non-JSON bodies have no record snapshot. */}const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(method+url.pathname+body));fingerprint=Array.from(new Uint8Array(bytes)).map(x=>x.toString(16).padStart(2,'0')).join('');}
        else if(body instanceof FormData)for(const value of body.values())if(typeof value==='string')ids.add(value);
        const explicit=[...snapshots].filter(([key])=>ids.has(key.slice(key.indexOf(':')+1)));const models=primaryModels(url.pathname);
        const selected=Object.fromEntries(explicit.length?explicit:[...snapshots].filter(([key])=>models.includes(key.split(':')[0])));
        headers.set('x-crm-versions',JSON.stringify(selected));
        if(fingerprint){const key=pendingKeys.get(fingerprint)||crypto.randomUUID();pendingKeys.set(fingerprint,key);headers.set('idempotency-key',key);}
      }
      const response=await original(input,{...init,headers});
      if(staff&&response.ok){const snapshot=response.headers.get('x-crm-versions');if(snapshot){try{remember({__crmVersions:JSON.parse(snapshot)});}catch{/* Ignore a malformed optional snapshot. */}}if((response.headers.get('content-type')||'').includes('application/json'))remember(await response.clone().json().catch(()=>null));if(fingerprint)pendingKeys.delete(fingerprint);}
      if(staff&&[409,428].includes(response.status)){const body=await response.clone().json().catch(()=>null);setConflict(body?.error||'This record changed while you were editing. Refresh to see the latest version.');if(fingerprint)pendingKeys.delete(fingerprint);}
      return response;
    };
    window.fetch=patched;void refresh();return()=>{if(window.fetch===patched)window.fetch=original;};
  },[]);
  return <SessionContext.Provider value={{user,localPreview}}><style>{'.crm-mobile-session{display:none}@media(max-width:767px){.crm-mobile-session{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 18px;background:#110e18;border-bottom:1px solid #ffffff10;font-size:11px;color:#cdbad8}}'}</style>{user&&<div className="crm-mobile-session"><span>{user.name}{user.devBadge&&<b style={{color:'#64d6ed',fontSize:9,marginLeft:7}}>DEV</b>}{localPreview&&<small style={{color:'#d0a475',marginLeft:10,fontSize:8}}>LOCAL PREVIEW</small>}</span><a href="/admin/security" style={{color:'#c3a7d2',fontSize:10}}>Account</a></div>}{conflict&&<div role="alert" style={{position:'fixed',top:12,left:'50%',transform:'translateX(-50%)',zIndex:9999,maxWidth:650,width:'calc(100% - 28px)',padding:14,borderRadius:12,border:'1px solid #fbbf2450',background:'#302513',color:'#fce6b0',fontSize:12,boxShadow:'0 10px 40px #0008'}}>{conflict}<button onClick={()=>window.location.reload()} style={{marginLeft:12,color:'#fff',background:'none',border:'1px solid #ffffff50',borderRadius:5,padding:'4px 9px',cursor:'pointer'}}>Refresh</button><button aria-label="Dismiss conflict notice" onClick={()=>setConflict('')} style={{marginLeft:10,color:'#aaa',border:0,background:'none',cursor:'pointer'}}>×</button></div>}{children}</SessionContext.Provider>;
}
