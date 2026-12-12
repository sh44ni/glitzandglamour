import {principal,adminHost} from './crm/session';
import {operationContext} from './crm/context';
export async function isAdminRequest(request:Request):Promise<boolean>{
  if(!adminHost(request))return false;
  if(operationContext.getStore()?.actor.type==='STAFF')return true;
  return Boolean(await principal(request));
}
