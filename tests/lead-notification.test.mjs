import test from 'node:test';
import assert from 'node:assert/strict';
import {notifyCabinLead} from '../domain/lead-notification.mjs';
const lead={name:'',phone:'+919036097877',cabin:'Ivory Atelier',reference:'TEST',createdAt:'2026-12-03',origin:'https://example.com'};
test('email delivery accepts explicit provider success and preserves phone and cabin',async()=>{let payload;const result=await notifyCabinLead('owner@example.com',lead,async(url,options)=>{assert.equal(url,'https://formsubmit.co/ajax/owner%40example.com');assert.equal(options.headers.Origin,lead.origin);assert.equal(options.headers.Referer,lead.origin+'/collections');payload=JSON.parse(options.body);return Response.json({success:'true'})});assert.equal(result.accepted,true);assert.equal(payload['Mobile number'],lead.phone);assert.equal(payload.Cabin,lead.cabin);assert.equal(payload.Name,'Not provided')});
test('provider rejection is not reported as accepted',async()=>{assert.equal((await notifyCabinLead('owner@example.com',lead,async()=>Response.json({success:false}))).accepted,false);assert.equal((await notifyCabinLead('owner@example.com',lead,async()=>new Response('',{status:503}))).accepted,false)});
test('email delivery failures do not throw after a lead has been saved',async()=>{assert.equal((await notifyCabinLead('owner@example.com',lead,async()=>{throw Error('network')})).accepted,false)});
test('missing recipient does not submit data to a mail service',async()=>{assert.equal((await notifyCabinLead('',lead,async()=>{throw Error('must not run')})).accepted,false)});
