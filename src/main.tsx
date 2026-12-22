// Keep the first paint independent of React, application CSS, fonts and API calls.
import {isLaunchLocation} from './utils/launchLocation';
import {createStartupGate} from './utils/startupGate';
import {designText} from './lib/findNextCopy';
import {originalIntro,originalIntroVideo,restoreOriginalIntro} from './utils/introConfig';
import {safeMediaUrl} from './utils/postcardSlides';
import type {IntroAnimationConfig,Language} from './types';
const earlyIntro = document.getElementById('spotera-early-intro');
const appModule = import('./bootstrap');
let introSeen = false;
try { introSeen = sessionStorage.getItem('spotera_intro_seen') === 'true'; } catch {}
const showIntro = isLaunchLocation(location) && !introSeen;
const root = document.getElementById('root');
const introVisible=Boolean(showIntro && earlyIntro);
const staticLoader=document.getElementById('spotera-static-loader');
if(root){root.dataset.startupIntroHandled='true';root.inert=true;}
// Retain the same initial HTML element while React mounts the destination underneath.
if(earlyIntro){
  if(introVisible){document.documentElement.setAttribute('data-spotera-launch','');root?.before(earlyIntro);if(root)root.inert=true;}
  else earlyIntro.remove();
}
if(!introVisible)document.documentElement.removeAttribute('data-spotera-launch');
let language:Language='en';
try{const saved=localStorage.getItem('spotera_lang') as Language;if(['en','ar','ru','fr','ur','af','zh'].includes(saved))language=saved}catch{}
document.documentElement.lang=language;document.documentElement.dir=language==='ar'||language==='ur'?'rtl':'ltr';
const skip=document.getElementById('spotera-early-skip') as HTMLButtonElement|null;
if(earlyIntro)earlyIntro.dir=language==='ar'||language==='ur'?'rtl':'ltr';
const gate=createStartupGate(()=>{if(introVisible){try{sessionStorage.setItem('spotera_intro_seen','true')}catch{}}earlyIntro?.remove();staticLoader?.remove();document.documentElement.removeAttribute('data-spotera-launch');if(root)root.inert=false;document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#ffffff');},introVisible);
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let introTimer=0,slideTimer=0,skipped=false,mediaRevision=0,appliedConfig='';
if(introVisible){
 const started=Date.now();
 const apply=(config:IntroAnimationConfig|null)=>{
   if(!earlyIntro?.isConnected||skipped||!config||reduced)return;
   config=restoreOriginalIntro(config)!;
   const serialized=JSON.stringify(config);if(serialized===appliedConfig)return;appliedConfig=serialized;
   if(config.enabled===false){clearTimeout(introTimer);gate.minimumElapsed();return}
   const backdrop=earlyIntro.querySelector('.story-backdrop');
   const images=(config.slideshowImages||[]).map(safeMediaUrl).filter((v):v is string=>!!v);
   const video=config.backgroundType==='video'?safeMediaUrl(config.videoUrl):undefined;
   const image=config.backgroundType==='image'?safeMediaUrl(config.backgroundImageUrl):config.backgroundType==='slideshow'?images[0]:undefined;
   clearInterval(slideTimer);const revision=++mediaRevision;
   if(backdrop&&(video||image&&image!=='/find-your-next/map-4k.webp'||config.backgroundType==='solid')){
     const reveal=(el:HTMLElement)=>{if(!earlyIntro.isConnected||skipped||revision!==mediaRevision)return;earlyIntro.classList.toggle('spotera-custom-intro',!originalIntro(config));backdrop.replaceChildren(el)};
     if(video&&(!originalIntro(config)||!(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)){const el=document.createElement('video');el.autoplay=true;el.muted=true;el.playsInline=true;el.loop=!!config.videoLoop;el.preload='auto';el.poster='/find-your-next/map-1920.webp';el.addEventListener('loadeddata',()=>reveal(el),{once:true});el.src=video;el.load();void el.play().catch(()=>{})}
     else if(image){const el=document.createElement('img');el.alt='';el.onload=()=>{reveal(el)};el.src=image;let i=0;if(config.backgroundType==='slideshow'&&images.length>1)slideTimer=window.setInterval(()=>{if(!earlyIntro.isConnected){clearInterval(slideTimer);return}const next=new Image();next.onload=()=>{el.src=next.src};next.src=images[++i%images.length]},Math.max(1,Number(config.slideshowIntervalSeconds)||2)*1000)}
     else if(config.solidGradient){earlyIntro.classList.add('spotera-custom-intro');backdrop.replaceChildren();(backdrop as HTMLElement).style.background=`linear-gradient(135deg,${config.solidGradient.from},${config.solidGradient.via},${config.solidGradient.to})`;}
   }
   const logo=safeMediaUrl(config.logoUrl);const logoEl=earlyIntro.querySelector<HTMLImageElement>('.story-logo');if(logo&&logoEl&&logo!=='/spoteradeals-logo.png')logoEl.src=logo;
   const text=language==='ar'?config.textAr||config.text:language==='fr'?config.textFr||config.text:language==='ru'?config.textRu||config.text:config.text;
   if(text&&config.text!=='More fun, more together.'){const copy=earlyIntro.querySelector('.story-copy');if(copy){const p=document.createElement('p');p.textContent=text;copy.replaceChildren(p)}}
   const duration=Math.max(2.2,Math.min(10,Number(config.durationSeconds)||2.2));
   earlyIntro.style.setProperty('--story-duration',duration+'s');clearTimeout(introTimer);introTimer=window.setTimeout(()=>{clearInterval(slideTimer);gate.minimumElapsed()},Math.max(0,duration*1000-(Date.now()-started)));
 };
 introTimer=window.setTimeout(()=>gate.minimumElapsed(),reduced?0:2200);
 // Retain the original artwork on first paint; the browser can enhance it with motion after it loads.
 if(!reduced&&!(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)apply({enabled:true,backgroundType:'video',videoUrl:originalIntroVideo,durationSeconds:2.2,videoLoop:false} as IntroAnimationConfig);
 // A slow network never delays the default intro. Only publicly published settings are cached.
 try{apply(JSON.parse(localStorage.getItem('spotera_public_intro')||'null'))}catch{}
 void fetch('/api/intro-config',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(!d?.success)return;try{localStorage.setItem('spotera_public_intro',JSON.stringify(d.intro))}catch{}if(Date.now()-started<1800)apply(d.intro)}).catch(()=>{});
}
skip?.addEventListener('click',()=>{
  skipped=true;clearTimeout(introTimer);clearInterval(slideTimer);
  skip.disabled=true;
  skip.textContent=designText(language,'wait');
  gate.skip();
});
const startupRecovery:Record<string,string[]>={"en":["SpoteraDeals is taking longer than expected to open.","Try again"],"ar":["يستغرق فتح سبوتيرا ديلز وقتاً أطول من المتوقع.","حاول مرة أخرى"],"ru":["SpoteraDeals открывается дольше обычного.","Попробовать снова"],"fr":["SpoteraDeals met plus de temps que prévu à s’ouvrir.","Réessayer"],"ur":["اسپاٹیرا ڈیلز کھلنے میں معمول سے زیادہ وقت لے رہا ہے۔","دوبارہ کوشش کریں"],"af":["SpoteraDeals neem langer as verwag om oop te maak.","Probeer weer"],"zh":["SpoteraDeals打开时间超出预期。","重试"]};
const showRetry = () => {
  if (!root || document.getElementById('spotera-startup-retry')) return;
  const panel = document.createElement('div');
  panel.id='spotera-startup-retry';
  panel.setAttribute('role', 'alert');
  panel.style.cssText = 'padding:24px;text-align:center;background:#fff9ed;color:#15459c;font:600 16px/1.6 system-ui;position:fixed;inset:0;z-index:1001;display:grid;place-content:center;gap:16px';
  panel.textContent = (startupRecovery[language]||startupRecovery.en)[0];
  const retry = document.createElement('button');
  retry.textContent = (startupRecovery[language]||startupRecovery.en)[1];
  retry.style.cssText = 'padding:12px 24px;background:#15459c;color:white;border:0;border-radius:24px;font:inherit';
  retry.onclick = () => location.reload();
  panel.append(retry);
  if (earlyIntro) { earlyIntro.inert = true; earlyIntro.hidden = true; }
  staticLoader?.remove();
  root.before(panel);
  retry.focus();
};
const watchdog = window.setTimeout(showRetry, 15000);
void appModule.then(({ mountApp }) => {
  mountApp(()=>{
    window.clearTimeout(watchdog);
    document.getElementById('spotera-startup-retry')?.remove();
    gate.appReady();
  }, showRetry);
  // Remote fonts are enhancement only; never hold back the intro or app.
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.media = 'print';
  fonts.onload = () => { fonts.media = 'all'; };
  fonts.href = "https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=Montserrat:wght@400;500;600;700;800&family=Noto+Sans+Arabic:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&family=Playfair+Display:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap";
  document.head.append(fonts);
}).catch(() => { window.clearTimeout(watchdog); showRetry(); });

export {};
