import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeIndianPhone,signAccessToken,readAccessToken,verificationConfigured,twilioVerification} from '../domain/cabin-access.mjs';

const secret='test-signing-secret-only-12345678901234567890';
const now=1_800_000_000_000;
const profile={kind:'verified',name:'Test customer',phone:'+919876543210',exp:now+8*60*60*1000};
const env={TWILIO_API_KEY_SID:'SK'+'a'.repeat(32),TWILIO_API_KEY_SECRET:'test-api-secret-only',TWILIO_VERIFY_SERVICE_SID:'VA'+'b'.repeat(32),VERTRA_SESSION_SECRET:secret};

test('Indian mobile numbers are normalized without accepting other countries or ambiguous inputs',()=>{
  for(const value of ['9876543210','+91 98765 43210','919876543210','(98765) 43210'])assert.equal(normalizeIndianPhone(value),'+919876543210');
  for(const value of [null,9876543210,'+1 9876543210','1234567890','+91<script>9876543210','0'.repeat(31)])assert.equal(normalizeIndianPhone(value),null);
});

test('access tokens require the original HMAC key, payload and signature',async()=>{
  const token=await signAccessToken(profile,secret);
  assert.deepEqual(await readAccessToken(token,secret,'verified',now),profile);
  assert.equal(await readAccessToken(token,secret+'wrong','verified',now),null);
  const [body,signature]=token.split('.');
  const changedBody=(body[0]==='A'?'B':'A')+body.slice(1);
  const changedSignature=(signature[0]==='A'?'B':'A')+signature.slice(1);
  assert.equal(await readAccessToken(changedBody+'.'+signature,secret,'verified',now),null);
  assert.equal(await readAccessToken(body+'.'+changedSignature,secret,'verified',now),null);
});

test('challenge tokens cannot be promoted into verified sessions',async()=>{
  const challenge={...profile,kind:'challenge',exp:now+600000,nonce:'test-challenge',providerId:'VE'+'c'.repeat(32)};
  const token=await signAccessToken(challenge,secret);
  assert.deepEqual(await readAccessToken(token,secret,'challenge',now),challenge);
  assert.equal(await readAccessToken(token,secret,'verified',now),null);
  assert.equal(await readAccessToken(await signAccessToken(profile,secret),secret,'challenge',now),null);
});

test('signature encoding rejects whitespace, padding and equivalent noncanonical tail bits',async()=>{
  const token=await signAccessToken(profile,secret),[body,signature]=token.split('.');
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const tail=alphabet.indexOf(signature.at(-1));
  const noncanonical=signature.slice(0,-1)+alphabet[tail+1];
  const decode=value=>atob(value.replaceAll('-','+').replaceAll('_','/'));
  assert.equal(decode(noncanonical),decode(signature));
  for(const variant of [signature+'=',signature.slice(0,2)+' '+signature.slice(2),noncanonical])assert.equal(await readAccessToken(body+'.'+variant,secret,'verified',now),null);
});

test('expired, unbounded or malformed claims fail closed',async()=>{
  for(const change of [{exp:now},{exp:now-1},{exp:now+10*60*60*1000},{exp:'tomorrow'},{phone:'+15555555555'},{name:''}]){
    const token=await signAccessToken({...profile,...change},secret);
    assert.equal(await readAccessToken(token,secret,'verified',now),null);
  }
  for(const token of [undefined,'', 'not-a-token','x.y.z','.abc','a.','a'.repeat(3001)])assert.equal(await readAccessToken(token,secret,'verified',now),null);
  assert.equal(await readAccessToken(await signAccessToken(profile,secret),undefined,'verified',now),null);
  await assert.rejects(signAccessToken(profile,'short'),/unavailable/);
});

test('OTP stays disabled until every provider and signing setting is present',async()=>{
  assert.equal(verificationConfigured(env),true);
  for(const key of Object.keys(env))assert.equal(verificationConfigured({...env,[key]:undefined}),false);
  assert.equal(verificationConfigured({...env,TWILIO_API_KEY_SID:'AC'+'a'.repeat(32)}),false);
  let called=false;
  await assert.rejects(twilioVerification({},'send',{To:profile.phone},async()=>{called=true;throw Error('must not send')}),/not connected/);
  assert.equal(called,false);
});

test('provider send uses authenticated server-side form data and the expected service URL',async()=>{
  let called=0;
  const result=await twilioVerification(env,'send',{To:profile.phone,Channel:'sms'},async(url,options)=>{
    called++;
    assert.equal(url,'https://verify.twilio.com/v2/Services/'+env.TWILIO_VERIFY_SERVICE_SID+'/Verifications');
    assert.equal(options.method,'POST');
    assert.equal(options.headers.Authorization,'Basic '+btoa(env.TWILIO_API_KEY_SID+':'+env.TWILIO_API_KEY_SECRET));
    assert.equal(options.headers['Content-Type'],'application/x-www-form-urlencoded');
    assert.equal(options.body.get('To'),profile.phone);
    assert.equal(options.body.get('Channel'),'sms');
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json({status:'pending',sid:'VE'+'c'.repeat(32)});
  });
  assert.equal(called,1);
  assert.equal(result.status,'pending');
});

test('provider check sends the server-issued VerificationSid; pending is never rewritten to approved',async()=>{
  const verificationSid='VE'+'c'.repeat(32);
  const result=await twilioVerification(env,'check',{VerificationSid:verificationSid,Code:'123456'},async(url,options)=>{
    assert.match(url,/\/VerificationCheck$/);
    assert.equal(options.body.get('VerificationSid'),verificationSid);
    assert.equal(options.body.get('Code'),'123456');
    assert.equal(options.body.has('To'),false);
    return Response.json({status:'pending'});
  });
  assert.equal(result.status,'pending');
  assert.notEqual(result.status,'approved');
});

test('provider rejection and bad responses fail without exposing provider response details',async()=>{
  await assert.rejects(twilioVerification(env,'check',{},async()=>new Response('private provider detail',{status:401})),error=>/could not be completed/.test(error.message)&&!error.message.includes('private provider detail'));
  await assert.rejects(twilioVerification(env,'send',{},async()=>new Response('rate detail',{status:429})),/Too many attempts/);
  await assert.rejects(twilioVerification(env,'check',{},async()=>new Response('not-json',{status:200})));
  await assert.rejects(twilioVerification(env,'send',{},async()=>{throw Error('offline')}),/offline/);
});
