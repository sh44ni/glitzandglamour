import {createHash,timingSafeEqual} from 'node:crypto';

export const CRM_ACCOUNTS = [
  {email:'spitz760@gmail.com',name:'Spitz',devBadge:false},
  {email:'glitzandglamourstaff@gmail.com',name:'Studio staff',devBadge:false},
  {email:'jojanylavalle@icloud.com',name:'Jojany',devBadge:false},
  {email:'imzeeshankhann@gmail.com',name:'Zeeshan',devBadge:true},
] as const;
export const normalizeEmail=(email:unknown)=>typeof email==='string'?email.trim().toLowerCase():'';
export const allowedEmail=(email:unknown)=>CRM_ACCOUNTS.some(account=>account.email===normalizeEmail(email));
export const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
export function secureEqual(a:string,b:string){const left=Buffer.from(a),right=Buffer.from(b);return left.length===right.length&&timingSafeEqual(left,right);}
export function localCrm(){
  if(process.env.CRM_LOCAL_MODE!=='1')return false;
  const url=new URL(process.env.DATABASE_URL||'invalid:');
  if(url.hostname!=='127.0.0.1'||url.port!=='55433'||!/^\/glitz_crm_(fixture|restore|test)$/.test(url.pathname))throw new Error('Local CRM requires the disposable local database');
  return true;
}
export function crmConfig(){
  const local=localCrm();
  const required=(key:string)=>{const value=process.env[key];if(!value||value.length<32)throw new Error('CRM security configuration is incomplete: '+key);return value;};
  const origin=(key:string,fallback:string)=>{const url=new URL(process.env[key]||fallback);if(!local&&url.protocol!=='https:')throw new Error('CRM production origins require HTTPS');return url.origin;};
  return {local,adminOrigin:origin('CRM_ADMIN_ORIGIN','https://admin.glitzandglamours.com'),webOrigin:origin('CRM_WEB_ORIGIN','https://www.glitzandglamours.com'),apiOrigin:origin('CRM_API_ORIGIN','https://api.glitzandglamours.com'),
    pepper:required('CRM_CHALLENGE_PEPPER'),outboxKey:required('CRM_OUTBOX_KEY'),originSecret:required('CRM_ORIGIN_SECRET'),
    sessionCookie:local?'gg_crm_local_session':'__Host-gg_crm_session',flowCookie:local?'gg_crm_local_flow':'__Host-gg_crm_flow'};
}
