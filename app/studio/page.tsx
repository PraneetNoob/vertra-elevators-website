import {redirect} from 'next/navigation';
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){const input=await searchParams,q=new URLSearchParams();for(const key of ['look','draft']){const value=input[key];if(typeof value==='string')q.set(key,value)}redirect('/collections'+(q.size?'?'+q:'') )}
