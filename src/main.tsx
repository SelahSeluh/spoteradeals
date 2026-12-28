// Keep the first paint independent of React, application CSS, fonts and API calls.
import {isLaunchLocation} from './utils/launchLocation';
import {createStartupGate} from './utils/startupGate';
import {designText} from './lib/findNextCopy';
import {primeLaunchSession} from './utils/launchSession';
import {primePublicConfig} from './utils/startupData';
import type {Language} from './types';
const earlyIntro = document.getElementById('spotera-early-intro');
primeLaunchSession();
primePublicConfig();
const appModule = import('./bootstrap');
let introSeen = false;
try { introSeen = sessionStorage.getItem('spotera_intro_seen') === 'true'; } catch {}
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
const gate=createStartupGate(()=>{if(introVisible){try{sessionStorage.setItem('spotera_intro_seen','true')}catch{}}if(root)root.inert=false;staticLoader?.remove();if(earlyIntro&&introVisible&&!document.documentElement.hasAttribute('data-spotera-skip')&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){earlyIntro.inert=true;earlyIntro.style.pointerEvents='none';earlyIntro.style.transition='opacity 160ms ease-out';earlyIntro.style.opacity='0';window.setTimeout(()=>{earlyIntro.remove();document.documentElement.removeAttribute('data-spotera-launch');},180);}else{earlyIntro?.remove();document.documentElement.removeAttribute('data-spotera-launch');}document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#ffffff');},introVisible);
// Keep the first paint photographic. Published CMS video/slideshow settings must not
// replace the approved static skyline during startup.
let introTimer=0;
if(earlySkip){
  if(skip){skip.disabled=true;skip.textContent=designText(language,'wait')}
  gate.skip();
}else if(introVisible){
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const introStarted=performance.getEntriesByName('spotera-intro-start')[0]?.startTime??performance.now();
  introTimer=window.setTimeout(()=>gate.minimumElapsed(),reduced?0:Math.max(0,2600-(performance.now()-introStarted)));
}
skip?.addEventListener('click',()=>{
  clearTimeout(introTimer);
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



