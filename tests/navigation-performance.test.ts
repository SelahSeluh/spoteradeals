import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=(file:string)=>readFileSync(file,'utf8');
test('frequent customer routes are included in the initial app bundle, not lazy downloaded per click',()=>{
 const app=read('src/App.tsx');
 for(const page of ['ProfilePage','SettingsPage','BookingsPage','RewardsPage','RequestsPage','FavoritesPage']){
  assert.ok(app.includes("import { "+page+" } from './pages/"+page+"'"),page);
  assert.ok(!app.includes('const '+page+' = React.lazy'),page);
 }
 assert.match(app,/const renderedView = lazyViews\.includes\(activeView\)/);
 assert.match(app,/React\.useDeferredValue\(activeView\)/);
 assert.match(app,/<React\.Suspense[^>]*>[\s\S]*?<ErrorBoundary key=\{renderedView\}>/);
 assert.match(app,/inert=\{navigationPending\}/);
 assert.match(app,/const AdminDashboard = React\.lazy/);
});
test('startup has the requested 2.2-second intro only on fresh root launches, with no font render block',()=>{
 const entry=read('src/main.tsx');
 assert.match(entry,/reduced\?0:Math\.max\(0,2200-\(performance\.now\(\)-introStarted\)\)/);
 assert.match(entry,/isLaunchLocation\(location\)/);
 assert.match(entry,/fonts\.media = 'print'/);
 assert.match(entry,/fonts\.onload/);
 assert.doesNotMatch(entry,/returning\?0/);
 assert.match(read('src/utils/introPhotos.ts'),/fetchPriority = 'low'/);
});
test('guest navigation does not serialize all CMS content on every render',()=>{
 const cms=read('src/hooks/useCmsSync.ts');
 assert.match(cms,/serialized=isAdmin\?JSON\.stringify\(content\):''/);
 assert.match(cms,/baseline\.current\[key\]!==JSON\.stringify\(current\.current\[key\]\)/);
});



