// Cross-browser smoke tests of the compiled production UI. The HTTP fixture is local;
// never sends credentials, account changes or bookings to Spotera's production backend.
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {createReadStream,existsSync,statSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const require=createRequire(process.env.QA_PLAYWRIGHT_PACKAGE || import.meta.url);
const playwright=require('playwright');
const engine=process.env.QA_ENGINE || 'chromium';
const root=resolve('dist');
const out=resolve('qa-results',engine);
mkdirSync(out,{recursive:true});
const account={id:'layout-fixture',name:'Test Customer',email:'layout-test@example.invalid',phone:'',username:'layout-test',avatar:'',gender:'Family',age:32,location:'Dubai',role:'CUSTOMER',membership:'Free',savedDealIds:[],notifications:[],walletBalanceAED:0,walletEarnedTotalAED:0,walletUsedTotalAED:0,walletTransactions:[],refundPoints:0};
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.mp4':'video/mp4','.ico':'image/x-icon'};
const server=createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 const json=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value))};
 if(url.pathname.startsWith('/api/')){
   const logged=(req.headers.cookie||'').includes('spotera_qa=verified');
   switch(url.pathname){
    case '/api/auth/me':return json(200,logged?{authenticated:true,user:account}:{authenticated:false});
    case '/api/auth/status':return json(200,{adminConfigured:true,accountsConfigured:true});
    case '/api/public-catalog':case '/api/app-config':return json(200,{success:true,contentVersion:'fixture',deals:[],businesses:[],coupons:[]});
    case '/api/health':return json(200,{status:'ok',databaseReady:true,paymentsConfigured:false,accountsConfigured:true});
    case '/api/auth/login':
      if(req.method!=='POST')return json(405,{success:false});
      req.resume();res.setHeader('Set-Cookie','spotera_qa=verified; HttpOnly; Path=/; SameSite=Strict');return json(200,{success:true,token:'cookie-session',user:account});
    case '/api/auth/logout':
      req.resume();res.setHeader('Set-Cookie','spotera_qa=; Path=/; Max-Age=0');return json(200,{success:true});
    case '/api/bookings':
      return req.method==='GET'&&logged?json(200,{success:true,bookings:[],refundPoints:0}):json(403,{success:false,message:'Payments are not configured'});
    default:if(req.method!=='GET')req.resume();return json(503,{success:false,message:'Service unavailable in isolated QA'});
   }
 }
 let file=resolve(root,'.'+decodeURIComponent(url.pathname));
 if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403).end();return}
 if(existsSync(file)&&statSync(file).isDirectory())file=join(file,'index.html');
 if(!existsSync(file)){
  if(extname(file)){res.writeHead(404).end();return}
  file=join(root,'index.html');
 }
 res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
 createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await playwright[engine].launch({headless:true});
