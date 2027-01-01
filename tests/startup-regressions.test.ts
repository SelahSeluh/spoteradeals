import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createStartupGate} from '../src/utils/startupGate';
const read=(path:string)=>readFileSync(path,'utf8');
test('intro HTML paints without React, app stylesheets or remote fonts',()=>{
 const html=read('index.html');
 const dom=new JSDOM(html);
 const doc=dom.window.document;
 assert.ok(doc.querySelector('#spotera-early-intro h1')?.textContent?.includes('SpoteraDeals'));
 const logo=doc.querySelector('#spotera-early-intro .story-logo')?.getAttribute('src')||'';
 assert.match(logo,/^data:image\/svg\+xml,/);assert.equal(decodeURIComponent(logo.split(',')[1]),read('public/spotera-mark.svg').replaceAll('\r\n','\n'));
 assert.ok([...doc.querySelectorAll('style')].some(s=>s.textContent?.includes('#spotera-early-intro')));
 assert.equal(doc.querySelector('link[rel="stylesheet"]'),null);
 assert.ok(doc.querySelector('script[src="/storage-bootstrap.js"][defer]'));
 assert.ok(doc.documentElement.hasAttribute('data-spotera-launch'));
 const prepaint=doc.querySelector('#spotera-prepaint')?.textContent||'';assert.ok(prepaint);
 assert.ok(read('vercel.json').includes("sha256-"+createHash("sha256").update(prepaint).digest("base64")));
 assert.equal(doc.querySelectorAll('script[src]:not([defer]):not([async]):not([type="module"])').length,0);
 assert.equal(doc.querySelector('meta[name="theme-color"]')?.getAttribute('content'),'#ffffff');
 assert.equal(JSON.parse(read('public/manifest.json')).background_color,'#ffffff');
 dom.window.close();
});
test('initial entry loads heavy application asynchronously and offers recovery',()=>{
 const entry=read('src/main.tsx');
 assert.match(entry,/import\('\.\/bootstrap'\)/);
 assert.doesNotMatch(entry,/^import[^\n]*(React|App\.tsx|\.css|bootstrap)/m);
 assert.ok(entry.includes('startupIntroHandled'));
 assert.ok(entry.includes('root?.before(earlyIntro)'));
 assert.match(entry,/setTimeout\(showRetry, 10000\)/);
 assert.match(entry,/location\.reload\(\)/);
 assert.match(entry,/\.catch\(/);
});
test('build keeps the root intro and SEO fallback while preserving dedicated public routes',()=>{
 const html=read('index.html');
 assert.match(html,/<!-- SEO-FALLBACK-START -->[\s\S]*?<!-- SEO-FALLBACK-END -->/);
 const builder=read('scripts/public-pages.ts');
 assert.match(builder,/if\(route==='\/'\)/);
 assert.match(builder,/SEO-FALLBACK-START/);
 assert.match(builder,/PUBLIC-CONTENT-START/);
});

test('one intro remains visible until BOTH explicit skip and readiness, and dismisses exactly once',()=>{
 for(const order of [['skip','appReady'],['appReady','skip']] as const){
  let calls=0;const gate=createStartupGate(()=>calls++,true);
  gate[order[0]]();assert.equal(calls,0);
  gate[order[0]]();assert.equal(calls,0);
  gate[order[1]]();assert.equal(calls,1);
  gate.appReady();gate.skip();assert.equal(calls,1);
 }
 let calls=0;const gate=createStartupGate(()=>calls++,false);gate.appReady();assert.equal(calls,1);
});
test('old timer-set markers cannot dismiss the new manual intro and prepaint matches CSP',()=>{
 const source=read('index.html');
 for(const [key,expected] of [['spotera_intro_seen',true],['spotera_intro_acknowledged_v2',false]] as const){
  const dom=new JSDOM(source,{url:'https://spoteradeals.com/',runScripts:'outside-only'});
  dom.window.sessionStorage.setItem(key,'true');
  const script=dom.window.document.querySelector('#spotera-prepaint')!.textContent!;
  dom.window.eval(script);
  assert.equal(dom.window.document.documentElement.hasAttribute('data-spotera-launch'),expected);
  const picture=dom.window.document.querySelector('#spotera-launch-picture')!.textContent!;
  assert.ok(read('vercel.json').includes("sha256-"+createHash("sha256").update(picture).digest("base64")));
  dom.window.close();
 }
 const entry=read('src/main.tsx');
 assert.doesNotMatch(entry,/minimumElapsed|introTimer/);
 assert.match(entry,/skip\?\.addEventListener\('click',requestSkip\)/);
 assert.match(entry,/root\.dataset\.startupDestinationPainted='true'/);
 assert.doesNotMatch(read('src/components/OpeningAnimation.tsx'),/setTimeout\(\(\)=>close\.current\(\)/);
});
test('navigation preload prevents service-worker startup from delaying latest HTML',()=>{const sw=read('public/sw.js');assert.match(sw,/navigationPreload\?\.enable/);assert.match(sw,/event\.preloadResponse/);});

test('the SEO content can never paint in an ordinary JavaScript browser',()=>{
 const source=read('index.html'),builder=read('scripts/public-pages.ts');
 const js=new JSDOM(source,{url:'https://spoteradeals.com/?utm_source=chatgpt.com',runScripts:'dangerously'});
 const doc=js.window.document;assert.ok(doc.querySelector('#spotera-early-intro'));assert.ok(doc.querySelector('#spotera-static-loader'));assert.equal(doc.querySelector('#spotera-initial-loader'),null);
 assert.ok(doc.documentElement.hasAttribute('data-spotera-launch'));js.window.close();
 const noJs=new JSDOM(source);assert.ok(noJs.window.document.querySelector('noscript #spotera-initial-loader'));noJs.window.close();
 assert.match(builder,/<noscript><main id="spotera-initial-loader"/);
 assert.doesNotMatch(builder,/<p role="status">Loading SpoteraDeals/);
});
