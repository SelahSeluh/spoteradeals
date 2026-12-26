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
 assert.match(css,/spotera-brand-home \.wordmark-name\{font-size:clamp\(29px,8\.2vw,36px\)/);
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

test('brand text leads the header and city captions stay compact without clipping',()=>{
 const css=read('src/paper-reference.css');
 assert.match(css,/spotera-brand-home \.wordmark-name\{font-size:38px!important/);
 assert.match(css,/spotera-select-caption\{font:650 11px\/1\.25[^}]*white-space:normal[^}]*overflow-wrap:anywhere/);
 assert.match(css,/spotera-compact-select select\{[^}]*min-height:44px/);
 assert.match(css,/spotera-clean-header \.paper-nav-inner\{[^}]*flex-wrap:wrap!important/);
 assert.match(css,/spotera-clean-header \.paper-nav-actions\{flex:0 0 auto;max-width:100%/);
});
test('admin and business workspace support compact and wide screens',()=>{
 const css=read('src/paper-reference.css');
 assert.match(css,/spotera-workspace-nav,\.spotera-partner-tabs,\.spotera-sales-filters\{grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/spotera-partner-tabs\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/spotera-admin-app \.fn-admin-layout :is\(input,select,textarea\),\.paper-partner :is\(input,select,textarea\)\{min-width:0;max-width:100%/);
});

test('small phones preserve whole category labels and provide access to merchant onboarding from profile',()=>{
 const css=read('src/paper-reference.css'),profile=read('src/pages/ProfilePage.tsx'),nav=read('src/components/Navbar.tsx'),app=read('src/App.tsx'),partner=read('src/pages/PartnerDashboard.tsx');
 assert.match(css,/fn-home \.fn-category-grid\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(profile,/label:d\('partner'\),icon:Store,to:'partners'/);
 assert.match(nav,/hasPageBack=\['deal-detail','settings','faq','contact'\]/);
 assert.match(app,/activeView === 'admin' && !isAdminAuthenticated/);
 assert.match(partner,/const Layout=accessible\?'main':'section'/);
});
