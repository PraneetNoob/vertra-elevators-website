import { runtimeEnv,isAdmin,fail } from '../../_shared';
import {safeAttachmentName} from '../../../../domain/request-security.mjs';
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}) {
  if(!isAdmin(request))return fail('Owner sign-in required.',403);
  const {DB,BUCKET}=runtimeEnv();if(!DB||!BUCKET)return fail('Storage unavailable.',503);
  const {id}=await params;
  const row=await DB.prepare('SELECT plan_key,plan_name,plan_type FROM enquiries WHERE id=?').bind(id).first<{plan_key:string,plan_name:string,plan_type:string}>();
  if(!row||!row.plan_key)return fail('Plan not found.',404);
  const filename=safeAttachmentName(row.plan_name,row.plan_type);
  if(!filename)return fail('This historic attachment format is not available for download.',415);
  const file=await BUCKET.get(row.plan_key);if(!file)return fail('Plan not found.',404);
  return new Response(file.body,{headers:{'Content-Type':row.plan_type,'Content-Disposition':`attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"sandbox; default-src 'none'",'X-Content-Scan':'unscanned'}});
}
