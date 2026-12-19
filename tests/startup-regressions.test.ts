import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
const read=(path:string)=>readFileSync(path,'utf8');
test('intro HTML paints without React, app stylesheets or remote fonts',()=>{
 const html=read('index.html');
 const dom=new JSDOM(html);
 const doc=dom.window.document;
 assert.ok(doc.querySelector('#spotera-early-intro h1')?.textContent?.includes('SpoteraDeals'));
 assert.equal(doc.querySelector('#spotera-early-intro img')?.getAttribute('src'),'/intro-family.svg');
 assert.ok(doc.querySelector('style')?.textContent?.includes('#spotera-early-intro'));
 assert.equal(doc.querySelector('link[rel="stylesheet"]'),null);
 assert.ok(doc.querySelector('script[src="/storage-bootstrap.js"][defer]'));
 dom.window.close();
});
test('initial entry loads heavy application asynchronously and offers recovery',()=>{
 const entry=read('src/main.tsx');
 assert.match(entry,/import\('\.\/bootstrap'\)/);
 assert.doesNotMatch(entry,/^import\s/m);
 assert.match(entry,/setTimeout\(showRetry, 15000\)/);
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
