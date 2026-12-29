import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const read=(file:string)=>readFileSync(file,'utf8');
test('Blue Atlas is the official first-paint theme; responsive art loads locally with a bounded payload',()=>{
 const doc=new JSDOM(read('index.html')).window.document;
 assert.equal(doc.documentElement.dataset.spoteraTheme,'blue-atlas');
 for(const name of ['coast-mobile.webp','coast-wide.webp'])assert.ok(statSync('public/blue-atlas/'+name).size<350000);
 const bootstrap=read('src/bootstrap.tsx');assert.ok(bootstrap.indexOf('./blue-atlas.css')>bootstrap.indexOf('./paper-reference.css'));
 const home=read('src/pages/HomePage.tsx');assert.ok(home.includes('atlas-hero-panel'));assert.ok(home.includes('atlas-search'));assert.match(home,/setActiveView\('explore'\)/);
 assert.match(read('src/blue-atlas.css'),/\[dir=rtl\].*atlas-hero-panel/);
});
