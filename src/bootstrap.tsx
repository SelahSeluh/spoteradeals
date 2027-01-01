import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import '@fontsource/nunito-sans/400.css';
import '@fontsource/nunito-sans/700.css';
import { Capacitor } from '@capacitor/core';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

import './find-your-next.css';
import './paper-picnic.css';
import './paper-picnic-unified.css';
import './paper-reference.css';
import './components/discoveryControls.css';


// Native apps ship their own local assets. A web service worker must not intercept
// the Capacitor WebView's localhost requests. Also clean up workers from older APKs.
if (import.meta.env.DEV || Capacitor.isNativePlatform()) {
  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const reg of regs) {
          reg.unregister().catch(() => {});
        }
      }).catch(() => {});
    }
  } catch (_) {}
} else {
  // Production PWA Service Worker registration
  try {
    if (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      window.location.protocol.startsWith('http')
    ) {
      const registerWorker = () => {
        try {
          navigator.serviceWorker
            .register('/sw.js', { scope: '/' })
            .then((reg) => {
              reg.update().catch(() => {});
            })
            .catch((err) => {
              console.warn('Service worker registration skipped:', err?.message);
            });
        } catch (e) {
          console.warn('Service worker registration restricted:', e);
        }
      };
      if (document.readyState === 'complete') registerWorker();
      else window.addEventListener('load', registerWorker, { once: true });
    }
  } catch (e) {
    console.warn('Service worker not supported in current environment:', e);
  }
}

// Clean up any legacy preview helper element if present
const legacyHelper = typeof document !== 'undefined' ? document.getElementById('spotera-preview-sandbox-helper') : null;
if (legacyHelper) {
  legacyHelper.remove();
}

export function mountApp(onReady:()=>void,onFailure:()=>void) {
const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App onReady={onReady} onFailure={onFailure}/>
      </ErrorBoundary>
    </StrictMode>
  );
}
}
