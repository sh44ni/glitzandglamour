import {handlers} from '@/auth';
import {withPublicOperation} from '@/lib/crm/operation';
export const GET=withPublicOperation(handlers.GET,{route:'/api/auth/[...nextauth]',method:'GET'});
export const POST=withPublicOperation(handlers.POST,{route:'/api/auth/[...nextauth]',method:'POST'});
