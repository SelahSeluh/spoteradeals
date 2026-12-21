// Keep the first paint independent of React, application CSS, fonts and API calls.
import {customerText,customerLanguages} from './lib/customerLocale';
import {upgradeIntroPhoto} from './utils/introPhotos';
import {createStartupGate} from './utils/startupGate';
import {designText} from './lib/findNextCopy';
import type {Language} from './types';
const earlyIntro = document.getElementById('spotera-early-intro');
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
try{const saved=localStorage.getItem('spotera_lang') as Language;if(customerLanguages.some(code=>code===saved))language=saved}catch{}
document.documentElement.lang=language;document.documentElement.dir=language==='ar'||language==='ur'?'rtl':'ltr';
const tagline=document.getElementById('spotera-early-tagline');
const discovery=document.getElementById('spotera-early-discovery');
const skip=document.getElementById('spotera-early-skip') as HTMLButtonElement|null;
if(tagline)tagline.textContent=designText(language,'tagline');
if(discovery)discovery.textContent=designText(language,'discovery');
if(skip)skip.textContent=designText(language,'skip')+' →';
if(earlyIntro)earlyIntro.dir=language==='ar'||language==='ur'?'rtl':'ltr';
const gate=createStartupGate(()=>{earlyIntro?.remove();if(root)root.inert=false;},introVisible);
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
if(introVisible)earlyIntro?.querySelectorAll<HTMLImageElement>('img[data-hd-src]').forEach(img=>{if(img.dataset.hdSrc)upgradeIntroPhoto(img,img.dataset.hdSrc)});
if(introVisible)window.setTimeout(()=>gate.minimumElapsed(),reduced?0:2300);
skip?.addEventListener('click',()=>{
  skip.disabled=true;
  skip.textContent=designText(language,'wait');
  gate.skip();
});
const showRetry = () => {
  if (!root || document.getElementById('spotera-startup-retry')) return;
  const panel = document.createElement('div');
  panel.id='spotera-startup-retry';
  panel.setAttribute('role', 'alert');
  panel.style.cssText = 'padding:24px;text-align:center;background:#fff9ed;color:#15459c;font:600 16px/1.6 system-ui;position:fixed;inset:0;z-index:1001;display:grid;place-content:center;gap:16px';
  panel.textContent = customerText('SpoteraDeals is taking longer than expected to open.',language);
  const retry = document.createElement('button');
  retry.textContent = customerText('Try again',language);
  retry.style.cssText = 'padding:12px 24px;background:#15459c;color:white;border:0;border-radius:24px;font:inherit';
  retry.onclick = () => location.reload();
  panel.append(retry);
  root.before(panel);
};
const watchdog = window.setTimeout(showRetry, 15000);
void import('./bootstrap').then(({ mountApp }) => {
  mountApp(()=>{
    window.clearTimeout(watchdog);
    document.getElementById('spotera-startup-retry')?.remove();
    gate.appReady();
  });
  // Remote fonts are enhancement only; never hold back the intro or app.
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = "https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=Montserrat:wght@400;500;600;700;800&family=Noto+Sans+Arabic:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&family=Playfair+Display:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap";
  document.head.append(fonts);
}).catch(() => { window.clearTimeout(watchdog); showRetry(); });

export {};
