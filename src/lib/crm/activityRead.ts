import {prisma} from '../prisma';
import {CRM_ACCOUNTS} from './config';
import type {Prisma} from '@prisma/client';
import {dateBoundary} from './time';
import {activityAreas,actionPhrases,recordLabel} from './activityLabels';
export async function readActivity(query:URLSearchParams,limit=50){
  const actor=query.get('actor')?.slice(0,254),entityType=query.get('entityType')?.slice(0,80),entityId=query.get('entityId')?.slice(0,100),action=query.get('action')?.slice(0,100),outcome=query.get('outcome'),severity=query.get('severity');
  const zone=query.get('zone')||'America/Los_Angeles';new Intl.DateTimeFormat('en-US',{timeZone:zone});
  const from=query.get('from')?dateBoundary(query.get('from')!,zone):undefined,to=query.get('to')?dateBoundary(query.get('to')!,zone,/^\d{4}-\d{2}-\d{2}$/.test(query.get('to')!)):undefined;
  if((from&&Number.isNaN(+from))||(to&&Number.isNaN(+to)))throw new Error('Invalid date range');
  const occurredAt={...(from?{gte:from}:{}),...(to?{lt:to}:{})};
  const common={...(actor?{actorEmail:actor}:{}),...(query.get('actorType')?{actorType:query.get('actorType')!}:{}),...(entityType?{entityType}:{}),...(entityId?{entityId}:{}),...(action?{action:{contains:action,mode:'insensitive' as const}}:{}),occurredAt};
  const area=activityAreas.find(value=>value.key===query.get('area'));
  const areaCondition=area?{OR:[{entityType:{in:[...area.models]}},...(area.key==='reviews'?[{action:{startsWith:'reviews.'}}]:[]),...(area.key==='team'?[{action:{startsWith:'auth.'}}]:[])]}:{};
  const text=query.get('q')?.trim().slice(0,120);
  const matchingActions=text?Object.entries(actionPhrases).filter(([key,label])=>(key+' '+label).toLowerCase().includes(text.toLowerCase())).map(([key])=>key):[];
  const matchingModels=text?activityAreas.flatMap(value=>[...value.models]).filter(model=>recordLabel(model).toLowerCase().includes(text.toLowerCase())):[];
  const searchOr=text?[{action:{contains:text,mode:'insensitive'}},{actorName:{contains:text,mode:'insensitive'}},{actorEmail:{contains:text,mode:'insensitive'}},...(matchingActions.length?[{action:{in:matchingActions}}]:[]),...(matchingModels.length?[{entityType:{in:matchingModels}}]:[])]:[];
  const auditSearch=searchOr.length?{OR:searchOr}:{};
  const systemSearch=searchOr.length?{OR:[...searchOr,{summary:{contains:text,mode:'insensitive'}}]}:{};
  let cursorCondition={};const cursor=query.get('cursor');if(cursor){const [stamp,id]=cursor.split('|'),date=new Date(stamp);if(!id||Number.isNaN(+date))throw new Error('Invalid activity cursor');cursorCondition={OR:[{occurredAt:{lt:date}},{occurredAt:date,id:{lt:id}}]};}
  const [audit,system]=await Promise.all([
    outcome&&outcome!=='SUCCESS'||severity&&severity!=='INFO'?[]:prisma.auditEvent.findMany({where:{AND:[common,cursorCondition,areaCondition,auditSearch]} as Prisma.AuditEventWhereInput,orderBy:[{occurredAt:'desc'},{id:'desc'}],take:limit+1}),
    prisma.activityEvent.findMany({where:{AND:[{...common,...(outcome?{outcome}:{}),...(severity?{severity}:{})},cursorCondition,areaCondition,systemSearch]} as Prisma.ActivityEventWhereInput,orderBy:[{occurredAt:'desc'},{id:'desc'}],take:limit+1}),
  ]);
  const events=[...audit.map(row=>({...row,kind:'CHANGE',outcome:'SUCCESS',severity:'INFO',summary:row.action.replaceAll('.',' ').replaceAll('_',' '),devBadge:row.actorEmail==='imzeeshankhann@gmail.com'})),...system.map(row=>({...row,kind:'ACTIVITY',devBadge:row.actorEmail==='imzeeshankhann@gmail.com'}))].sort((a,b)=>b.occurredAt.getTime()-a.occurredAt.getTime()||b.id.localeCompare(a.id));
  const accounts=await prisma.adminUser.findMany({where:{email:{in:CRM_ACCOUNTS.map(a=>a.email)}},select:{email:true,name:true,devBadge:true},orderBy:{name:'asc'}});
  const selected=events.slice(0,limit),last=selected.at(-1);return {events:selected,nextCursor:events.length>limit&&last?last.occurredAt.toISOString()+'|'+last.id:null,accounts};
}
