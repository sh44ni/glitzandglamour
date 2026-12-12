export function assertWebsiteBackend(origin:string){
 const url=new URL(origin);if(process.env.VERCEL_ENV==='preview'){
  const allowed=(process.env.CRM_PREVIEW_API_HOST_ALLOWLIST||'').split(',').map(v=>v.trim()).filter(Boolean);
  if(process.env.CRM_PREVIEW_ISOLATED!=='1'||!allowed.includes(url.host)||['api.glitzandglamours.com','admin.glitzandglamours.com','www.glitzandglamours.com','glitzandglamours.com','187.127.253.49'].includes(url.hostname))throw Error('Preview requires a separate, explicitly allowlisted fixture backend');
 }
 return url;
}
