// Keep the first paint independent of React, application CSS, fonts and API calls.
const earlyIntro = document.getElementById('spotera-early-intro');
let showIntro = location.pathname === '/' && !location.search && !location.hash;
try {
  if (JSON.parse(localStorage.getItem('spotera_intro_config') || '{}')?.enabled === false) showIntro = false;
} catch { /* Restricted storage must not interrupt startup. */ }
if (earlyIntro && !showIntro) earlyIntro.hidden = true;
const startedAt = performance.now();
const root = document.getElementById('root');
const showRetry = () => {
  if (!root || !document.getElementById('spotera-initial-loader')) return;
  const panel = document.createElement('div');
  panel.setAttribute('role', 'alert');
  panel.style.cssText = 'padding:24px;text-align:center;background:#fff9ed;color:#15459c;font:600 16px/1.6 system-ui;position:fixed;inset:0;z-index:1001;display:grid;place-content:center;gap:16px';
  panel.textContent = 'SpoteraDeals is taking longer than expected to open.';
  const retry = document.createElement('button');
  retry.textContent = 'Try again';
  retry.style.cssText = 'padding:12px 24px;background:#15459c;color:white;border:0;border-radius:24px;font:inherit';
  retry.onclick = () => location.reload();
  panel.append(retry);
  root.append(panel);
};
const watchdog = window.setTimeout(showRetry, 15000);
void import('./bootstrap').then(({ mountApp }) => {
  mountApp(startedAt);
  window.clearTimeout(watchdog);
  // Remote fonts are enhancement only; never hold back the intro or app.
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = "https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=Montserrat:wght@400;500;600;700;800&family=Noto+Sans+Arabic:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&family=Playfair+Display:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap";
  document.head.append(fonts);
}).catch(() => { window.clearTimeout(watchdog); showRetry(); });

export {};
