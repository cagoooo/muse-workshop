/* Service Worker：離線也能打開，並在有新版時通知頁面提示重新整理。
 * BUILD_VERSION 由部署流程（.github/stamp_version.py）蓋章，每次部署內容都不同，瀏覽器才偵測得到新版。
 * install 不呼叫 skipWaiting：新版停在 waiting，等使用者在提示列按「重新整理載入」才換手，不會在研習中途突然換頁。 */
const BUILD_VERSION = '__BUILD_VERSION__';
const PREFIX = 'muse-deck-v-';
const CACHE = PREFIX + BUILD_VERSION;
const CDN_CACHE = 'muse-cdn'; // 字型：跨版本保留，換版不清掉
const CDN_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const V = '?v=' + BUILD_VERSION;
const PRECACHE = ["./", "sw-register.js?v={V}", "favicon.svg", "apple-touch-icon.png", "manifest.webmanifest", "icon-192.png", "icon-512.png"].map((u) => u.replace('{V}', V));

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.allSettled(PRECACHE.map((url) => cache.add(new Request(url, { cache: 'reload' })))))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // 只刪自己前綴的舊快取：github.io 同一網域下還有別的專案
    await Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (data.type === 'GET_VERSION') {
    event.ports[0]?.postMessage({ version: BUILD_VERSION });
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  if (req.headers.has('range')) return;

  // 字型：有快取先用、背景更新
  if (CDN_HOSTS.includes(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CDN_CACHE);
      const cached = await cache.match(req);
      const network = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  // 版本檔永遠向伺服器要最新的
  if (url.pathname.endsWith('/version.json')) {
    event.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match(req)));
    return;
  }

  // 頁面本身：網路優先，而且一律向伺服器確認（不吃 GitHub Pages 那 10 分鐘的瀏覽器快取）
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith((async () => {
      try {
        const fresh = new Request(req.url, { method: 'GET', cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' });
        const res = await fetch(fresh);
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      } catch (e) {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  // 其他同源檔案：有快取直接用，沒有再下載並留存
  event.respondWith(caches.match(req).then((cached) => {
    if (cached) return cached;
    return fetch(req).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }));
  }));
});
