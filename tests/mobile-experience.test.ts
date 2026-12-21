
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {customerLanguages,customerText,customerRows} from '../src/lib/customerLocale';
import {cities,experiences} from '../src/lib/familyPlanner';
import {venueDirectory} from '../src/lib/venueDirectory';

test('all directory descriptions, family planner options and ticket prompts have locale coverage',()=>{
 const keys=[...new Set([...cities,...experiences,...venueDirectory.map(v=>v.description),'Awaiting payment — no ticket issued','Payment required','Sign in to view your passes.','Link copied!','Spotera Tab Bar','Plan within your budget','Request a personalized offer','Total budget (AED)'])];
 const rows=new Map<string,readonly string[]>(customerRows.map(row=>[row[0],row]));
 for(const key of keys) {
  const row=rows.get(key);assert.ok(row,key+' not explicitly translated');
  for(const [index,language] of customerLanguages.entries()){
   assert.ok(row[index]?.trim(),key+' '+language);
   assert.equal(customerText(key,language),row[index],key+' '+language);
  }
 }
 for(const language of customerLanguages.filter(l=>l!=='en')){
  assert.notEqual(customerText('Awaiting payment — no ticket issued',language),'Awaiting payment — no ticket issued');
  assert.equal(customerText('link copied',language),customerText('Link copied!',language));
 }
});

test('bundled public artwork uses the cache on repeat navigation, APIs are never intercepted',async()=>{
 const listeners:Record<string,(event:any)=>void>={};
 const items=new Map<string,Response>();let networkCalls=0;
 const cache={match:async (request:Request)=>items.get(request.url),put:async(request:Request,response:Response)=>{items.set(request.url,response)}};
 runInNewContext(readFileSync('public/sw.js','utf8'),{
  self:{location:{origin:'https://spoteradeals.com'},addEventListener:(name:string,handler:(event:any)=>void)=>{listeners[name]=handler}},
  URL,Response,caches:{open:async()=>cache},fetch:async()=>{networkCalls++;return new Response('art',{headers:{'Content-Type':'image/webp'}})}
 });
 function request(path:string){let response:Promise<Response>|undefined;listeners.fetch({request:new Request('https://spoteradeals.com'+path),respondWith:(p:Promise<Response>)=>{response=p}});return response}
 const first=await request('/find-your-next/map-1920.webp');assert.equal(await first?.text(),'art');
 const second=await request('/find-your-next/map-1920.webp');assert.equal(await second?.text(),'art');assert.equal(networkCalls,1);
 assert.equal(request('/api/family/requests'),undefined);
 assert.equal(request('/api/payments/verify'),undefined);
 const fresh=await request('/find-your-next/map-1920.webp?v=2');assert.equal(await fresh?.text(),'art');assert.equal(networkCalls,2);
});

test('primary navigation does not smooth-scroll before changing screens; intro markup precedes alternate loader',()=>{
 const nav=readFileSync('src/components/BottomNav.tsx','utf8');
 for(const id of ['home','explore','bookings','rewards','profile'])assert.ok(nav.includes("setActiveView('"+id+"')"));
 assert.doesNotMatch(nav,/scrollTo\(/);
 const app=readFileSync('src/App.tsx','utf8');
 assert.match(app,/useLayoutEffect\(\(\)=>\{window\.scrollTo\(\{top:0,left:0,behavior:'instant'\}\)/);
 const html=readFileSync('index.html','utf8');
 assert.ok(html.indexOf('<section id="spotera-early-intro"')<html.indexOf('<div id="spotera-static-loader"'));
 assert.match(html,/<noscript><main id="spotera-initial-loader"/);
});
