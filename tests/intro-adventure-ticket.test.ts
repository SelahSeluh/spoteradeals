import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {JSDOM} from 'jsdom';
const read=(file:string)=>readFileSync(file,'utf8');
test('logo-first entertainment intro is identical on initial load and replay',()=>{
 const html=read('index.html'), replay=read('src/components/OpeningAnimation.tsx'), css=read('src/paper-reference.css');const dom=new JSDOM(html);const intro=dom.window.document.querySelector('#spotera-early-intro')!;
 assert.ok(intro.classList.contains('spotera-launch'));
 for(const cls of ['story-brand','story-logo','story-backdrop','story-copy','story-controls']){assert.ok(intro.querySelector('.'+cls),cls);assert.ok(replay.includes(cls),cls)}
 assert.equal(intro.querySelectorAll('img').length,2);assert.ok(intro.querySelector('#spotera-early-skip'));
 assert.match(html,/story-backdrop/);assert.match(replay,/map-1920\.webp/);assert.match(html,/map-1920\.webp/);assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(read('src/main.tsx'),/gate\.skip\(\)/);assert.doesNotMatch(read('src/main.tsx'),/minimumElapsed|introTimer/);assert.match(read('src/main.tsx'),/artwork\.decode/);assert.match(read('src/main.tsx'),/opacity 520ms/);assert.match(read('src/pages/AuthPage.tsx'),/href="\/about"/);assert.doesNotMatch(replay,/setTimeout\(\(\)=>close\.current\(\)/);assert.match(replay,/config.durationSeconds/);assert.match(html,/--story-duration:2s/);
 assert.match(html,/#spotera-early-intro \.story-content\{[^}]*transform:none!important/);assert.match(replay,/\.story-content\{[^}]*transform:none!important/);
 dom.window.close();
});




test('startup has a pre-module recovery path and a bounded fade fallback',()=>{const early=read('public/storage-bootstrap.js'),main=read('src/main.tsx');assert.match(early,/root\.dataset\.startupIntroHandled/);assert.match(early,/spotera-startup-retry/);assert.match(early,/10000/);assert.match(main,/window\.setTimeout\(fade,200\)/);assert.match(main,/if\(introFinished\)return/);});
