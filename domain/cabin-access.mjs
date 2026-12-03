/** Portable verification primitives: Web Crypto + Web APIs, no hosting-specific imports. */
export function normalizeIndianPhone(value) {
  if (typeof value !== 'string' || value.length > 30) return null;
  const compact=value.replace(/[\s()-]/g,'');
  const local=compact.startsWith('+91')?compact.slice(3):compact.startsWith('91')&&compact.length===12?compact.slice(2):compact;
  return /^[6-9]\d{9}$/.test(local)?'+91'+local:null;
}
const encoder=new TextEncoder();
function encode(bytes){return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
function decode(value){if(!/^[A-Za-z0-9_-]+$/.test(value))throw Error('Invalid token encoding.');const bytes=Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));if(encode(bytes)!==value)throw Error('Noncanonical token encoding.');return bytes}
async function key(secret){if(typeof secret!=='string'||secret.length<32)throw Error('Verification signing is unavailable.');return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
export async function signAccessToken(payload,secret){const body=encode(encoder.encode(JSON.stringify(payload)));const signature=await crypto.subtle.sign('HMAC',await key(secret),encoder.encode(body));return body+'.'+encode(new Uint8Array(signature))}
export async function readAccessToken(token,secret,kind,now=Date.now()){
  try{if(typeof token!=='string'||token.length>3000)return null;const [body,signature,...rest]=token.split('.');if(!body||!signature||rest.length)return null;
    const signatureBytes=decode(signature);if(signatureBytes.length!==32||!await crypto.subtle.verify('HMAC',await key(secret),signatureBytes,encoder.encode(body)))return null;
    const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(body)));
    if(value.kind!==kind||!Number.isSafeInteger(value.exp)||value.exp<=now||value.exp>now+9*60*60*1000||!normalizeIndianPhone(value.phone)||typeof value.name!=='string'||value.name.length<2||value.name.length>100)return null;
    return value;
  }catch{return null}
}
export function verificationConfigured(env){return /^SK[a-f\d]{32}$/i.test(env.TWILIO_API_KEY_SID||'')&&typeof env.TWILIO_API_KEY_SECRET==='string'&&env.TWILIO_API_KEY_SECRET.length>=16&&/^VA[a-f\d]{32}$/i.test(env.TWILIO_VERIFY_SERVICE_SID||'')&&typeof env.VERTRA_SESSION_SECRET==='string'&&env.VERTRA_SESSION_SECRET.length>=32}

/** Only a provider-confirmed approval may unlock customization. */
export async function twilioVerification(env,action,fields,send=fetch){
  if(!verificationConfigured(env))throw Error('Phone verification is not connected yet. Please contact Vertra.');
  const response=await send('https://verify.twilio.com/v2/Services/'+env.TWILIO_VERIFY_SERVICE_SID+'/'+(action==='send'?'Verifications':'VerificationCheck'),{
    method:'POST',headers:{Authorization:'Basic '+btoa(env.TWILIO_API_KEY_SID+':'+env.TWILIO_API_KEY_SECRET),'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams(fields),signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)throw Error(response.status===429?'Too many attempts. Please wait before trying again.':'Verification could not be completed. Please request a new code or contact Vertra.');
  return response.json();
}
