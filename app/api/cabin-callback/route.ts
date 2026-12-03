import {notifyCabinLead} from '../../../domain/lead-notification.mjs';
import {runtimeEnv,sameOrigin,json,fail} from '../_shared';
import {readJsonObject,RequestValidationError} from '../../../domain/request-security.mjs';
import {normalizeIndianPhone} from '../../../domain/cabin-access.mjs';
import {looks} from '../../../domain/catalogue';
import {verificationLimit} from '../cabin-access/_verification';

export async function POST(request:Request){
 if(!sameOrigin(request))return fail('Please submit from the Vertra website.',403);
 const environment=runtimeEnv(),DB=environment.DB;if(!DB)return fail('We could not save your request. Please try again shortly.',503);
 try{
  if(!await verificationLimit(DB,'callback',request.headers.get('cf-connecting-ip')||'unknown',3600000,5))return fail('Please wait before submitting another request.',429);
  const body=await readJsonObject(request,2048),phone=normalizeIndianPhone(body.phone),name=typeof body.name==='string'?body.name.trim():'';
  if(!phone||name.length>100||/[\x00-\x1f\x7f]/.test(name)||body.consent!==true)return fail('Enter your mobile number and permission for us to call.');
  const look=looks.find(item=>item.id===body.look)?.id;
  if(!look)return fail('Please choose a cabin.');
  const id=crypto.randomUUID(),reference='CB-'+id.toUpperCase(),createdAt=new Date().toISOString();
  const details={name,phone,look,intent:'Cabin customization callback',phoneVerified:false,callbackConsentAt:createdAt,notes:'Customer requested a call to customize this cabin.'};
  await DB.prepare('INSERT INTO enquiries (id,request_id,reference,created_at,details_json,plan_key,plan_name,plan_type,status) VALUES (?,?,?,?,?,?,?,?,?)').bind(id,id,reference,createdAt,JSON.stringify(details),'','','','New').run();
  const recipients=[...new Set((environment.LEAD_NOTIFICATION_EMAIL||environment.ADMIN_EMAIL||'').split(',').map(value=>value.trim()).filter(Boolean))].slice(0,2);
  const notifications=await Promise.all(recipients.map(recipient=>notifyCabinLead(recipient,{name,phone,cabin:looks.find(item=>item.id===look)?.name||look,reference,createdAt,origin:new URL(request.url).origin})));
  const emailNotification={requested:recipients.length,accepted:notifications.filter(result=>result.accepted).length};
  try{await DB.prepare('UPDATE enquiries SET details_json=? WHERE id=?').bind(JSON.stringify({...details,emailNotification}),id).run()}catch{}
  return json({saved:true});
 }catch(error){return fail(error instanceof RequestValidationError?error.message:'Your request could not be saved. Please try again.',error instanceof RequestValidationError?error.status:500)}
}
