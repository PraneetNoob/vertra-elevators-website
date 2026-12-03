import { headers } from 'next/headers';
import { env } from 'cloudflare:workers';
import Manage from './view';
import {isTrustedOwner} from '../../domain/request-security.mjs';
export const metadata={title:'Owner workspace',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function ManagePage(){
  const h=await headers();
  const signed=!!h.get('oai-authenticated-user-id');
  const owner=isTrustedOwner(h,env.ADMIN_EMAIL);
  if(!owner)return <main className="owner-gate"><a className="brand" href="/">VERTRA<span>ELEVATORS</span></a><h1>Customer enquiries</h1><p>This area is reserved for the Vertra site owner.</p><a className="primary" target="_top" href={signed?'/signout-with-chatgpt?return_to=/manage':'/signin-with-chatgpt?return_to=/manage'}>{signed?'Switch account':'Sign in with ChatGPT'} →</a></main>;
  return <Manage/>;
}
