import assert from 'node:assert/strict';
import {test} from 'node:test';
import {parseSupportRequest,deliverSupport} from '../src/server/support.js';
const input={name:'Test customer',email:'test@example.com',subject:'QA',message:'A valid support message.'};
test('support excludes invalid, injected and honeypot messages',()=>{assert.ok(parseSupportRequest(input));assert.equal(parseSupportRequest({...input,email:'invalid'}),null);assert.equal(parseSupportRequest({...input,subject:'bad\nBcc: other'}),null);assert.equal(parseSupportRequest({...input,website:'bot'}),null);assert.equal(parseSupportRequest({...input,message:'short'}),null);});
test('support sends only to configured owner and uses visitor email for reply',async()=>{const req:typeof fetch=async(_url,init)=>{const body=JSON.parse(init!.body as string);assert.deepEqual(body.to,['owner@example.com']);assert.equal(body.reply_to,input.email);assert.equal(body.text.includes(input.message),true);return new Response(JSON.stringify({id:'sent-123'}),{status:200})};assert.equal(await deliverSupport(input,{key:'test',from:'sender@example.com',to:'owner@example.com'},req),'sent-123');});
test('support does not report a failed or unconfirmed delivery as success',async()=>{for(const status of [400,429,500])await assert.rejects(deliverSupport(input,{key:'test',from:'sender@example.com',to:'owner@example.com'},async()=>new Response('{}',{status})));await assert.rejects(deliverSupport(input,{key:'test',from:'sender@example.com',to:'owner@example.com'},async()=>new Response('{}',{status:200})));});

import {readFileSync} from 'node:fs';
test('customer support shortcuts use the verified contact form, not the unprovisioned alias',()=>{for(const path of ['src/components/WhatsAppButton.tsx','src/components/WebDiscoverySections.tsx','src/components/PaperChat.tsx']){const source=readFileSync(path,'utf8');assert.match(source,/href="\/contact"/);assert.doesNotMatch(source,/mailto:support@spoteradeals\.com/);}});
