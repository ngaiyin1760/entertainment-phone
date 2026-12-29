const CACHE_NAME = 'wesley-weisili-yu-baisu-v1';
const PRECACHE = ["./", "./index.html", "./chars/wesley.webp", "./chars/wesley_disguise.webp", "./chars/baishu.webp", "./chars/baishu_mask.webp", "./chars/baiqiwei.webp", "./chars/baiqiwei_priest.webp", "./chars/bailaoda.webp", "./chars/honghong.webp", "./chars/honghong_bald.webp", "./chars/laocai.webp", "./chars/guozeqing.webp", "./chars/yutingwen.webp", "./chars/huangbide.webp", "./chars/duzhong.webp", "./chars/qinzhengqi.webp", "./chars/songjian.webp", "./chars/shenbian.webp", "./chars/chengjg.webp", "./chars/tianfu.webp", "./chars/tianmu.webp", "./chars/schoolgirl.webp", "./chars/thug.webp", "./chars/womanchief.webp", "./chars/songfu.webp", "./chars/songfu_sakata.webp", "./chars/lijaduo.webp"];
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(PRECACHE.map(async (u) => {
      try {
        const r = await fetch(new Request(u, { cache: 'reload' }));
        if (r && r.ok) await cache.put(u, r);
      } catch (e) {}
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (
      k.startsWith('wesley-weisili-yu-baisu-') && k !== CACHE_NAME ? caches.delete(k) : Promise.resolve(false)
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
        const t = setTimeout(() => ctrl.abort(), 6000);
        let r;
        try { r = await fetch(req, { signal: ctrl.signal, cache: 'no-cache' }); }
        finally { clearTimeout(t); }
        if (r && r.ok) {
          const c = await caches.open(CACHE_NAME);
          await c.put(req.url, r.clone());
          return r;
        }
        throw new Error('bad');
      } catch (err) {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r && r.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(req, r.clone());
      }
      return r;
    } catch (err) {
      return Response.error();
    }
  })());
});
