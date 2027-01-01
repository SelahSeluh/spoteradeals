// Keep the first paint independent of React, application CSS, fonts and API calls.
import {Capacitor, CapacitorHttp} from '@capacitor/core';
import {createNativeApiFetch} from './utils/nativeApiFetch';
import {isLaunchLocation} from './utils/launchLocation';
import {createStartupGate} from './utils/startupGate';
import {designText} from './lib/findNextCopy';
import {primeLaunchSession} from './utils/launchSession';
import {primePublicConfig} from './utils/startupData';
import type {Language} from './types';
// Install only on the bundled iOS/Android app, before any startup API request.
if(Capacitor.isNativePlatform()){
  window.fetch=createNativeApiFetch(window.fetch.bind(window),options=>CapacitorHttp.request(options),window.location.href,
    (path,status)=>console.info('[Spotera Native API]',path,status));
}
const earlyIntro = document.getElementById('spotera-early-intro');
primeLaunchSession();
primePublicConfig();
const appModule = import('./bootstrap');
let introSeen = false;
try { introSeen = sessionStorage.getItem('spotera_intro_acknowledged_v2') === 'true'; } catch {}
const showIntro = isLaunchLocation(location) && !introSeen && !document.documentElement.hasAttribute('data-spotera-skip');
const root = document.getElementById('root');
const earlySkip=document.documentElement.hasAttribute('data-spotera-skip');
const introVisible=Boolean((showIntro || earlySkip) && earlyIntro);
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
// Reveal a committed, painted destination underneath the static intro. Decode the
// shared auth artwork first (bounded for slow networks); keep the overlay opaque until then.
let introFinished=false;
const finishIntro = () => {
  if(introFinished)return;
  introFinished=true;
  if(introVisible){try{sessionStorage.setItem('spotera_intro_acknowledged_v2','true')}catch{}}
  if(root){root.inert=false;delete root.dataset.startupDestinationPainted;}
  earlyIntro?.remove();
  document.documentElement.removeAttribute('data-spotera-launch');
  document.documentElement.removeAttribute('data-spotera-skip');
  staticLoader?.remove();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#ffffff');
  if(introVisible){
    const destination=root?.querySelector<HTMLElement>('#spotera-auth-screen h1, #spotera-auth-screen h2, main, [role="main"]');
    if(destination){destination.setAttribute('tabindex','-1');destination.focus({preventScroll:true});}
  }
};
const gate=createStartupGate(()=>{
  if(!earlyIntro||!introVisible||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    finishIntro();return;
  }
  earlyIntro.inert=true;
  earlyIntro.style.pointerEvents='auto';
  earlyIntro.style.setProperty('opacity','1','important');
  earlyIntro.style.setProperty('transition','opacity 520ms cubic-bezier(.22,.61,.36,1)','important');
  earlyIntro.style.setProperty('will-change','opacity');
  const artwork=root?.querySelector<HTMLImageElement>('.sd-auth-crisp-backdrop');
  const reveal=()=>{
    // Paint underneath while keeping the destination inert until the overlay is gone.
    if(root)root.dataset.startupDestinationPainted='true';
    staticLoader?.remove();
    // Make the destination paint in its final position before starting the fade.
    // A suspended animation frame must not leave a full-screen overlay indefinitely.
    let fadeStarted=false;
    const fade=()=>{
      if(fadeStarted||introFinished)return;
      fadeStarted=true;
      earlyIntro.addEventListener('transitionend',event=>{if(event.target===earlyIntro&&event.propertyName==='opacity')finishIntro()},{once:true});
      earlyIntro.style.setProperty('opacity','0','important');
      window.setTimeout(finishIntro,650);
    };
    requestAnimationFrame(()=>requestAnimationFrame(fade));
    window.setTimeout(fade,200);
  };
  if(artwork&&typeof artwork.decode==='function'){
    void Promise.race([artwork.decode().catch(()=>{}),new Promise<void>(resolve=>window.setTimeout(resolve,350))]).then(reveal);
  }else reveal();
},introVisible);
// Keep the first paint photographic. Published CMS video/slideshow settings must not
// replace the approved static skyline during startup.
const requestSkip=()=>{
  if(!introVisible)return;
  document.documentElement.setAttribute('data-spotera-skip','');
  if(skip){skip.disabled=true;skip.setAttribute('aria-busy','true');skip.textContent=designText(language,'wait');}
  gate.skip();
};
if(earlySkip){requestSkip();}
else if(introVisible){skip?.focus({preventScroll:true});}
skip?.addEventListener('click',requestSkip);
const startupRecovery:Record<string,string[]>={"en":["SpoteraDeals is taking longer than expected to open.","Try again"],"ar":["يستغرق فتح سبوتيرا ديلز وقتاً أطول من المتوقع.","حاول مرة أخرى"],"ru":["SpoteraDeals открывается дольше обычного.","Попробовать снова"],"fr":["SpoteraDeals met plus de temps que prévu à s’ouvrir.","Réessayer"],"ur":["اسپاٹیرا ڈیلز کھلنے میں معمول سے زیادہ وقت لے رہا ہے۔","دوبارہ کوشش کریں"],"af":["SpoteraDeals neem langer as verwag om oop te maak.","Probeer weer"],"zh":["SpoteraDeals打开时间超出预期。","重试"]};
const showRetry = () => {
  if (!root || document.getElementById('spotera-startup-retry')) return;
  const panel = document.createElement('div');
  panel.id='spotera-startup-retry';
  panel.setAttribute('role', 'alert');
  panel.style.cssText = 'padding:24px;text-align:center;background:#f5f9ff;color:#15459c;font:600 16px/1.6 system-ui;position:fixed;inset:0;z-index:1001;display:grid;place-content:center;gap:16px';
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
const watchdog = window.setTimeout(showRetry, 10000);
void appModule.then(({ mountApp }) => {
  mountApp(()=>{
    window.clearTimeout(watchdog);
    document.getElementById('spotera-startup-retry')?.remove();
    if(introVisible&&earlyIntro){
      earlyIntro.hidden=false;earlyIntro.inert=false;
      if(!document.documentElement.hasAttribute('data-spotera-skip'))skip?.focus({preventScroll:true});
    }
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



