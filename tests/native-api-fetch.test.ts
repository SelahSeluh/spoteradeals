import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createNativeApiFetch,nativeApiTarget,NATIVE_API_ORIGIN} from '../src/utils/nativeApiFetch.ts';
import type {HttpOptions} from '@capacitor/core';
const local='https://localhost/';
const unexpected:typeof fetch=async()=>{throw new Error('Unexpected browser fetch')};
function setup(){
 const calls:HttpOptions[]=[];
 let log:string='';
 const f=createNativeApiFetch(unexpected,async options=>{
  calls.push(options);return {status:200,url:options.url,data:{success:true},headers:{'Content-Type':'application/json','Set-Cookie':'spotera_account=SECRET; HttpOnly; Secure'}};
 },local,(path,status)=>{log=path+' '+status});
 return {f,calls,getLog:()=>log};
}
test('native Android and iOS API routes use only canonical HTTPS backend',()=>{
 assert.equal(nativeApiTarget('/api/auth/me?x=abc',local)?.href,NATIVE_API_ORIGIN+'/api/auth/me?x=abc');
 assert.equal(nativeApiTarget('/api/public-catalog','capacitor://localhost/')?.href,NATIVE_API_ORIGIN+'/api/public-catalog');
 for(const input of ['https://evil.example/api/auth/me','//example.org/api/auth/me','/assets/a.js','/api/../admin','https://localhost:444/api/test','https://localhost.evil.example/api/test']) assert.equal(nativeApiTarget(input,local),null);
 assert.equal(nativeApiTarget('/api/auth/me','https://spoteradeals.com/'),null);
});
test('catalog and current session use real HTTP status and JSON; response cookies are not exposed',async()=>{
 const {f,calls,getLog}=setup();const r=await f('/api/auth/me',{cache:'no-store'});
 assert.equal(r.status,200);assert.deepEqual(await r.json(),{success:true});assert.equal(r.headers.get('set-cookie'),null);
 assert.equal(calls[0].url,NATIVE_API_ORIGIN+'/api/auth/me');assert.equal(calls[0].disableRedirects,true);
 assert.equal(calls[0].headers?.['cache-control'],'no-store');assert.equal(getLog(),'/api/auth/me 200');
});
test('login and booking JSON preserve payload; caller cannot forge cookie, origin or bearer headers',async()=>{
 const {f,calls}=setup();await f('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json',Cookie:'secret',Origin:'https://evil.example',Authorization:'Bearer ignored'},body:JSON.stringify({email:'qa@example.test',password:'example-only'})});
 assert.deepEqual(calls[0].data,{email:'qa@example.test',password:'example-only'});
 assert.equal(calls[0].headers?.['cookie'],undefined);assert.equal(calls[0].headers?.['origin'],undefined);assert.equal(calls[0].headers?.['authorization'],undefined);
});
test('native errors preserve HTTP failure and redirects are rejected',async()=>{
 const denied=createNativeApiFetch(unexpected,async o=>({status:401,url:o.url,headers:{'content-type':'application/json'},data:{authenticated:false}}),local);
 const r=await denied('/api/auth/me');assert.equal(r.ok,false);assert.equal(r.status,401);assert.deepEqual(await r.json(),{authenticated:false});
 const redirect=createNativeApiFetch(unexpected,async o=>({status:302,url:o.url,headers:{location:'https://evil.example'},data:''}),local);
 await assert.rejects(()=>redirect('/api/auth/me'),/redirect/);
 const foreign=createNativeApiFetch(unexpected,async()=>({status:200,url:'https://evil.example/api/auth/me',headers:{},data:{}}),local);
 await assert.rejects(()=>foreign('/api/auth/me'),/origin/);
});
test('external traffic keeps standard fetch and aborted or unsafe requests are not dispatched',async()=>{
 let forwarded=0,native=0;const browser:typeof fetch=async()=>{forwarded++;return new Response('ok')};
 const f=createNativeApiFetch(browser,async o=>{native++;return {status:200,url:o.url,headers:{},data:{}}},local);
 await f('https://example.org/api/test');await f('/assets/image.png');assert.equal(forwarded,2);
 const controller=new AbortController();controller.abort();
 await assert.rejects(()=>f('/api/auth/me',{signal:controller.signal}),{name:'AbortError'});
 await assert.rejects(()=>f('/api/auth/me',{credentials:'omit'}),/Credential-free/);
 await assert.rejects(()=>f('/api/auth/login',{method:'POST',body:'not-json'}),/requires JSON/);
 assert.equal(native,0);
});
test('an in-flight caller aborts without an automatic retry',async()=>{
 let calls=0,finish!:()=>void;const controller=new AbortController();
 const f=createNativeApiFetch(unexpected,o=>{calls++;return new Promise(resolve=>{finish=()=>resolve({url:o.url,status:200,headers:{},data:{}})})},local);
 const pending=f('/api/auth/me',{signal:controller.signal});controller.abort();await assert.rejects(pending,{name:'AbortError'});finish();assert.equal(calls,1);
});
