'use client';
// Only the small grant request crosses the website host. The file goes directly
// to the core intake with a short-lived, single-use bearer permission.
export async function uploadImage(form:FormData){
 const file=form.get('file');if(!(file instanceof File))return Response.json({error:'Choose an image'},{status:400});
 const permission=await fetch('/api/upload/grant',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({size:file.size,type:file.type})});if(!permission.ok)return permission;
 const grant=await permission.json();return fetch(grant.uploadUrl,{method:'POST',headers:{authorization:'Bearer '+grant.token},body:form,credentials:'omit',signal:AbortSignal.timeout(90000)});
}
