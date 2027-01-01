import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {JSDOM} from 'jsdom';import {isLaunchLocation} from '../src/utils/launchLocation';
import {readLaunchSession,launchDestination} from '../src/utils/launchSession';
test('fresh launches choose the verified account destination, not a cached profile',()=>{
 assert.equal(launchDestination('home',undefined,false,false,false),'auth');
 assert.equal(launchDestination('home','customer',false,false,false),'home');
 assert.equal(launchDestination('auth','customer',true,false,false),'home');
 assert.equal(launchDestination('home','ADMIN',false,false,false),'admin');
 assert.equal(launchDestination('home','PARTNER',false,false,false),'partners');
 assert.equal(launchDestination('explore',undefined,true,false,false),'explore');
 assert.equal(launchDestination('auth','customer',true,false,true),'auth');
 assert.equal(launchDestination('home',undefined,false,true,false),'auth');
 assert.equal(launchDestination('partners',undefined,true,false,false),'partners');
 assert.equal(launchDestination('auth',undefined,true,false,false),'auth');
 assert.equal(launchDestination('settings',undefined,true,false,false),'auth');
 assert.equal(launchDestination('business-detail',undefined,true,false,false),'business-detail');
 assert.equal(launchDestination('profile',undefined,true,true,false),'auth');
});
test('server cookie is authoritative; anonymous, revoked and unreachable sessions are distinct',async()=>{
 const user={id:'test-user',email:'test@example.com',role:'CUSTOMER'};
 const mock=(payload:unknown,status=200)=>async (_url:unknown,options:any)=>{assert.equal(options.credentials,'same-origin');assert.equal(options.cache,'no-store');return new Response(JSON.stringify(payload),{status})};
 assert.equal((await readLaunchSession(undefined,mock({authenticated:true,user}) as typeof fetch)).kind,'signed-in');
 assert.equal((await readLaunchSession(undefined,mock({authenticated:false}) as typeof fetch)).kind,'signed-out');
 assert.equal((await readLaunchSession(undefined,mock({},401) as typeof fetch)).kind,'signed-out');
 assert.equal((await readLaunchSession(undefined,mock({},503) as typeof fetch)).kind,'unavailable');
 assert.equal((await readLaunchSession(undefined,mock({authenticated:true,user:{...user,role:'bogus'}}) as typeof fetch)).kind,'unavailable');
});
test('prepaint and application agree on marketing links, app destinations, and saved disabled intro settings',()=>{
 const script=new JSDOM(readFileSync('index.html','utf8')).window.document.querySelector('#spotera-prepaint')!.textContent!;
 for(const [path,expected,disabled] of [['/',true,false],['/?utm_source=chatgpt.com',true,false],['/?utm_medium=app&ref=share',true,false],['/?v=123',true,false],['/?utm_source=chatgpt.com&view=profile',false,false],['/?checkout_session_id=example',false,false],['/#profile',false,false],['/explore',false,false],['/?reset_token=example',false,false],['/',true,true]] as const){
  const dom=new JSDOM('<html lang="en" data-spotera-launch></html>',{url:'https://spoteradeals.com'+path,runScripts:'outside-only'});
  dom.window.localStorage.setItem('spotera_lang','ar');if(disabled)dom.window.localStorage.setItem('spotera_intro_config','{"enabled":false}');dom.window.eval(script);
  assert.equal(dom.window.document.documentElement.hasAttribute('data-spotera-launch'),expected);
  assert.equal(isLaunchLocation(dom.window.location),expected);
  if(expected)assert.equal(launchDestination('home',undefined,!isLaunchLocation(dom.window.location),false,false),'auth');
  assert.equal(dom.window.document.documentElement.lang,'ar');assert.equal(dom.window.document.documentElement.dir,'rtl');dom.window.close();
 }
});
test('root readiness waits for verified session and keeps the destination inert until ready',()=>{
 const app=readFileSync('src/App.tsx','utf8'),boot=readFileSync('src/bootstrap.tsx','utf8'),entry=readFileSync('src/main.tsx','utf8');
 assert.match(app,/sessionRestore==='ready'\)onReady/);assert.doesNotMatch(boot,/StartupCommit/);assert.match(entry,/root.inert=true/);
});



import {createStartupGate} from '../src/utils/startupGate';
test('intro and verified destination complete independently, and skip never bypasses verification',()=>{
 let calls=0;
 const fast=createStartupGate(()=>calls++,true);
 fast.appReady();assert.equal(calls,0);fast.appReady();assert.equal(calls,0);fast.skip();assert.equal(calls,1);fast.skip();assert.equal(calls,1);
 const slow=createStartupGate(()=>calls++,true);
 slow.skip();assert.equal(calls,1);slow.appReady();assert.equal(calls,2);
 const deep=createStartupGate(()=>calls++,false);
 deep.appReady();assert.equal(calls,3);
});
test('startup prefetches auth and public catalog before downloading React and avoids intro assets on deep links',()=>{
 const main=readFileSync('src/main.tsx','utf8');
 assert.ok(main.indexOf('primeLaunchSession();')<main.indexOf("import('./bootstrap')"));
 assert.ok(main.indexOf('primePublicConfig();')<main.indexOf("import('./bootstrap')"));
 const html=readFileSync('index.html','utf8');
 const dom=new JSDOM(html,{url:'https://spoteradeals.com/explore',runScripts:'outside-only'});
 dom.window.eval(dom.window.document.querySelector('#spotera-prepaint')!.textContent!);
 dom.window.eval(dom.window.document.querySelector('#spotera-launch-picture')!.textContent!);
 assert.equal(dom.window.document.querySelector('#spotera-early-intro picture img')!.getAttribute('src'),null);
 dom.window.close();
});

test('first paint preloads exactly the selected intro image and explicit guest Home stays available',()=>{
 assert.equal(launchDestination('home',undefined,true,true,false),'home');
 for(const wide of [false,true]){
  const dom=new JSDOM(readFileSync('index.html','utf8'),{url:'https://spoteradeals.com/',runScripts:'outside-only'});
  Object.assign(dom.window,{matchMedia:()=>({matches:wide})});
  dom.window.eval(dom.window.document.querySelector('#spotera-prepaint')!.textContent!);
  const links=dom.window.document.querySelectorAll('link[rel="preload"]');
  assert.equal(links.length,1);
  assert.equal(links[0].getAttribute('href'),wide?'/find-your-next/map-4k.webp':'/find-your-next/map-1920.webp');
  dom.window.close();
 }
});
