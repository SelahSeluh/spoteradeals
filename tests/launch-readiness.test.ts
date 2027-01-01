import test from 'node:test';
import assert from 'node:assert/strict';
import {statusReader} from '../src/services/authStatus';
import {contentPath} from '../src/server/cms';
import {existsSync} from 'node:fs';
test('public feature flags share one request and never cache account information or failures',async()=>{
 let calls=0;
 const read=statusReader(async()=>++calls===1?new Response('',{status:503}):Response.json({vipTest:false,providers:['google','other'],email:'private'}));
 await assert.rejects(read());
 const results=await Promise.all([read(),read(),read()]);
 assert.equal(calls,2);
 assert.deepEqual(results[0],{providers:['google'],vipTest:false,adminConfigured:false});
});
test('catalog, media and backups are separated by environment',t=>{
 const env=process.env;process.env={...env};t.after(()=>{process.env=env});
 for(const path of ['cms/published.json','media/fixture.jpg','recovery/snapshots/']){
   process.env.VERCEL_ENV='production';assert.equal(contentPath(path),path);
   process.env.VERCEL_ENV='preview';assert.equal(contentPath(path),'sandbox/'+path);
 }
});
test('directory category photos are bundled for offline provider failures',()=>{
 for(const name of ['places/dining','places/skyline','places/cafe','home-media/play','home-media/celebration'])assert.ok(existsSync('public/'+name+'.jpg'),name);
});
