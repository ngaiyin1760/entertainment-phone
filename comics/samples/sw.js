const CACHE_NAME = 'wesley-page1-samples-v1';
const FILES = ['./', './index.html', './sampleA.png', './sampleB.png', './sampleC.png'];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE_NAME);
    for (const u of FILES) { try { await c.add(new Request(u, { cache: 'reload' })); } catch (err) {} }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('wesley-page1-samples-') && k !== CACHE_NAME) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r && r.ok) { const c = await caches.open(CACHE_NAME); await c.put(e.request, r.clone()); }
      return r;
    } catch (err) {
      const hit = await caches.match(e.request, { ignoreSearch: true });
      return hit || (await caches.match('./index.html')) || Response.error();
    }
  })());
});
