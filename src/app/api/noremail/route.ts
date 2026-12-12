import {NextRequest,NextResponse} from 'next/server';
import {withCrm} from '@/lib/crm/operation';
import {enqueue} from '@/lib/crm/outbox';
import {operationContext} from '@/lib/crm/context';
import {activity} from '@/lib/crm/events';
import {rateLimit} from '@/lib/rateLimit';
async function send(req:NextRequest){
 const body=await req.json(),context=operationContext.getStore()!;
 const recipients=typeof body.to==='string'?body.to.split(',').map((value:string)=>value.trim()).filter(Boolean):[];
 if(!recipients.length||recipients.length>5||!recipients.every((email:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||typeof body.subject!=='string'||!body.subject||typeof body.html!=='string'||!body.html)return NextResponse.json({error:'Provide up to five valid recipients, a subject and a message'},{status:400});
 if(!rateLimit(context.actor.id||'admin','noremail',{limit:10,windowMs:3600000}).ok)return NextResponse.json({error:'Too many emails. Please try again later.'},{status:429});
 const jobs=[];for(const to of new Set<string>(recipients)){const job=await enqueue('RESEND_EMAIL',{to,subject:body.subject.slice(0,200),html:body.html.slice(0,100000)},{dedupeKey:'manual-mail:'+context.requestId+':'+to});jobs.push(job.id);}
 await activity('email.queued','SUCCESS','Custom email queued',{metadata:{recipients:jobs.length}});return NextResponse.json({success:true,queued:true,jobIds:jobs,message:'Email queued'},{status:202});
}
export const POST=withCrm(send,{route:'/api/noremail',method:'POST'});
