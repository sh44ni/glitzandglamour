import {createHash} from 'node:crypto';
import {localCrm} from './config';
/** Range screening discloses only a five-character SHA-1 prefix, never a password.
 * Local fixtures use deterministic checks and never contact an external service. */
export async function compromisedPassword(password:string):Promise<'CLEAR'|'COMPROMISED'|'UNAVAILABLE'>{
  if(localCrm())return /password|qwerty|123456|letmein/i.test(password)?'COMPROMISED':'CLEAR';
  const hash=createHash('sha1').update(password,'utf8').digest('hex').toUpperCase();
  try{
    const response=await fetch('https://api.pwnedpasswords.com/range/'+hash.slice(0,5),{headers:{'Add-Padding':'true','User-Agent':'Glitz-CRM-Security'},cache:'no-store',signal:AbortSignal.timeout(4000)});
    if(!response.ok)return 'UNAVAILABLE';
    const lines=(await response.text()).split(/\r?\n/);
    return lines.some(line=>{const [suffix,count]=line.trim().split(':');return suffix===hash.slice(5)&&Number(count)>0;})?'COMPROMISED':'CLEAR';
  }catch{return 'UNAVAILABLE';}
}
