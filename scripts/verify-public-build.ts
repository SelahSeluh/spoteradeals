import {strict as assert} from 'node:assert';
import {existsSync,readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {publicSeoPages,renderSitemap} from '../src/lib/publicSeo';
const root='https://spoteradeals.com';
const titles=new Set<string>();
const sitemap=new JSDOM(renderSitemap([]),{contentType:'text/xml'}).window.document;
assert.ok(readFileSync('dist/robots.txt','utf8').includes('Sitemap: '+root+'/sitemap.xml'));
for(const [route,meta] of Object.entries(publicSeoPages)){
 const html=readFileSync('dist'+route.replace(/\/$/,'')+'/index.html','utf8');
 const dom=new JSDOM(html,{url:root+route});
 const doc=dom.window.document;
 assert.equal(doc.title,meta.title,route);
 assert.ok(!titles.has(doc.title));titles.add(doc.title);
 assert.equal(doc.querySelectorAll('link[rel=canonical]').length,1);
 assert.equal(doc.querySelector('link[rel=canonical]')?.getAttribute('href'),root+route);
 assert.ok([...sitemap.querySelectorAll('loc')].some(n=>n.textContent===root+route));
 const tag=(key:string)=>doc.querySelector('meta[name="'+key+'"],meta[property="'+key+'"]')?.getAttribute('content');
 assert.equal(tag('og:url'),root+route);
 assert.equal(tag('description'),meta.description);
 for(const platform of ['og','twitter']){
   assert.equal(tag(platform+':title'),meta.title);
   assert.equal(tag(platform+':description'),meta.description);
   const image=new URL(tag(platform+':image')!);
   assert.equal(image.origin,root);assert.ok(existsSync('dist'+image.pathname));
 }
 const schemas=[...doc.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent!));
 assert.ok(schemas.some(schema=>schema['@context']==='https://schema.org'));
 dom.window.close();
}
console.log('PASS',titles.size,'public pages, unique titles, descriptions, canonicals, sitemap, social metadata, image files and JSON-LD syntax');
