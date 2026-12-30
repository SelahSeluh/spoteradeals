import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(p:string)=>readFileSync(p,'utf8');
test('Paper Picnic loads shared cool-paper palette after legacy theme styles',()=>{
 const boot=read('src/bootstrap.tsx');
 assert.ok(boot.indexOf("import './paper-reference.css'")>boot.indexOf("import './paper-picnic-unified.css'"));
 const css=read('src/paper-reference.css');
 assert.match(css,/--picnic-paper:#ffffff/);
 assert.match(css,/--picnic-soft-paper:#f5f9ff/);
 assert.match(css,/--picnic-ink:#073b89/);
 assert.match(css,/--picnic-orange:#ff7417/);
 assert.match(css,/\.paper-nav,\.fn-footer,\[data-testid='tab-bar'\]/);
 assert.match(css,/\.spotera-guest-account,\.spotera-family-panel/);
});
test('legacy cream paper tones cannot return through active theme styles, intro or account pages',()=>{
 const paths=['src/find-your-next.css','src/paper-picnic.css','src/paper-picnic-unified.css','src/paper-reference.css','src/pages/AuthPage.tsx','src/components/GuestAccountPanel.tsx','src/components/OpeningAnimation.tsx','index.html','src/main.tsx'];
 const yellowish=/\#(?:fffdf7|fffdf8|fffdf9|fffaf1|fffaf2|fffaf4|fff6e9|fff7e5|fff9ed|fbf6eb|fbf6e9|fbf5e9|d5c8b2|d9d3c9|dfcba4)(?:[0-9a-f]{2})?(?![0-9a-f])/i;
 for(const path of paths)assert.doesNotMatch(read(path),yellowish,path);
 // Preserve meaningful warning colours; the change must not alter commercial state.
 assert.match(read('src/pages/DealDetailPage.tsx'),/bg-amber-50/);
 assert.match(read('src/pages/BookingsPage.tsx'),/disabled=\{!hasPaidPass\(booking\)\}/);
});
