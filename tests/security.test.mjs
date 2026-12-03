import test from 'node:test';
import assert from 'node:assert/strict';
import {isSameOrigin,isTrustedOwner,readJsonObject,RequestValidationError,safeAttachmentName,retiredEnquiryResponse} from '../domain/request-security.mjs';
import {withSecurityHeaders} from '../domain/security-headers.mjs';

const origin='https://vertra.example';
const jsonRequest=(body,headers={})=>new Request(origin+'/api/manage',{method:'PATCH',headers:{'content-type':'application/json',...headers},body});
const failsWith=status=>error=>error instanceof RequestValidationError&&error.status===status;

test('origin gate rejects missing, opaque and sibling origins',()=>{
  assert.equal(isSameOrigin(new Request(origin)),false);
  for(const value of ['null','https://evil.example','https://vertra.example.evil.test','http://vertra.example'])assert.equal(isSameOrigin(new Request(origin,{headers:{origin:value}})),false);
  assert.equal(isSameOrigin(new Request(origin+'/api/manage',{headers:{origin}})),true);
});

test('trusted owner identity fails closed for missing configuration and non-owner users',()=>{
  const signed=new Headers({'oai-authenticated-user-id':'user-id','oai-authenticated-user-email':'Owner@Example.test'});
  assert.equal(isTrustedOwner(signed,undefined),false);
  assert.equal(isTrustedOwner(signed,'another@example.test'),false);
  assert.equal(isTrustedOwner(new Headers({'oai-authenticated-user-email':'owner@example.test'}),'owner@example.test'),false);
  assert.equal(isTrustedOwner(new Headers({'oai-authenticated-user-id':'  ','oai-authenticated-user-email':'owner@example.test'}),'owner@example.test'),false);
  assert.equal(isTrustedOwner(signed,'owner@example.test'),true);
});

test('small JSON parser rejects malformed JSON, non-objects and wrong types with controlled errors',async()=>{
  assert.deepEqual(await readJsonObject(jsonRequest('{"status":"Closed"}')),{status:'Closed'});
  for(const body of ['{','null','[]','"hello"'])await assert.rejects(readJsonObject(jsonRequest(body)),failsWith(400));
  await assert.rejects(readJsonObject(jsonRequest('{}',{'content-type':'text/plain'})),failsWith(415));
  await assert.rejects(readJsonObject(jsonRequest(new Uint8Array([0xff]))),failsWith(400));
});

test('actual streamed byte ceiling is enforced with missing or dishonest Content-Length',async()=>{
  await assert.rejects(readJsonObject(jsonRequest('{"x":"'+'a'.repeat(60)+'"}'),32),failsWith(413));
  await assert.rejects(readJsonObject(jsonRequest('{"x":"'+'a'.repeat(60)+'"}',{'content-length':'2'}),32),failsWith(413));
  let cancelled=false;
  const stream=new ReadableStream({pull(controller){controller.enqueue(new Uint8Array(40));},cancel(){cancelled=true;}});
  const request=new Request(origin,{method:'POST',headers:{'content-type':'application/json'},body:stream,duplex:'half'});
  await assert.rejects(readJsonObject(request,32),failsWith(413));
  assert.equal(cancelled,true);
});

test('historic download extension comes only from the accepted MIME allowlist',()=>{
  assert.equal(safeAttachmentName('../../building.exe','application/pdf'),'unscanned-building.pdf');
  assert.equal(safeAttachmentName('C:\\uploads\\drawing.js','image/png'),'unscanned-drawing.png');
  assert.equal(safeAttachmentName('photo.html','image/jpeg'),'unscanned-photo.jpg');
  assert.equal(safeAttachmentName('x.html','text/html'),null);
  const filename=safeAttachmentName('..\r\nContent-Type: text/html\u202e.exe','application/pdf');
  assert.match(filename,/^unscanned-[A-Za-z0-9 ._-]+\.pdf$/);
  assert.ok(!filename.includes('\r')&&!filename.includes('\n'));
});

test('retired enquiry endpoint returns contact guidance instead of accepting uploads',async()=>{
  const response=retiredEnquiryResponse();
  assert.equal(response.status,410);
  assert.equal(response.headers.get('cache-control'),'no-store');
  const data=await response.json();
  assert.equal(data.phone,'+919036097877');
  assert.equal(data.whatsapp,'https://wa.me/919036097877');
  assert.match(data.error,/uploads are no longer available/);
});

test('security headers preserve session cookies, streams and existing attachment CSP',async()=>{
  const headers=new Headers({'content-type':'text/html'});
  headers.append('set-cookie','one=1; HttpOnly; Secure');
  headers.append('set-cookie','two=2; HttpOnly; Secure');
  const response=withSecurityHeaders(new Response('hello',{headers}),new Request(origin+'/manage'));
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  assert.equal(response.headers.get('x-content-type-options'),'nosniff');
  assert.equal(response.headers.getSetCookie().length,2);
  assert.match(response.headers.get('content-security-policy-report-only'),/worker-src 'self' blob:/);
  assert.equal(response.headers.get('content-security-policy'),null);
  assert.equal(await response.text(),'hello');
  const file=withSecurityHeaders(new Response('file',{headers:{'content-security-policy':"sandbox; default-src 'none'"}}),new Request(origin+'/api/plan/id'));
  assert.equal(file.headers.get('content-security-policy'),"sandbox; default-src 'none'");
});

test('HSTS is limited to HTTPS and does not enable a preload or shared-domain subdomain policy',()=>{
  const https=withSecurityHeaders(new Response(),new Request(origin));
  assert.equal(https.headers.get('strict-transport-security'),'max-age=31536000');
  const local=withSecurityHeaders(new Response(),new Request('http://localhost:5173/'));
  assert.equal(local.headers.get('strict-transport-security'),null);
});