const sizes=[
 ['very-narrow-folded',280,653,'en'],['old-compact',320,568,'en'],['android-small',360,640,'en'],
 ['iphone',390,844,'en'],['large-phone',430,932,'en'],['folded-wide',540,720,'en'],
 ['fold-unfolded',720,900,'en'],['tablet',768,1024,'en'],['ipad',834,1194,'en'],
 ['mobile-landscape',844,390,'en'],['tablet-landscape',1180,820,'en'],
 ['laptop',1366,768,'en'],['desktop',1920,1080,'en'],['rtl-phone',320,700,'ar'],['rtl-tablet',834,1194,'ar']
];
const reports=[];
const settle=async(page,view)=>{
 const main=page.locator('main[data-paper-page="'+view+'"]');
 await main.waitFor({state:'visible',timeout:12000});
 await page.waitForFunction(v=>document.querySelector('main[data-paper-page="'+v+'"]')?.getAttribute('aria-busy')!=='true',view,{timeout:12000});
};
async function layout(page,label){
 const measurement=await page.evaluate(()=>{
   const w=document.documentElement.clientWidth;
   const body=Math.max(document.documentElement.scrollWidth,document.body.scrollWidth);
   const problems=[],smallControls=[];
   const main=document.querySelector('main[data-paper-page]')||document.querySelector('.pp-auth')||document.body;
   const isVisible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
   for(const el of main.querySelectorAll('button,input:not([type=checkbox]):not([type=radio]),select,textarea')){
     if(!isVisible(el)||el.closest('[aria-hidden=true], [hidden]'))continue;
     const r=el.getBoundingClientRect();
     if(el.tagName==='BUTTON'&&(r.width<44||r.height<44)&&r.left>=0&&r.right<=w&&smallControls.length<15){
       smallControls.push({label:(el.getAttribute('aria-label')||el.textContent||el.getAttribute('title')||'(unlabelled)').trim().slice(0,60),size:[Math.round(r.width),Math.round(r.height)]});
     }
     if(r.width>w+3)problems.push((el.getAttribute('aria-label')||el.textContent||el.tagName).trim().slice(0,45)+' width '+Math.round(r.width));
   }
   return {width:w,scrollWidth:body,oversizedControls:problems.slice(0,8),smallControls};
 });
 assert.ok(measurement.scrollWidth<=measurement.width+4,label+' document widened: '+JSON.stringify(measurement));
 assert.equal(measurement.oversizedControls.length,0,label+' oversized controls: '+JSON.stringify(measurement));
 return measurement;
}
const href=(view)=>origin+'/?qa='+encodeURIComponent(view)+'#'+view;
async function runCase([name,width,height,lang],fallback=false){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<1024,serviceWorkers:'block',locale:lang==='ar'?'ar-AE':'en-US',reducedMotion:'reduce'});
 await context.addInitScript(({lang,fallback})=>{try{localStorage.setItem('spotera_lang',lang)}catch{};if(fallback&&window.HTMLDialogElement){Object.defineProperty(HTMLDialogElement.prototype,'showModal',{value:undefined,configurable:true});Object.defineProperty(HTMLDialogElement.prototype,'close',{value:undefined,configurable:true})}},{lang,fallback});
 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(origin+'/')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();return route.abort()});
 const page=await context.newPage();
 const errors=[],steps=[],accessibility=[],networkEvents=[];
 const activeRequests=new Set();
 page.on('request',r=>{if(r.url().startsWith(origin+'/api/')) activeRequests.add(r)});
 for(const event of ['requestfinished','requestfailed'])page.on(event,r=>{activeRequests.delete(r);if(event==='requestfailed'&&r.url().startsWith(origin+'/api/'))networkEvents.push({path:new URL(r.url()).pathname,error:r.failure()?.errorText})});
 async function routeTo(view){await page.evaluate(v=>{window.location.hash='#'+v},view);}
 async function drain(){await page.waitForTimeout(75);for(let n=0;n<40&&activeRequests.size;n++)await page.waitForTimeout(25)}
 const runA11y=engine==='chromium'&&['old-compact','iphone','ipad','laptop','rtl-phone','legacy-dialog'].includes(name);
 async function audit(label){
   if(!runA11y)return;
   if(!await page.evaluate(()=>Boolean(window.axe)))await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
   const result=await page.evaluate(()=>window.axe.run({runOnly:{type:'rule',values:['button-name','link-name','color-contrast','label','select-name','aria-valid-attr-value']}}));
   accessibility.push({label,violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.slice(0,15).map(n=>({target:n.target,summary:n.failureSummary}))}))});
 }
 page.on('pageerror',err=>errors.push(err.message));
 page.on('console',m=>{if(m.text().startsWith('[QA unhandled rejection]'))networkEvents.push({unhandled:m.text()})});
 await context.addInitScript(()=>window.addEventListener('unhandledrejection',e=>console.error('[QA unhandled rejection]',String(e.reason?.stack||e.reason))));
 try{
   await page.goto(href('auth'));
   await page.locator('.sd-auth-guest').waitFor({state:'visible',timeout:12000});
   steps.push(['auth',await layout(page,'auth')]);await audit('auth');
   const tabs=page.locator('.sd-auth-tabs [role=tab]');
   await tabs.nth(1).click();await tabs.nth(1).getAttribute('aria-selected').then(v=>assert.equal(v,'true'));
   steps.push(['registration',await layout(page,'registration')]);await tabs.nth(0).click();
   const toggle=page.locator('.fn-password button');await toggle.click();assert.equal(await page.locator('.fn-password input').getAttribute('type'),'text');await toggle.click();
   await page.locator('.sd-auth-guest').click();await settle(page,'home');steps.push(['home',await layout(page,'home')]);await audit('home');
   const tabbar=page.getByTestId('tab-bar');
   if(await tabbar.isVisible()){await tabbar.locator('button').nth(1).click();await settle(page,'explore')}
   else {await routeTo('explore');await settle(page,'explore')}
   steps.push(['explore',await layout(page,'explore')]);await audit('explore');
   await page.locator('.sd-filter-btn').click();
   await page.locator('.sd-filter-panel[open]').waitFor({state:'visible',timeout:8000});
   if(fallback)assert.ok(await page.locator('.sd-filter-panel.sd-filter-fallback').isVisible(),'legacy modal fallback missing');
   await audit('filter-dialog');
   const bounds=await page.locator('.sd-filter-panel').boundingBox();
   assert.ok(bounds && bounds.x>=-3 && bounds.x+bounds.width<=width+3 && bounds.y>=-3 && bounds.y+bounds.height<=height+3,'filter bounds '+JSON.stringify(bounds));
   await page.locator('.sd-fields select').first().selectOption('high');
   await page.locator('.sd-fields select').first().selectOption('low');
   await page.locator('.sd-panel-top button').click();
   await page.locator('.sd-filter-panel[open]').waitFor({state:'hidden'});
   assert.equal(await page.locator('.spotera-quick-sort select').inputValue(),'low');
   await page.locator('.sd-search input[type=search]').fill('birthday');
   await page.locator('.sd-search input[type=search]').fill('');
   const cats=page.locator('.sd-cats button');
   if(await cats.count()>1){await cats.nth(1).click();await cats.nth(0).click()}
   const map=page.locator('.sd-segment button').nth(1);
   if(await map.count()&&await map.isEnabled()){await map.click();assert.equal(await map.getAttribute('aria-pressed'),'true');await page.locator('.sd-segment button').nth(0).click()}
   if(fallback){await page.locator('.sd-filter-btn').click();await page.keyboard.press('Escape');await page.locator('.sd-filter-panel[open]').waitFor({state:'hidden'});}
   steps.push(['explore-interactions',await layout(page,'explore-interactions')]);
   for(const view of ['requests','bookings','rewards','settings','about','faq','contact','privacy','terms','categories','search']){
     await routeTo(view);await settle(page,view);steps.push([view,await layout(page,view)])
   }
   await routeTo('profile');await page.locator('.sd-auth-guest').waitFor({state:'visible',timeout:12000});
   steps.push(['guest-profile-gate',await layout(page,'guest-profile-gate')]);
   // Simulated cookie-backed login: this never uses the production backend.
   await page.locator('.sd-auth-fields input[type=email]').fill(account.email);
   await page.locator('.fn-password input').fill('FixturePassword-123');
   await page.locator('.sd-auth-submit').click();
   await page.locator('.sd-auth-submit').waitFor({state:'hidden',timeout:12000});
   await routeTo('profile');await settle(page,'profile');
   // One real document reload restores the fixture's HttpOnly cookie. Drain completed reads first;
   // routine navigation is tested through the SPA, not by repeatedly destroying the browser document.
   await drain();await page.reload();await settle(page,'profile');steps.push(['mock-signed-in-profile',await layout(page,'mock-signed-in-profile')]);await audit('profile');
   for(const view of ['bookings','rewards','settings']){await routeTo(view);await settle(page,view);steps.push(['mock-signed-in-'+view,await layout(page,view)])}
   if(name==='fold-unfolded'){await page.setViewportSize({width:360,height:800});await layout(page,'folded-live-resize');await page.setViewportSize({width:720,height:900});await layout(page,'unfolded-live-resize')}
   await drain();assert.deepEqual(errors,[],'uncaught browser errors');
   assert.equal(accessibility.flatMap(a=>a.violations).length,0,'accessibility rule findings');
   reports.push({name,width,height,lang,fallback,passed:true,steps,accessibility,networkEvents});console.log('PASS',engine,name,steps.length+' screens');
 }catch(err){
   await page.screenshot({path:join(out,name+'.png'),fullPage:false}).catch(()=>{});
   reports.push({name,width,height,lang,fallback,passed:false,steps,errors,accessibility,networkEvents,error:String(err)});console.error('FAIL',engine,name,String(err));
 }finally{await context.close()}
}
try{
 const cases=[...sizes,[ 'legacy-dialog',320,568,'en']];
 // Keep each browser job bounded; small batches avoid runner memory spikes.
 for(let i=0;i<cases.length;i+=3)await Promise.all(cases.slice(i,i+3).map(v=>runCase(v,v[0]==='legacy-dialog')));
}finally{await browser.close();server.close();writeFileSync(join(out,'report.json'),JSON.stringify({engine,results:reports},null,2))}
const failed=reports.filter(r=>!r.passed);
console.log(engine, reports.length-failed.length+'/'+reports.length,'viewport scenarios passed');
if(failed.length)process.exitCode=1;
