import {createHmac,timingSafeEqual} from 'node:crypto';
export const PUBLISHED_TAGS=['published-data','services','blogs','reviews','review-stats','slider','events'] as const;
export function signRevalidation(body:string,timestamp:string,secret:string){return createHmac('sha256',secret).update(timestamp+'.'+body).digest('hex');}
export function validateRevalidation(body:string,timestamp:string,signature:string,secret:string,now=Date.now()){
 if(!secret||secret.length<32||!/^\d{13}$/.test(timestamp)||Math.abs(now-Number(timestamp))>300000||!/^\w{64}$/.test(signature))return false;
 const expected=signRevalidation(body,timestamp,secret);return timingSafeEqual(Buffer.from(expected),Buffer.from(signature));
}
