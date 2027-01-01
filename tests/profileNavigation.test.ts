import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {build} from 'esbuild';

test('Profile is the only account destination and guest profile links show authentication',()=>{
 const app=readFileSync('src/App.tsx','utf8');
 const auth=readFileSync('src/pages/AuthPage.tsx','utf8');
 assert.match(app,/activeView === 'profile' && !isLoggedIn/);
 assert.ok(app.indexOf("activeView === 'profile' && !isLoggedIn")<app.indexOf('<ProfilePage'));
 assert.match(auth,/fromProfile \? 'profile' : selectedDealId/);
 assert.match(auth,/if\(fromProfile\)setActiveView\(.*previousView.*'home'/);
});

const chrome=['/usr/bin/google-chrome','/usr/bin/chromium-browser','/usr/bin/chromium','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>existsSync(p));
test('one visible Profile button at phone, tablet and desktop widths', {skip:!chrome},async()=>{
 const dir=mkdtempSync(join(tmpdir(),'spotera-nav-'));
 try{
  await build({bundle:true,write:true,outfile:join(dir,'nav.js'),minify:true,define:{'process.env.NODE_ENV':'"production"'},
   stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import {flushSync} from 'react-dom';
    import {Navbar} from './src/components/Navbar';
    import {BottomNav} from './src/components/BottomNav';
    flushSync(()=>createRoot(document.querySelector('main')).render(<><Navbar/><BottomNav/></>));
   `},plugins:[{name:'fixture',setup(b){
    b.onResolve({filter:/context\/AppContext$/},()=>({path:'context',namespace:'fixture'}));
    b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:`
     export const useApp=()=>({activeView:'home',language:'en',selectedCity:'Ras Al Khaimah',bookings:[],isLoggedIn:false,setActiveView:v=>document.body.dataset.view=v});
    `}));
   }}]});
  const css=['index','find-your-next','paper-picnic','paper-picnic-unified','paper-reference'].map(name=>readFileSync('src/'+name+'.css','utf8')).join('\n');
  writeFileSync(join(dir,'fixture.html'),`<meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0}.grid{display:grid}.grid-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}.flex{display:flex}.flex-col{flex-direction:column}.min-w-0{min-width:0}${css}</style><main></main><script src="nav.js"></script>`);
  const path=join(dir,'test.html');
  writeFileSync(path,`<body><script>
   const widths=[320,375,390,430,768,1279,1280,1440];
   let passed=0;
   for(const w of widths){
    const f=document.createElement('iframe');
    f.width=w;f.height=800;
    f.onload=()=>{
     try{
     const d=f.contentDocument;
     const visible=[...d.querySelectorAll('button')].filter(b=>b.offsetWidth);
     const profile=visible.filter(b=>b.innerText.trim()==='Profile');
     document.body.setAttribute('data-profile-'+w,profile.length+'-'+visible.map(b=>b.innerText).join(','));
     if(profile.length!==1||visible.some(b=>b.innerText.trim()==='Sign in'))return;
     const controls=[...d.querySelectorAll('header select')].map(s=>s.getBoundingClientRect());
     document.body.setAttribute('data-controls-'+w,controls.map(r=>[r.left,r.width]).join(';'));
     if(controls.length!==2||controls.some(r=>r.width<40||r.left<0||r.right>w+1)||controls[0].right>controls[1].left)return;
     profile[0].click();
     if(d.body.dataset.view==='profile')document.body.dataset.passed=++passed;
     }finally{f.remove()}
    };
    f.srcdoc=new TextDecoder().decode(Uint8Array.from(atob('${readFileSync(join(dir,'fixture.html')).toString("base64")}'),c=>c.charCodeAt(0)));document.body.append(f);
   }
  </script>`);
  const html=execFileSync(chrome!,['--headless','--disable-gpu','--disable-background-networking','--user-data-dir='+join(dir,'browser'),'--virtual-time-budget=5000','--dump-dom',pathToFileURL(path).href],{encoding:'utf8',maxBuffer:16*1024*1024,timeout:40000,stdio:['ignore','pipe','pipe']});
  assert.match(html.slice(0,html.indexOf("<script>")),/data-passed="8"/);
 }finally{rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:250})}
});
