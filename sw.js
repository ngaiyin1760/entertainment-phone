const CACHE_NAME = 'entertainment-phone-gh-v4';
const SHELL = ['./', './index.html', './comics.html', './manifest.webmanifest', './icons/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const url of SHELL) {
      try { await cache.add(new Request(url, { cache: 'reload' })); } catch (e) {}
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (
      k.startsWith('entertainment-phone-gh-') && k !== CACHE_NAME ? caches.delete(k) : Promise.resolve(false)
    )));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/comics/')) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 6000);
        let fresh;
        try {
          fresh = await fetch(request, { signal: ctrl.signal, cache: 'no-cache' });
        } finally {
          clearTimeout(timer);
        }
        if (fresh.ok) {
          const cache = await caches.open(CACHE_NAME);
          if (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) {
            await cache.put('./index.html', fresh.clone());
          } else {
            await cache.put(request, fresh.clone());
          }
          return fresh;
        }
        throw new Error('HTTP ' + fresh.status);
      } catch (err) {
        const cached = (await caches.match(request, { ignoreSearch: true })) || (await caches.match('./index.html')) || (await caches.match('./'));
        return cached || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    try {
      const fresh = await fetch(request);
      if (fresh && fresh.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, fresh.clone());
      }
      return fresh;
    } catch (err) {
      const cached = await caches.match(request, { ignoreSearch: true });
      return cached || Response.error();
    }
  })());
});
