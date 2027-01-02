const CACHE_NAME = 'spotera-workspaces-v20';
const STATIC_ASSETS = [
  '/spoteradeals-logo.png',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/favicon.ico',
  '/favicon-48.png',
  '/favicon-96.png',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(STATIC_ASSETS.map((asset) => cache.add(asset).catch(() => {})));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([self.registration.navigationPreload?.enable().catch(()=>{}) ?? Promise.resolve(), caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key.startsWith('spotera-') && key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })])
  );
  self.clients.claim();
});

// Every intercepted request must resolve to a Response, even when offline or
// when the cache is unavailable. Do not serve a stale cache-busted asset.
const unavailable = () => new Response('', { status: 503, statusText: 'Service Unavailable' });
async function cachedImage(request) {
  try { return await (await caches.open(CACHE_NAME)).match(request); } catch { return undefined; }
}
async function freshImage(request) {
  const response = await fetch(request);
  if (response.ok && response.headers.get('Content-Type')?.startsWith('image/')) {
    try { await (await caches.open(CACHE_NAME)).put(request, response.clone()); } catch { /* Cache is optional. */ }
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== 'GET' || url.pathname.startsWith('/api/')) return;

  if (event.request.mode === 'navigate' || event.request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      (async () => (await event.preloadResponse?.catch(() => undefined)) || fetch(event.request))().catch(() =>
        new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SpoteraDeals offline</title><h1>You are offline</h1><p>Reconnect and reload this page to continue.</p><a href="/">Try again</a></html>', {status:503, headers:{'Content-Type':'text/html; charset=utf-8'}})
      )
    );
    return;
  }

  if (url.searchParams.has('v') || url.searchParams.has('t')) {
    event.respondWith(fetch(event.request).catch(unavailable));
    return;
  }

  // Immutable bundled artwork remains cache-first; other images remain network-first.
  if (/^\/(places|find-your-next)\//.test(url.pathname) && /\.(?:webp|jpg|jpeg|png|svg)$/i.test(url.pathname)) {
    event.respondWith((async () => (await cachedImage(event.request)) || freshImage(event.request))().catch(unavailable));
    return;
  }
  if (/\.(?:webp|png|jpg|jpeg|ico|svg)$/i.test(url.pathname)) {
    event.respondWith(freshImage(event.request).catch(async () => (await cachedImage(event.request)) || unavailable()));
  }
});

// Web Push API - Push Event Listener
self.addEventListener('push', (event) => {
  let data = {
    title: 'Spotera Deals UAE',
    body: 'New exclusive UAE family offer or expiring deal in your area!',
    url: '/',
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const title = data.title || 'Spotera Deals UAE';
  const options = {
    body: data.body,
    icon: data.icon || '/spotera-logo.png',
    badge: '/spotera-logo.png',
    data: {
      url: data.url || '/',
      dealId: data.dealId,
      emirate: data.emirate,
    },
    actions: [
      { action: 'open_deal', title: 'View Deal' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
    vibrate: [200, 100, 200],
    tag: data.tag || 'spotera-notification',
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Web Push API - Notification Click Listener
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  let targetUrl = '/';
  try {
    const candidate = new URL(event.notification.data?.url || '/', self.location.origin);
    if (candidate.origin === self.location.origin) targetUrl = candidate.href;
  } catch { /* Invalid notification links open the homepage. */ }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          if ('navigate' in client && targetUrl !== '/') {
            client.navigate(targetUrl);
          }
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
