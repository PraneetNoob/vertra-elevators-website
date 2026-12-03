import { runtimeEnv,isAdmin,json,fail,sameOrigin } from '../_shared';
import { readJsonObject,RequestValidationError } from '../../../domain/request-security.mjs';
export async function GET(request:Request) {
  if(!isAdmin(request))return fail('Owner sign-in required.',403);
  const DB=runtimeEnv().DB;
  if(!DB)return fail('Database unavailable.',503);
  const result=await DB.prepare('SELECT id,reference,created_at,details_json,plan_name,status FROM enquiries ORDER BY created_at DESC LIMIT 500').all();
  return json({items:result.results.map(row=>({...row,details:JSON.parse(row.details_json as string),details_json:undefined}))});
}
export async function PATCH(request:Request) {
  if(!isAdmin(request)||!sameOrigin(request))return fail('Owner sign-in required.',403);
  let value:Record<string,unknown>;
  try { value=await readJsonObject(request); }
  catch(error) { return fail(error instanceof RequestValidationError?error.message:'Invalid update.',error instanceof RequestValidationError?error.status:400); }
  const {id,status}=value;
  if(typeof id!=='string'||typeof status!=='string'||!/^[a-f\d]{8}-[a-f\d]{4}-[1-8][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(id)||!['New','Contacted','Site review','Proposal shared','Closed'].includes(status))return fail('Invalid update.');
  const DB=runtimeEnv().DB;if(!DB)return fail('Database unavailable.',503);
  await DB.prepare('UPDATE enquiries SET status=? WHERE id=?').bind(status,id).run();
  return json({ok:true});
}

export async function DELETE(request:Request){
  if(!isAdmin(request)||!sameOrigin(request))return fail('Owner sign-in required.',403);
  const {DB,BUCKET}=runtimeEnv();if(!DB)return fail('Database unavailable.',503);
  try{
    const body=await readJsonObject(request,1024);
    if(Object.keys(body).some(key=>key!=='id')||typeof body.id!=='string'||!/^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i.test(body.id))return fail('Invalid contact.');
    const row=await DB.prepare('SELECT plan_key FROM enquiries WHERE id=?').bind(body.id).first<{plan_key:string}>();
    if(!row)return fail('Contact not found.',404);
    if(row.plan_key){if(!BUCKET)return fail('File storage unavailable.',503);await BUCKET.delete(row.plan_key)}
    await DB.prepare('DELETE FROM enquiries WHERE id=?').bind(body.id).run();
    return json({ok:true});
  }catch(error){return error instanceof RequestValidationError?fail(error.message,error.status):fail('The record could not be deleted. Please retry.',500)}
}
