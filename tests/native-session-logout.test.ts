import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createNativeApiFetch,NATIVE_API_ORIGIN} from '../src/utils/nativeApiFetch';
import {completePendingLogout,hasPendingLogout,requestSessionLogout} from '../src/utils/sessionLogout';
import {readLaunchSession} from '../src/utils/launchSession';
import {authService} from '../src/services/authService';
import type {HttpOptions} from '@capacitor/core';

const user={id:'qa-user',email:'qa@example.test',name:'QA',role:'CUSTOMER'};
const forbidden:typeof fetch=async()=>{throw new Error('unmapped request');};

test('native logout dispatches JSON, clears cookie session, and blocks stale restore when offline',async()=>{
 for(const local of ['https://localhost/','capacitor://localhost/']){
  let signedIn=true,offline=false,delay=false,release!:()=>void;
  const calls:HttpOptions[]=[];
  const bridge=createNativeApiFetch(forbidden,async options=>{
    calls.push(options);
    if(offline)throw Error('offline');
    const path=new URL(options.url).pathname;
    if(path==='/api/auth/logout'){
      assert.equal(options.url,NATIVE_API_ORIGIN+'/api/auth/logout');
      assert.equal(options.method,'POST');
      assert.equal(options.headers?.['content-type'],'application/json');
      assert.deepEqual(options.data,{});
      if(delay)await new Promise<void>(resolve=>{release=resolve});
      signedIn=false;
    }
    if(path==='/api/auth/login'){assert.equal(signedIn,false,'logout must finish before new login');signedIn=true;}
    return {url:options.url,status:200,headers:{'content-type':'application/json'},data:path==='/api/auth/me'?{authenticated:signedIn,user:signedIn?user:undefined}:{success:true,token:'cookie-session',user}};
  },local);
  const previous=globalThis.fetch;
  globalThis.fetch=bridge;
  try{
   assert.equal((await readLaunchSession()).kind,'signed-in');
   await authService.logout('cookie-session');
   assert.equal(hasPendingLogout(),false);
   assert.equal((await readLaunchSession()).kind,'signed-out');
   assert.equal((await authService.signInWithEmail(user.email,'example-only')).success,true);
   offline=true;
   await authService.logout('cookie-session');
   assert.equal(hasPendingLogout(),true);
   const count=calls.length;
   assert.equal((await readLaunchSession()).kind,'signed-out');
   assert.equal(calls.slice(count).some(o=>o.url.endsWith('/api/auth/me')),false);
   assert.equal((await authService.signInWithEmail(user.email,'example-only')).success,false);
   assert.equal(hasPendingLogout(),true);
   assert.equal(signedIn,true,'simulated platform cookie still exists while offline');
   offline=false;delay=true;
   const logout=requestSessionLogout();
   const login=authService.signInWithEmail(user.email,'example-only');
   await new Promise(resolve=>setTimeout(resolve,0));
   assert.ok(release,'logout reached native bridge');
   assert.equal(hasPendingLogout(),true);
   assert.equal(calls.at(-1)?.url,NATIVE_API_ORIGIN+'/api/auth/logout');
   release();
   assert.equal(await logout,true);
   assert.equal((await login).success,true);
   assert.equal(hasPendingLogout(),false);
   assert.equal((await readLaunchSession()).kind,'signed-in');
   delay=false;await authService.logout('cookie-session');
  }finally{globalThis.fetch=previous;}
 }
});

test('failed HTTP response or malformed acknowledgment must retain pending sign-out intent',async()=>{
 for(const response of [new Response('{}',{status:503}),new Response('not JSON',{status:200}),new Response('{"success":false}',{status:200})]){
  assert.equal(await requestSessionLogout(async()=>response),false);
  assert.equal(hasPendingLogout(),true);
  assert.equal(await completePendingLogout(async()=>new Response('{"success":true}',{status:200})),true);
  assert.equal(hasPendingLogout(),false);
 }
});
