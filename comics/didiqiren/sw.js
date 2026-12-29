const CACHE_NAME = 'wesley-didiqiren-comic-v2';
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const u of ['./', './index.html']) {
      try {
        const r = await fetch(new Request(u, { cache: 'reload' }));
        if (r && r.ok) await cache.put(u, r);
      } catch (e) {}
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (
      k.startsWith('wesley-didiqiren-comic-') && k !== CACHE_NAME ? caches.delete(k) : Promise.resolve(false)
    )));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 5000);
        let r;
        try { r = await fetch(req, { signal: ctrl.signal, cache: 'no-cache' }); }
        finally { clearTimeout(t); }
        if (r && r.ok) {
          const c = await caches.open(CACHE_NAME);
          await c.put('./index.html', r.clone());
          return r;
        }
        throw new Error('bad status');
      } catch (err) {
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await fetch(req); } catch (e) { return Response.error(); }
  })());
});
