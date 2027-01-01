// Run against the built frontend only. Requires playwright-core and Edge.
const {chromium,firefox}=require('playwright-core');
const express=require('express');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const app=express();
app.use(express.static('dist'));
const routes='home explore family requests categories deal-detail business-detail coupons bookings wishlist membership about contact faq privacy settings terms profile admin partners rewards search booking-confirm auth'.split(' ');
async function check(browser,base,[width,height,lang]){
 const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block',hasTouch:width<800});
 const errors=[];
 const report={width,height,lang,controls:0,markers:0,issues:[]};
 await page.addInitScript(l=>localStorage.setItem('spotera_lang',l),lang);
 page.setDefaultTimeout(18000);
 page.on('pageerror',e=>errors.push(e.stack));

 await page.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin!==base)return route.abort();
   if(width===390&&url.pathname.startsWith('/api/'))await new Promise(r=>setTimeout(r,500));
   if(width!==360&&url.pathname==='/api/auth/me')return route.fulfill({json:{authenticated:false}});
   if(url.pathname.startsWith('/api/'))return route.fulfill({status:503,json:{}});
   return route.continue();
 });
 await page.goto(base);
 await page.waitForTimeout(750);
 const skip=page.locator('#spotera-early-skip');
 await skip.waitFor();
 await skip.focus();await page.keyboard.press('Enter');
 await page.locator('main[data-paper-page=home],.sd-auth-guest').first().waitFor();
 if(width!==360)assert.ok(await page.locator('.sd-auth-guest').isVisible(),'intro must lead to authentication');
 assert.equal(await page.getAttribute('html','dir'),lang==='ar'?'rtl':'ltr');
 if(await page.locator('.sd-auth-guest').isVisible())await page.locator('.sd-auth-guest').click();
 await page.locator('main[data-paper-page=home]').waitFor();
 if(lang==='en')assert.equal(await page.getByRole('button',{name:'Profile',exact:true}).count(),1);
 if(process.env.AXE)await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 for(const view of routes){
   await page.evaluate(view=>location.hash=view,view);
   const auth=['auth','profile','admin'].includes(view);
   await page.locator(auth?'.sd-auth-fields':'main[data-paper-page="'+view+'"]').first().waitFor();
   await page.waitForTimeout(180);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,width+' overflow '+view);
   report.controls+=await page.locator('button:visible,a:visible,select:visible,input:visible,textarea:visible').count();
   if(process.env.AXE&&['home','auth','explore','search','requests'].includes(view)){
     const issues=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes.map(n=>n.target.join(' '))]));
     if(issues.length)report.issues.push([view,issues]);
   }
   if(view==='home'){
     const photo=page.locator('article img[src^="/places/"],article img[src^="/home-media/"]').first();
     await photo.scrollIntoViewIfNeeded();
     await photo.evaluate(image=>image.decode());
     await page.evaluate(()=>window.scrollTo(0,0));
   }
   if(view==='business-detail'&&lang==='en')await page.getByRole('heading',{name:'Venue unavailable'}).waitFor();
   if(view==='explore'){
     const search=page.locator('.sd-search input').first();
     await search.fill('no-match-182732');await search.fill('');
     const category=page.locator('.sd-cats button');
     await category.nth(1).click();assert.equal(await category.nth(1).getAttribute('aria-pressed'),'true');
     await category.first().click();
     await page.locator('.sd-filter-btn').click();
     const sort=page.locator('.sd-filter-panel select').first();
     await sort.selectOption('low');await page.keyboard.press('Escape');
     await page.locator('dialog.sd-filter-panel').waitFor({state:'hidden'});
     await page.locator('.sd-segment button').last().click();
     await page.locator('.leaflet-container').waitFor();
     await page.locator('.sd-discovery p[role=status]').first().waitFor();
     const locate=page.locator('.sd-map-tools button').first();
     const box=await locate.boundingBox();
     assert.ok(box&&box.width>=44&&box.height>=44&&box.x>=0&&box.x+box.width<=width,'location button '+JSON.stringify(box));
     const markers=page.locator('.leaflet-marker-pane .leaflet-marker-icon');
     report.markers=await markers.count();
     assert.ok(report.markers>0);
     if(report.markers){
       await markers.first().focus();
       await page.keyboard.press('Enter');
       const detail=page.locator('.sd-map-wrap h3,.sd-map-wrap .leaflet-popup-content').first();
       await detail.waitFor({timeout:3000});
       await page.keyboard.press('Escape');
       await detail.waitFor({state:'hidden',timeout:3000});
     }
     await page.evaluate(()=>Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition:(_,deny)=>deny({code:1})}}));
     await locate.click();
     await page.locator('.sd-map-wrap p[role=status]').nth(1).waitFor({timeout:3000});
     await page.evaluate(()=>Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition:ok=>ok({coords:{latitude:25.1972,longitude:55.2744}})}}));
     await locate.click();
     await page.locator('.custom-user-marker').waitFor({timeout:5000});
     await page.locator('.sd-map-tools button').last().click();
     await page.locator('.leaflet-control-zoom-in').click();
     continue; // Navigate away during zoom.
   }
 }
 await page.locator('input[type=password]').fill('sample');
 await page.locator('.fn-password button').click();
 assert.equal(await page.locator('.fn-password input').getAttribute('type'),'text');
 await page.locator('.sd-auth-tabs button').last().click();
 assert.equal(await page.locator('input:visible').count(),4);
 await page.locator('.sd-auth-tabs button').first().click();
 await page.locator('.sd-auth-forgot').click();
 await page.locator('.sd-auth-recovery').waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS',routes.length,JSON.stringify(report));
 await page.close();
}
(async()=>{
 const server=app.listen(0,'127.0.0.1');
 await once(server,'listening');
 let browser;
 try{
   browser=process.env.BROWSER_CHANNEL==='firefox'?await firefox.launch():await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true});
   const base='http://127.0.0.1:'+server.address().port;
   const results=await Promise.allSettled((process.env.AXE?[[390,844,'en'],[844,390,'ar']]:[[320,640,'en'],[360,800,'ar'],[390,844,'en'],[844,390,'ar'],[768,1024,'ar'],[1440,900,'en']]).map(config=>check(browser,base,config)));
   for(const result of results)if(result.status==='rejected'){console.error(result.reason);process.exitCode=1}
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
