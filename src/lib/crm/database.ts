import {Prisma,PrismaClient} from '@prisma/client';
import {randomUUID} from 'node:crypto';
import {operationContext,type OperationContext} from './context';
import {CrmConflict} from './contracts';

const state=globalThis as typeof globalThis & {crmBasePrisma?:PrismaClient};
export const basePrisma=state.crmBasePrisma??=new PrismaClient({log:[]});
const operationSymbol=Symbol('crm-prisma-operation');
type DbClient=Prisma.TransactionClient;
type Executable={ [operationSymbol]:(client:DbClient)=>Promise<unknown> };
const modelNames=new Set(Prisma.dmmf.datamodel.models.map(m=>m.name.charAt(0).toLowerCase()+m.name.slice(1)));
const models=new Map(Prisma.dmmf.datamodel.models.map(m=>[m.name.charAt(0).toLowerCase()+m.name.slice(1),m]));
function fallback():OperationContext{return {actor:{type:'SYSTEM_JOB',name:'Backend operation'},requestId:randomUUID(),action:'backend.operation'};}
export async function atomic<T>(work:(client:DbClient)=>Promise<T>,options?:{isolationLevel?:Prisma.TransactionIsolationLevel;timeout?:number}):Promise<T>{
  const context=operationContext.getStore()||fallback();
  if(context.tx)return work(context.tx);
  const previousBooking=context.committed?.booking;
  try{return await basePrisma.$transaction(async tx=>{
    await tx.$queryRaw`SELECT set_config('crm.actor',${JSON.stringify(context.actor)},true), set_config('crm.request_id',${context.requestId},true), set_config('crm.action',${context.action},true)`;
    return operationContext.run({...context,tx},()=>work(tx));
  },{maxWait:5000,timeout:options?.timeout||15_000,isolationLevel:options?.isolationLevel});
  }catch(error){
    // A serialization failure definitively rolls back the transaction. For an
    // ambiguous connection failure retain the booking reference so the public
    // operation can attempt saved-booking recovery instead of inviting a retry.
    if(context.committed&&error&&typeof error==='object'&&'code' in error&&error.code==='P2034')context.committed.booking=previousBooking;
    throw error;
  }
}
async function invoke(client:DbClient,model:string,method:string,args:unknown[]):Promise<unknown>{
  const delegate=(client as unknown as Record<string,Record<string,(...a:unknown[])=>Promise<unknown>>>)[model];
  const definition=models.get(model),context=operationContext.getStore(),input=(args[0]||{}) as {where?:unknown;select?:Record<string,unknown>};
  const versioned=definition?.fields.some(f=>f.name==='version');
  if(context?.actor.type==='STAFF'&&versioned&&context.primaryModels?.includes(definition!.name)&&/^(update|delete|upsert)/.test(method)){
    const rows=method.endsWith('Many')?await delegate.findMany({where:input.where,select:{id:true,version:true}}):[await delegate.findUnique({where:input.where,select:{id:true,version:true}})];
    for(const item of rows as ({id:string;version:number}|null)[]){if(!item)continue;const key=definition!.name+':'+item.id;if(context.checkedVersions?.has(key))continue;const expected=context.expectedVersions?.[key];const conflict=expected===undefined?new CrmConflict('Refresh this record before changing it; its version is missing.',428):expected!==item.version?new CrmConflict():null;if(conflict){if(context.failure)context.failure.error=conflict;throw conflict;}context.checkedVersions?.add(key);}
  }
  let values=args;
  if(context?.actor.type==='STAFF'&&versioned&&input.select&&/^(find|create|update|upsert)/.test(method))values=[{...input,select:{...input.select,id:true,version:true}},...args.slice(1)];
  let result:unknown;try{result=await delegate[method](...values);}catch(error){
    // ORM exception messages can embed entire submitted records. Preserve the
    // machine-readable error code without leaking health forms or credentials
    // through legacy handlers that log caught errors.
    const code=error&&typeof error==='object'&&'code' in error?String(error.code):'DATABASE_ERROR';
    const safe=Object.assign(new Error('Database operation failed ('+code+')'),{code});
    if(context?.failure&&code==='P2034')context.failure.error=safe;throw safe;
  }
  if(context?.committed&&model==='booking'&&method==='create'&&result&&typeof result==='object'){
    context.committed.booking=result as Record<string,unknown>;
    if(context.operationId)await client.idempotencyRecord.update({where:{id:context.operationId},data:{state:'COMMITTED',response:{bookingId:String(context.committed.booking.id)}}});
  }
  if(context?.actor.type!=='STAFF'||!definition)return result;
  const decorate=(value:unknown,name:string):unknown=>{
    if(Array.isArray(value))return value.map(row=>decorate(row,name));
    if(!value||typeof value!=='object'||value instanceof Date)return value;
    const object=value as Record<string,unknown>,meta=Prisma.dmmf.datamodel.models.find(m=>m.name===name),output={...object};
    if(typeof object.id==='string'&&typeof object.version==='number'){output.__crmEntity=name;if(context?.readVersions)context.readVersions[name+':'+object.id]=object.version;}
    for(const field of meta?.fields||[])if(field.kind==='object'&&object[field.name])output[field.name]=decorate(object[field.name],field.type);
    return output;
  };
  return decorate(result,definition.name);
}
function lazy(model:string,method:string,args:unknown[]){
  const captured=operationContext.getStore();
  let promise:Promise<unknown>|undefined;
  const execute=(tx?:DbClient)=>{
    if(promise)return promise;
    const run=()=>{
      if(tx)return invoke(tx,model,method,args);
      const context=operationContext.getStore();if(context?.tx)return invoke(context.tx,model,method,args);
      if(/^(create|update|delete|upsert)/.test(method)){
        const data=(args[0] as {data?:Record<string,unknown>}|undefined)?.data;
        const kitty=context&&((model==='chatMessage'&&data?.role==='assistant')||(model==='booking'&&data?.bookingChannel==='HELLO_KITTY'));
        return kitty?operationContext.run({...context,actor:{type:'KITTY',name:'Kitty'}},()=>atomic(client=>invoke(client,model,method,args))):atomic(client=>invoke(client,model,method,args));
      }
      return invoke(basePrisma as unknown as DbClient,model,method,args);
    };
    return promise=captured&&!operationContext.getStore()?operationContext.run(captured,run):run();
  };
  return {[Symbol.toStringTag]:'PrismaPromise',[operationSymbol]:(tx:DbClient)=>execute(tx),then:(resolve:((v:unknown)=>unknown)|undefined,reject:((e:unknown)=>unknown)|undefined)=>execute().then(resolve,reject),catch:(reject:(e:unknown)=>unknown)=>execute().catch(reject),finally:(callback:()=>void)=>execute().finally(callback)};
}
const delegates=new Map<string,object>();
export const auditedPrisma=new Proxy(basePrisma,{
  get(target,key){
    if(key==='$transaction')return (work:Executable[]|((client:PrismaClient)=>Promise<unknown>),options?:{isolationLevel?:Prisma.TransactionIsolationLevel;timeout?:number})=>atomic(async tx=>{
      if(typeof work==='function')return work(auditedPrisma);
      const values=[];for(const item of work){if(!item?.[operationSymbol])throw new Error('Transactions require lazy database operations');values.push(await item[operationSymbol](tx));}return values;
    },options);
    if(typeof key==='string'&&modelNames.has(key)){
      if(!delegates.has(key))delegates.set(key,new Proxy({}, {get:(_,method)=>typeof method==='string'?(...args:unknown[])=>lazy(key,method,args):undefined}));
      return delegates.get(key);
    }
    const context=operationContext.getStore();const owner=context?.tx&&['$queryRaw','$queryRawUnsafe','$executeRaw','$executeRawUnsafe'].includes(String(key))?context.tx:target;
    const value=Reflect.get(owner,key);return typeof value==='function'?value.bind(owner):value;
  }
}) as PrismaClient;
