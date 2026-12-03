import {runtimeEnv,sameOrigin,json,fail} from '../../_shared';
import {readJsonObject,RequestValidationError} from '../../../../domain/request-security.mjs';
import {readAccessToken,signAccessToken,twilioVerification,verificationConfigured} from '../../../../domain/cabin-access.mjs';
import {cookieValue,setAccessCookie,verificationLimit} from '../_verification';
export async function POST(request:Request){
  if(!sameOrigin(request))return fail('Please verify from the Vertra website.',403);
  const environment=runtimeEnv(),DB=environment.DB;
  if(!DB||!verificationConfigured(environment))return fail('Phone verification is unavailable. Please contact Vertra.',503);
  try{
    const ip=request.headers.get('cf-connecting-ip')||'unknown';
    if(!await verificationLimit(DB,'check-ip',ip,600000,20))return fail('Too many attempts. Please wait and request a new code.',429);
    const challenge=await readAccessToken(cookieValue(request,'challenge'),environment.VERTRA_SESSION_SECRET,'challenge');
    if(!challenge?.nonce||!challenge.providerId)return fail('Your code session has expired. Please request a new code.',401);
    const body=await readJsonObject(request,512);
    if(Object.keys(body).some(key=>key!=='code')||typeof body.code!=='string'||!/^\d{4,10}$/.test(body.code))return fail('Enter the verification code from your SMS.');
    if(!await verificationLimit(DB,'check-challenge',challenge.nonce,600000,5))return fail('Too many incorrect attempts. Please request a new code.',429);
    const result=await twilioVerification(environment,'check',{VerificationSid:challenge.providerId,Code:body.code});
    if(result.status!=='approved')return fail('That code is incorrect or expired. Please try again.',401);
    const id=challenge.nonce,reference='VC-'+id.toUpperCase();
    const profile={websiteVersion:2,intent:'Cabin customization',name:challenge.name,phone:challenge.phone,phoneVerified:true,verificationConsentAt:new Date().toISOString(),email:'',city:'',address:'',look:challenge.look,customCabin:null,stage:'Exploring',product:'Cabin customization',buildingType:'To discuss',role:'Customer',stops:null,priorities:[],shaft:{width:null,depth:null,basis:'Not requested'},notes:'Phone verified to customize a cabin.'};
    await DB.prepare('INSERT INTO enquiries (id,request_id,reference,created_at,details_json,plan_key,plan_name,plan_type,status) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,id,reference,new Date().toISOString(),JSON.stringify(profile),'','','','New').run();
    const expiresAt=Date.now()+8*60*60*1000,token=await signAccessToken({kind:'verified',name:challenge.name,phone:challenge.phone,exp:expiresAt},environment.VERTRA_SESSION_SECRET!);
    const response=json({verified:true,name:challenge.name,expiresAt});setAccessCookie(response,request,'verified',token,28800);setAccessCookie(response,request,'challenge','',0);return response;
  }catch(error){return fail(error instanceof RequestValidationError?error.message:'Verification could not be completed. Please request a new code or contact Vertra.',error instanceof RequestValidationError?error.status:502)}
}
