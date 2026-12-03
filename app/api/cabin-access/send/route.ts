import {runtimeEnv,sameOrigin,json,fail} from '../../_shared';
import {readJsonObject,RequestValidationError} from '../../../../domain/request-security.mjs';
import {normalizeIndianPhone,verificationConfigured,signAccessToken,twilioVerification} from '../../../../domain/cabin-access.mjs';
import {looks} from '../../../../domain/catalogue';
import {setAccessCookie,verificationLimit} from '../_verification';
export async function POST(request:Request){
  if(!sameOrigin(request))return fail('Please verify from the Vertra website.',403);
  const environment=runtimeEnv(),DB=environment.DB;
  if(!DB||!verificationConfigured(environment))return fail('Phone verification is not connected yet. Please call or WhatsApp Vertra to customize your cabin.',503);
  try{
    const ip=request.headers.get('cf-connecting-ip')||'unknown';
    if(!await verificationLimit(DB,'send-minute',ip,60000,2)||!await verificationLimit(DB,'send-day',ip,86400000,12))return fail('Please wait before requesting another code.',429);
    const body=await readJsonObject(request,2048),phone=normalizeIndianPhone(body.phone),name=typeof body.name==='string'?body.name.trim():'';
    if(Object.keys(body).some(key=>!['name','phone','consent','look'].includes(key))||!phone||name.length<2||name.length>100||/[\x00-\x1f\x7f]/.test(name)||body.consent!==true)return fail('Enter your name, an Indian mobile number and consent to verification.');
    const look=typeof body.look==='string'&&looks.some(item=>item.id===body.look)?body.look:looks[0].id;
    if(!await verificationLimit(DB,'phone-send',phone,86400000,5))return fail('This number has reached its daily code limit. Please contact Vertra.',429);
    const result=await twilioVerification(environment,'send',{To:phone,Channel:'sms'});
    if(result.status!=='pending'||!/^VE[a-f\d]{32}$/i.test(result.sid||''))return fail('A verification code could not be requested. Please try again.',502);
    const token=await signAccessToken({kind:'challenge',name,phone,look,nonce:crypto.randomUUID(),providerId:result.sid,exp:Date.now()+600000},environment.VERTRA_SESSION_SECRET!);
    const response=json({sent:true,retryAfter:60});setAccessCookie(response,request,'challenge',token,600);return response;
  }catch(error){return fail(error instanceof RequestValidationError?error.message:'A code could not be sent. Please wait and try again, or contact Vertra.',error instanceof RequestValidationError?error.status:502)}
}
