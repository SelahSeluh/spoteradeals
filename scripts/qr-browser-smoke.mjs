// Isolated cross-browser QR optical decoding and scanner interaction tests.
// Uses actual QR components and QR decoder, a controlled merchant response,
// and local-only synthetic video. Never contacts production or redeems a real pass.
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {resolve,join} from 'node:path';
import {readdirSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const require=createRequire(process.env.QA_PLAYWRIGHT_PACKAGE||import.meta.url);
const localRequire=createRequire(import.meta.url);
const {PNG}=localRequire('pngjs'),decode=localRequire('jsqr');
const playwright=require('playwright'),engine=process.env.QA_ENGINE||'chromium';
const reference='SP-FiXTuRE_9aBcD-q7Z2xL1XYZ';
const payload='https://spoteradeals.com/v#'+reference;
const out=resolve('qa-results',engine);mkdirSync(out,{recursive:true});
const bundle=await build({
 stdin:{contents:`
 import React from 'react';import{createRoot}from'react-dom/client';
 import{BookingQr}from'./src/components/BookingQr';
 import{VendorQrScanner}from'./src/components/VendorQrScanner';
 window.__qr={calls:[],redeemed:false,successes:0,mode:'denied',tracks:[],constraints:[],photo:'',closed:false};
 const qa=window.__qr;
 const root=createRoot(document.querySelector('#root'));
 qa.render=()=>root.render(<main className="w-full max-w-2xl mx-auto p-2 space-y-4 min-w-0"><BookingQr value={${JSON.stringify(reference)}}/><VendorQrScanner onRedeemedSuccess={()=>qa.successes++} onClose={()=>{qa.closed=true;root.unmount()}}/></main>);
 qa.render();
 const media=navigator.mediaDevices||{};
 Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:media});
 Object.defineProperty(media,'getUserMedia',{configurable:true,value:async constraints=>{
  qa.constraints.push(constraints);
  if(qa.mode==='denied')throw new DOMException('QA denied','NotAllowedError');
  if(qa.mode==='fallback'&&typeof constraints.video==='object')throw new DOMException('QA facing unsupported','OverconstrainedError');
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;
  const context=canvas.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,640,480);
  const image=new Image();image.src=qa.photo;await new Promise((r,j)=>{image.onload=r;image.onerror=j});
  context.imageSmoothingEnabled=false;context.drawImage(image,170,90,300,300);
  const stream=canvas.captureStream(8);
  qa.tracks.push(...stream.getTracks());
  // Explicitly trigger frames in browsers that only capture on canvas updates.
  const timer=setInterval(()=>{if(stream.getTracks().every(t=>t.readyState==='ended')){clearInterval(timer);return;}context.drawImage(image,170,90,300,300);stream.getVideoTracks()[0]?.requestFrame?.()},120);
  if(qa.mode==='late')await new Promise(r=>setTimeout(r,1000));
  return stream;
 }});
 `,resolveDir:process.cwd(),loader:'tsx'},
 bundle:true,format:'iife',platform:'browser',write:false,
 plugins:[{name:'isolated-qa-context',setup(b){
  b.onResolve({filter:/\.\.\/context\/AppContext$/},()=>({path:'context',namespace:'fixture'}));
  b.onResolve({filter:/\.\/LocaleText$/},()=>({path:'locale',namespace:'fixture'}));
  b.onLoad({filter:/.*/,namespace:'fixture'},args=>({loader:'js',contents:args.path==='locale'?'export function LocaleText({value}){return value}':`
    export function useApp(){return{isAdminAuthenticated:false,isPartnerAuthenticated:true,redeemCode:async(code)=>{
      const qa=window.__qr;qa.calls.push(code);await new Promise(r=>setTimeout(r,70));
      if(code!==${JSON.stringify(reference)})return{success:false,message:'Voucher not found for your business.'};
      if(qa.redeemed)return{success:false,message:'Voucher is redeemed. It cannot be redeemed.'};
      qa.redeemed=true;return{success:true,type:'booking',code,message:'Voucher redeemed successfully.'};
    }}}
  `}));
 }}]
});
const js=bundle.outputFiles[0].text;
const assets=resolve('dist/assets');
const css=readdirSync(assets).filter(x=>x.endsWith('.css')).map(x=>readFileSync(join(assets,x),'utf8')).join('\n');
const server=createServer((req,res)=>{
 if(req.url==='/v'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(readFileSync('public/v/index.html','utf8'))}
 if(req.url==='/voucher-reference.js'){res.writeHead(200,{'Content-Type':'text/javascript'});return res.end(readFileSync('public/voucher-reference.js','utf8'))}
 if(req.url==='/qr.js'){res.writeHead(200,{'Content-Type':'text/javascript'});return res.end(js)}
 if(req.url==='/qr.css'){res.writeHead(200,{'Content-Type':'text/css'});return res.end(css)}
 res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/qr.css"></head><body><div id="root"></div><script src="/qr.js"></script></body></html>');
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await playwright[engine].launch({headless:true});
const results=[];
const sizes=[['compact-folded',280,653,1],['old-phone',320,568,2],['mid-android',360,640,2],['iphone',390,844,3],['large-android',430,932,3],['wide-folded',540,720,2],['unfolded',720,900,2],['tablet',834,1194,2],['landscape',844,390,1],['pc',1440,900,1]];
async function scenario([name,width,height,dpr],camera=false){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:width<1024,serviceWorkers:'block'});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const result={name,width,height,dpr,steps:[],passed:false};
 try{
  await page.goto(url);
  const symbol=page.getByRole('img',{name:'Booking QR code'});
  await symbol.waitFor({state:'visible'});
  const bbox=await symbol.boundingBox();
  assert.ok(bbox&&bbox.width>=120&&bbox.width<=width&&Math.abs(bbox.width-bbox.height)<2,'QR should remain square and readable '+JSON.stringify(bbox));
  const png=await symbol.screenshot();const bitmap=PNG.sync.read(png);
  assert.equal(decode(new Uint8ClampedArray(bitmap.data),bitmap.width,bitmap.height,{inversionAttempts:'attemptBoth'})?.data,payload,'actual rendered QR did not decode');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+3),'horizontal overflow');
  result.steps.push('rendered QR decoded at actual screenshot resolution');
  if(name==='unfolded'){
    await page.setViewportSize({width:280,height:653});
    const after=PNG.sync.read(await symbol.screenshot());assert.equal(decode(new Uint8ClampedArray(after.data),after.width,after.height)?.data,payload);
    await page.setViewportSize({width,height});result.steps.push('QR remained readable after folding and unfolding');
  }
  const scanner=page.getByTestId('vendor-qr-scanner');
  await scanner.getByRole('button',{name:'Launch Camera'}).click();
  await scanner.getByText(/Camera permission denied/).waitFor();
  assert.equal(await page.evaluate(()=>window.__qr.calls.length),0);
  result.steps.push('permission denied gracefully, no redemption');
  await scanner.locator('input[type=file]').setInputFiles({name:'ticket.png',mimeType:'image/png',buffer:png});
  const input=scanner.getByRole('textbox',{name:'Manual Booking Ref Code or Voucher Number'});
  await page.waitForFunction(ref=>document.querySelector('input[type=text]')?.value===ref,reference);
  assert.equal(await input.inputValue(),reference);
  assert.equal(await page.evaluate(()=>window.__qr.calls.length),0,'photo preview must not automatically redeem');
  result.steps.push('local QR photo preserves full reference');
  await scanner.getByRole('button',{name:'Verify Code'}).click();
  await scanner.getByTestId('voucher-result').getByText('VALID & VERIFIED').waitFor();
  assert.deepEqual(await page.evaluate(()=>window.__qr.calls),[reference]);
  await input.fill(reference);await scanner.getByRole('button',{name:'Verify Code'}).click();
  await scanner.getByText('Voucher is redeemed. It cannot be redeemed.').waitFor();
  assert.equal(await page.evaluate(()=>window.__qr.successes),1);
  result.steps.push('exact manual verification succeeds once; duplicate rejected');
  await scanner.locator('input[type=file]').setInputFiles({name:'not-a-qr.png',mimeType:'image/png',buffer:PNG.sync.write(new PNG({width:32,height:32}))});
  await scanner.getByText(/No readable QR was found/).waitFor();
  result.steps.push('blank image rejected safely');
  if(camera){
    const supported=await page.evaluate(()=>typeof HTMLCanvasElement.prototype.captureStream==='function');
    if(supported){
      await page.evaluate(photo=>{const q=window.__qr;q.photo=photo;q.mode='fallback';q.redeemed=false;q.calls=[];q.successes=0},'data:image/png;base64,'+png.toString('base64'));
      await scanner.getByRole('button',{name:'Launch Camera'}).click();
      await scanner.getByTestId('voucher-result').getByText('VALID & VERIFIED').waitFor({timeout:15000});
      await page.waitForTimeout(3500);
      assert.deepEqual(await page.evaluate(()=>window.__qr.calls),[reference],'stationary code was submitted again');
      assert.ok(await page.evaluate(()=>window.__qr.tracks.every(t=>t.readyState==='ended')),'camera remained active');
      assert.ok(await page.evaluate(()=>window.__qr.constraints.some(c=>c.video===true)),'unconstrained fallback was not attempted');
      result.steps.push('live synthetic camera, fallback camera constraints, one submission, tracks released');
      await page.evaluate(()=>{window.__qr.mode='late';window.__qr.calls=[]});
      await scanner.getByRole('button',{name:'Launch Camera'}).click();
      await scanner.getByRole('button',{name:'Cancel camera'}).click();
      await page.waitForTimeout(1400);
      assert.ok(await page.evaluate(()=>window.__qr.tracks.every(t=>t.readyState==='ended')));
      assert.equal(await page.evaluate(()=>window.__qr.calls.length),0);
      result.steps.push('late camera permission response disposed safely');
    }else result.steps.push('synthetic live camera unavailable in this browser; optical photo and manual path verified');
  }
  if(name==='pc'){
    // A phone's ordinary QR camera opens a URL. Verify the destination shows exactly the original code,
    // without automatically contacting the booking API or attempting any check-in.
    const landing=await context.newPage(),requests=[];
    landing.on('request',req=>requests.push(req.url()));
    await landing.goto(url+'/v#'+reference);
    await landing.locator('#reference').waitFor({state:'visible'});
    assert.equal(await landing.locator('#reference').textContent(),reference);
    assert.ok(!requests.some(u=>u.includes('/api/')));
    assert.ok(requests.every(u=>!new URL(u).pathname.includes(reference)&&!new URL(u).search.includes(reference)));
    await landing.close();
    result.steps.push('ordinary-camera link opens a private reference page without redemption');
  }
  assert.deepEqual(errors,[]);
  result.passed=true;console.log('PASS QR',engine,name,result.steps.join('; '));
 }catch(error){result.error=String(error);result.errors=errors;await page.screenshot({path:join(out,'qr-'+name+'.png')}).catch(()=>{});console.error('FAIL QR',engine,name,String(error));}
 finally{results.push(result);await context.close();}
}
try{for(let i=0;i<sizes.length;i+=3)await Promise.all(sizes.slice(i,i+3).map(s=>scenario(s,s[0]==='old-phone')))}
finally{await browser.close();server.close();writeFileSync(join(out,'qr-report.json'),JSON.stringify({engine,results},null,2))}
const passed=results.filter(x=>x.passed).length;console.log('QR',engine,passed+'/'+results.length,'device layouts passed');
if(passed!==results.length)process.exitCode=1;
