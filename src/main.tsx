// Keep the first paint independent of React, application CSS, fonts and API calls.
import {upgradeIntroPhoto} from './utils/introPhotos';
import {createStartupGate} from './utils/startupGate';
import {designText} from './lib/findNextCopy';
import type {Language} from './types';
const earlyIntro = document.getElementById('spotera-early-intro');
const appModule = import('./bootstrap');
let showIntro = location.pathname === '/' && !location.search && !location.hash;
try {
  if (JSON.parse(localStorage.getItem('spotera_intro_config') || '{}')?.enabled === false) showIntro = false;
} catch { /* Restricted storage must not interrupt startup. */ }
const root = document.getElementById('root');
const introVisible=Boolean(showIntro && earlyIntro);
if(root) root.dataset.startupIntroHandled='true';
// Retain the same initial HTML element while React mounts the destination underneath.
if(earlyIntro){
  if(introVisible){root?.before(earlyIntro);if(root)root.inert=true;}
  else earlyIntro.remove();
}
let language:Language='en';
try{const saved=localStorage.getItem('spotera_lang') as Language;if(['en','ar','ru','fr','ur','af','zh'].includes(saved))language=saved}catch{}
document.documentElement.lang=language;document.documentElement.dir=language==='ar'||language==='ur'?'rtl':'ltr';
const tagline=document.getElementById('spotera-early-tagline');
const discovery=document.getElementById('spotera-early-discovery');
const ticket=document.getElementById('spotera-early-ticket');
const skip=document.getElementById('spotera-early-skip') as HTMLButtonElement|null;
if(tagline)tagline.textContent=designText(language,'tagline');
if(discovery)discovery.textContent=designText(language,'discovery');
if(ticket)ticket.textContent=designText(language,'allCities');
if(skip)skip.textContent=designText(language,'skip')+' →';
if(earlyIntro)earlyIntro.dir=language==='ar'||language==='ur'?'rtl':'ltr';
const gate=createStartupGate(()=>{earlyIntro?.remove();if(root)root.inert=false;},introVisible);
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
if(introVisible)earlyIntro?.querySelectorAll<HTMLImageElement>('img[data-hd-src]').forEach(img=>{if(img.dataset.hdSrc)upgradeIntroPhoto(img,img.dataset.hdSrc)});
let returning=false;
try {returning=sessionStorage.getItem('spotera_intro_seen')==='true';sessionStorage.setItem('spotera_intro_seen','true')}catch{}
if(introVisible)window.setTimeout(()=>gate.minimumElapsed(),reduced||returning?0:650);
skip?.addEventListener('click',()=>{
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
  root.before(panel);
};
const watchdog = window.setTimeout(showRetry, 15000);
void appModule.then(({ mountApp }) => {
  mountApp(()=>{
    window.clearTimeout(watchdog);
    document.getElementById('spotera-startup-retry')?.remove();
    gate.appReady();
  });
  // Remote fonts are enhancement only; never hold back the intro or app.
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.media = 'print';
  fonts.onload = () => { fonts.media = 'all'; };
  fonts.href = "https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=Montserrat:wght@400;500;600;700;800&family=Noto+Sans+Arabic:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&family=Playfair+Display:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap";
  document.head.append(fonts);
}).catch(() => { window.clearTimeout(watchdog); showRetry(); });

export {};
