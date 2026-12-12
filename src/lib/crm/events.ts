import {randomUUID} from 'node:crypto';
import {prisma} from '../prisma';
import {operationContext} from './context';
export async function activity(action:string,outcome:string,summary:string,extra:{entityType?:string;entityId?:string;severity?:string;sourceKey?:string;metadata?:Record<string,string|number|boolean|null>}={}){
  const context=operationContext.getStore(),actor=context?.actor;
  return prisma.activityEvent.create({data:{actorType:actor?.type||'SYSTEM_JOB',actorId:actor?.id,actorEmail:actor?.email,actorName:actor?.name,requestId:context?.requestId||randomUUID(),action,outcome,summary,...extra}});
}
