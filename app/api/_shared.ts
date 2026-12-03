import { env } from 'cloudflare:workers';
import {isSameOrigin,isTrustedOwner} from '../../domain/request-security.mjs';
export const runtimeEnv=()=>env as Cloudflare.Env;
export function isAdmin(request:Request) {
  return isTrustedOwner(request.headers,env.ADMIN_EMAIL);
}
export const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export function sameOrigin(request:Request) {
  return isSameOrigin(request);
}
export const fail=(message:string,status=400)=>json({error:message},status);
