import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {JSDOM} from 'jsdom';
const read=(file:string)=>readFileSync(file,'utf8');
test('logo-first entertainment intro is identical on initial load and replay',()=>{
 const html=read('index.html'), replay=read('src/components/OpeningAnimation.tsx'), css=read('src/paper-reference.css');const dom=new JSDOM(html);const intro=dom.window.document.querySelector('#spotera-early-intro')!;
 assert.ok(intro.classList.contains('spotera-launch'));
 for(const cls of ['story-brand','story-logo','story-backdrop','story-copy','story-controls']){assert.ok(intro.querySelector('.'+cls),cls);assert.ok(replay.includes(cls),cls)}
 assert.equal(intro.querySelectorAll('img').length,2);assert.ok(intro.querySelector('#spotera-early-skip'));
 assert.match(html,/story-backdrop/);assert.match(replay,/map-1920\.webp/);assert.match(html,/map-1920\.webp/);assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(read('src/main.tsx'),/gate\.minimumElapsed\(\)/);assert.match(read('src/main.tsx'),/artwork\.decode/);assert.match(read('src/main.tsx'),/opacity 520ms/);assert.match(read('src/pages/AuthPage.tsx'),/href="\/about"/);assert.match(read('src/main.tsx'),/2000-\(performance\.now\(\)-start\)/);assert.match(replay,/config.durationSeconds/);assert.match(html,/--story-duration:2s/);
 assert.match(html,/#spotera-early-intro \.story-content\{[^}]*transform:none!important/);assert.match(replay,/\.story-content\{[^}]*transform:none!important/);
 dom.window.close();
});



