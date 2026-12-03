import {runtimeEnv} from '../_shared';
import {readAccessToken} from '../../../domain/cabin-access.mjs';

export function cookieName(request:Request,kind:'challenge'|'verified') {return (new URL(request.url).protocol==='https:'?'__Host-':'')+'vertra-cabin-'+kind}
export function cookieValue(request:Request,kind:'challenge'|'verified'){return request.headers.get('cookie')?.split(';').map(part=>part.trim()).find(part=>part.startsWith(cookieName(request,kind)+'='))?.split('=').slice(1).join('=')}
export function setAccessCookie(response:Response,request:Request,kind:'challenge'|'verified',value:string,seconds:number){response.headers.append('Set-Cookie',cookieName(request,kind)+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+seconds+(new URL(request.url).protocol==='https:'?'; Secure':''))}
export async function accessSession(request:Request){return readAccessToken(cookieValue(request,'verified'),runtimeEnv().VERTRA_SESSION_SECRET,'verified')}

/** Shared SQL counters survive Worker restarts; phone/IP values are hashed before storage. */
export async function verificationLimit(DB:D1Database,label:string,value:string,windowMs:number,maximum:number){
  const now=Date.now(),bucket=Math.floor(now/windowMs),digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(label+':'+bucket+':'+value));
  const key='otp:'+Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  await DB.prepare('DELETE FROM submission_limits WHERE expires_at < ?').bind(new Date(now).toISOString()).run();
  const row=await DB.prepare('INSERT INTO submission_limits (key,count,expires_at) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(key,new Date((bucket+1)*windowMs).toISOString()).first<{count:number}>();
  return !!row&&row.count<=maximum;
}
