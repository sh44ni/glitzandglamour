import {AsyncLocalStorage} from 'node:async_hooks';
import type {Prisma} from '@prisma/client';
export type CrmActor={type:'STAFF'|'CUSTOMER'|'GUEST'|'KITTY'|'SYSTEM_JOB'|'EXTERNAL_PROVIDER';id?:string;email?:string;name?:string;devBadge?:boolean};
export type OperationContext={actor:CrmActor;requestId:string;action:string;ip?:string;sessionId?:string;operationId?:string;tx?:Prisma.TransactionClient;expectedVersions?:Record<string,number>;checkedVersions?:Set<string>;readVersions?:Record<string,number>;failure?:{error?:Error};primaryModels?:string[];pending?:Promise<unknown>[];committed?:{booking?:Record<string,unknown>}};
// Next can load route bundles and reload modules independently. The actor and
// transaction context must remain the same instance across those bundles.
const contextState=globalThis as typeof globalThis & {crmOperationContext?:AsyncLocalStorage<OperationContext>};
export const operationContext=contextState.crmOperationContext??=new AsyncLocalStorage<OperationContext>();
