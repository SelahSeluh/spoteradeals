import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(path:string)=>readFileSync(path,'utf8');
test('customer header prioritizes the wordmark and retains accessible language and city selection',()=>{
 const nav=read('src/components/Navbar.tsx'),primitives=read('src/components/DesignPrimitives.tsx'),css=read('src/paper-reference.css');
 assert.match(nav,/<LanguagePicker compact\/>/);
 assert.match(nav,/spotera-compact-city/);
 assert.match(nav,/aria-label=\{translateLiteral\('Choose city',language\)\}/);
 assert.match(primitives,/aria-label=\{d\('language'\)\}/);
 assert.match(primitives,/SUPPORTED_LANGUAGES\.map/);
 assert.match(css,/spotera-brand-home \.wordmark-name\{font-size:clamp\(24px,6\.2vw,29px\)/);
 assert.match(css,/spotera-compact-select select\{position:absolute;inset:0;opacity:0;width:100%;height:100%/);
 assert.doesNotMatch(nav,/fn-menu-toggle|setOpen\(/);
});
test('family profiles is a normal profile setting, not an empty count badge',()=>{
 const profile=read('src/pages/ProfilePage.tsx'),family=read('src/components/FamilyProfileEditor.tsx');
 assert.match(profile,/<FamilyProfileEditor grouped\/>/);
 assert.match(family,/spotera-family-row/);
 assert.doesNotMatch(family,/childrenCount/);
 assert.match(family,/if\(!isLoggedIn\)\{setActiveView\('auth'\)/);
 assert.match(family,/aria-expanded/);
 assert.match(family,/fetch\('\/api\/account\/family'/);
 assert.match(family,/JSON\.stringify\(\{children\}\)/);
});
