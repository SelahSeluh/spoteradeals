import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(path:string)=>readFileSync(path,'utf8');
test('intro uses local responsive entertainment artwork and crisp brand mark without parent photos or remote requests',()=>{const html=read('index.html');assert.match(html,/data-src="\/find-your-next\/map-1920\.webp"/);assert.match(html,/data-srcset="\/find-your-next\/map-4k\.webp"/);const intro=html.slice(html.indexOf('<section id="spotera-early-intro"'),html.indexOf('</section>'));assert.doesNotMatch(intro,/family\.svg|pexels\.com/);assert.match(intro,/src="data:image\/svg\+xml,/);assert.match(intro,/data-source="\/spotera-mark\.svg"/);});
test('detail labels generic photos and avoids fake map preview',()=>{const page=read('src/pages/DealDetailPage.tsx');assert.match(page,/Category photo · venue may differ/);assert.match(page,/venueLocation/);assert.doesNotMatch(page,/INTERACTIVE MINI MAP PREVIEW/);assert.match(page,/aria-pressed=\{activeImgIndex===idx\}/);});
test('planner has a translated pending status and avoids nested main landmarks',()=>{const page=read('src/components/FamilyRequestTools.tsx');assert.match(page,/Searching offers…/);assert.doesNotMatch(page,/return <main/);});

