import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(path:string)=>readFileSync(path,'utf8');
test('intro preserves local first paint with original high-resolution enhancement',()=>{const html=read('index.html');assert.match(html,/src="\/intro-family\.svg" data-hd-src=/);assert.match(html,/w=3840/);assert.match(html,/h=3840/);const helper=read('src/utils/introPhotos.ts');assert.match(helper,/candidate\.naturalWidth/);assert.match(helper,/candidate\.onload/);assert.match(read('src/main.tsx'),/upgradeIntroPhoto/);});
test('detail labels generic photos and avoids fake map preview',()=>{const page=read('src/pages/DealDetailPage.tsx');assert.match(page,/Category photo · venue may differ/);assert.match(page,/venueLocation/);assert.doesNotMatch(page,/INTERACTIVE MINI MAP PREVIEW/);assert.match(page,/aria-pressed=\{activeImgIndex===idx\}/);});
test('planner has a translated pending status and avoids nested main landmarks',()=>{const page=read('src/components/FamilyRequestTools.tsx');assert.match(page,/Searching offers…/);assert.doesNotMatch(page,/return <main/);});
